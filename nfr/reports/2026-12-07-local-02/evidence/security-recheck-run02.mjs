import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const dir = path.dirname(fileURLToPath(import.meta.url));
const f = JSON.parse(fs.readFileSync(path.join(dir, 'fixture.json'), 'utf8'));
const base = 'http://127.0.0.1:18085';
const sql = q =>
  execFileSync(
    'docker',
    ['exec', 'nfr-run02-pg', 'psql', '-U', 'nfr', '-d', 'nfr', '-At', '-v', 'ON_ERROR_STOP=1', '-c', q],
    { encoding: 'utf8' }
  ).trim();

async function req(method, url, body, token, headers = {}) {
  const start = performance.now();
  const r = await fetch(base + url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return {
    at: new Date().toISOString(),
    status: r.status,
    body: await r.json(),
    cookies: r.headers.getSetCookie(),
    ms: performance.now() - start,
  };
}

const report = { at: new Date().toISOString(), base, tests: [] };
const add = (name, data) => {
  report.tests.push({ name, ...data });
  fs.writeFileSync(path.join(dir, 'security-results.json'), JSON.stringify(report, null, 2));
  console.log(name, JSON.stringify({ pass: data.pass, ...(data.summary || {}) }));
};

// 1. NFR-003: 10 failed logins -> 401, 11th -> 429 RATE_LIMIT_EXCEEDED, other email unaffected, recovery after 60s
const start = Date.now();
const attempts = [];
const targetEmail = 'nfr-customer-196@example.test';
for (let i = 0; i < 11; i++) {
  const r = await req('POST', '/api/v1/auth/login', {
    email: targetEmail,
    password: 'WrongPassword2026',
  });
  attempts.push({ at: r.at, attempt: i + 1, status: r.status, code: r.body.code, ms: Math.round(r.ms) });
}
const otherEmailAttempt = await req('POST', '/api/v1/auth/login', {
  email: 'nfr-customer-194@example.test',
  password: 'WrongPassword2026',
});
const elapsedBeforeBlock = (Date.now() - start) / 1000;
const firstTen401 = attempts.slice(0, 10).every(a => a.status === 401 && a.code === 'INVALID_CREDENTIALS');
const eleventh429 = attempts[10].status === 429 && attempts[10].code === 'RATE_LIMIT_EXCEEDED';

// Wait until the 60s window expires from the 1st attempt
const waitMs = Math.max(0, start + 61500 - Date.now());
console.log(`Waiting ${Math.ceil(waitMs / 1000)}s for NFR-003 window recovery...`);
await new Promise(r => setTimeout(r, waitMs));
const recoveryAttempt = await req('POST', '/api/v1/auth/login', {
  email: targetEmail,
  password: f.password,
});

add('NFR-003-timed-invalid-logins-and-recovery', {
  startedAt: new Date(start).toISOString(),
  elapsedSeconds: elapsedBeforeBlock,
  attempts,
  otherEmailStatus: otherEmailAttempt.status,
  otherEmailCode: otherEmailAttempt.body.code,
  recoveryStatus: recoveryAttempt.status,
  pass:
    elapsedBeforeBlock < 60 &&
    firstTen401 &&
    eleventh429 &&
    otherEmailAttempt.status === 401 &&
    recoveryAttempt.status === 200,
  summary: {
    firstTen401,
    eleventhStatus: attempts[10].status,
    eleventhCode: attempts[10].code,
    otherEmailStatus: otherEmailAttempt.status,
    recoveryStatus: recoveryAttempt.status,
  },
});

// 2. NFR-008: Password hash & session invalidation
const salts = [];
for (const n of [197, 198]) {
  const email = `nfr-customer-${n}@example.test`;
  const session = await req('POST', '/api/v1/auth/login', { email, password: f.password });
  const oldToken = session.body.data.accessToken;
  const changed = await req(
    'POST',
    '/api/v1/users/me/password',
    { currentPassword: f.password, newPassword: 'NfrChanged2026' },
    oldToken
  );
  const hash = sql(`SELECT password_hash FROM users WHERE email='${email}'`);
  const bytes = Buffer.from(hash.slice('{pbkdf2-v1}'.length), 'hex');
  const salt = bytes.subarray(0, 16);
  const expected = crypto.pbkdf2Sync('NfrChanged2026', salt, 600000, 32, 'sha256');
  salts.push(salt.toString('hex'));
  const stale = await req('GET', '/api/v1/users/me', undefined, oldToken);
  const fresh = await req('POST', '/api/v1/auth/login', { email, password: 'NfrChanged2026' });
  add('NFR-008-password-hash-' + n, {
    changeStatus: changed.status,
    encoding: hash.startsWith('{pbkdf2-v1}') ? 'pbkdf2-v1' : 'other',
    saltBytes: salt.length,
    verifiedIterations: 600000,
    derivedHashMatches: crypto.timingSafeEqual(expected, bytes.subarray(16)),
    oldAccessTokenStatus: stale.status,
    newLoginStatus: fresh.status,
    pass:
      changed.status === 200 &&
      stale.status === 401 &&
      fresh.status === 200 &&
      crypto.timingSafeEqual(expected, bytes.subarray(16)),
  });
}
add('NFR-008-new-password-salts', {
  samples: 2,
  distinctSalts: new Set(salts).size,
  pass: new Set(salts).size === 2,
});

// 3. NFR-008: Refresh TTL & CSRF
const session = await req('POST', '/api/v1/auth/login', {
  email: 'nfr-customer-195@example.test',
  password: f.password,
});
const raw = session.cookies.find(x => x.startsWith('refresh_token=')).split(';')[0].slice(14);
const digest = crypto.createHash('sha256').update(raw).digest('hex');
const original = sql(`SELECT expires_at FROM refresh_tokens WHERE token_hash='${digest}'`);
const ttl = (Date.parse(original) - Date.now()) / 1000;
const csrf = await req('POST', '/api/v1/auth/refresh', undefined, undefined, { Cookie: 'refresh_token=' + raw });
const rotate = await req('POST', '/api/v1/auth/refresh', { refreshToken: raw });
const child = rotate.cookies.find(x => x.startsWith('refresh_token='))?.split(';')[0].slice(14);
const childDigest = crypto.createHash('sha256').update(child).digest('hex');
const next = sql(`SELECT expires_at FROM refresh_tokens WHERE token_hash='${childDigest}'`);
add('NFR-008-refresh-ttl-and-csrf', {
  refreshTtlSeconds: ttl,
  originalExpiresAt: original,
  rotatedExpiresAt: next,
  csrfMissingHeaderStatus: csrf.status,
  rotationStatus: rotate.status,
  invalidHashRows: +sql("SELECT count(*) FROM refresh_tokens WHERE token_hash !~ '^[0-9a-f]{64}$'"),
  pass:
    Math.abs(ttl - 604800) < 15 &&
    original === next &&
    csrf.status === 400 &&
    csrf.body.detail.includes('CSRF') &&
    rotate.status === 200,
});

// 4. NFR-002 + NFR-005: Booking code format & idempotency
const customer = await req('POST', '/api/v1/auth/login', { email: f.customerEmail, password: f.password });
const t = customer.body.data.accessToken;
const book = {
  hotelId: f.hotelId,
  checkIn: f.checkIn,
  checkOut: f.checkOut,
  booker: { fullName: 'NFR Guest', email: 'guest@example.test', phone: '+84909998877' },
  items: [{ roomTypeId: f.roomTypeId, quantity: 1, adults: 2, children: 0 }],
  quotedTotalAmount: 2000000,
};
const key = 'nfr-run02-mismatched-content';
const one = await req('POST', '/api/v1/bookings', book, t, { 'Idempotency-Key': key });
const other = await req(
  'POST',
  '/api/v1/bookings',
  { ...book, booker: { ...book.booker, fullName: 'Changed Content' } },
  t,
  { 'Idempotency-Key': key }
);
const bookingCode = one.body.data?.bookingCode || '';
add('NFR-002-005-booking-code-and-idempotency', {
  firstStatus: one.status,
  bookingCode,
  bookingCodeLength: bookingCode.length,
  changedContentStatus: other.status,
  code: other.body.code,
  dbRows: +sql(`SELECT count(*) FROM bookings WHERE idempotency_key='${key}'`),
  pass:
    one.status === 201 &&
    /^BK-\d{8}-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/.test(bookingCode) &&
    other.status === 409,
  summary: { bookingCode, firstStatus: one.status, changedContentStatus: other.status },
});
