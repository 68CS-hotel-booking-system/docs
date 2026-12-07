const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { chromium } = require('./browser-tools/node_modules/playwright-core');

const f = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixture.json'), 'utf8'));
const base = 'http://127.0.0.1:18085';
const store = 'http://127.0.0.1:18084';
const report = {
  startedAt: new Date().toISOString(),
  base,
  store: 'In-memory S3 protocol test double, not Cloudflare R2',
  tests: [],
};
const save = () =>
  fs.writeFileSync(path.join(__dirname, 'media-results.json'), JSON.stringify(report, null, 2));
const sql = q =>
  execFileSync(
    'docker',
    ['exec', 'nfr-run02-pg', 'psql', '-U', 'nfr', '-d', 'nfr', '-At', '-v', 'ON_ERROR_STOP=1', '-c', q],
    { encoding: 'utf8' }
  ).trim();
const state = async () => ({
  dbRows: +sql('SELECT count(*) FROM media_objects'),
  storage: await (await fetch(store + '/__state')).json(),
});

function findChromiumExecutable() {
  const localAppData = process.env.LOCALAPPDATA || '';
  const candidates = [
    path.join(localAppData, 'ms-playwright', 'chromium-1243', 'chrome-win64', 'chrome.exe'),
    path.join(localAppData, 'ms-playwright', 'chromium-1243', 'chrome-win', 'chrome.exe'),
    path.join(localAppData, 'ms-playwright', 'chromium_headless_shell-1243', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

(async () => {
  const execPath = findChromiumExecutable();
  const browser = await chromium.launch({ executablePath: execPath, headless: true });
  const page = await browser.newPage();
  async function image(width, height, type) {
    return Buffer.from(
      await page.evaluate(
        ([w, h, t]) => {
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const x = c.getContext('2d');
          x.fillStyle = '#3785a0';
          x.fillRect(0, 0, w, h);
          return c.toDataURL(t).split(',')[1];
        },
        [width, height, type]
      ),
      'base64'
    );
  }
  const png = await image(2, 2, 'image/png');
  const jpeg = await image(2, 2, 'image/jpeg');
  const webp = await image(2, 2, 'image/webp');
  const pixelsMax = await image(4000, 4000, 'image/png');
  const pixelsOver = await image(4001, 4000, 'image/png');
  await browser.close();

  const exact = Buffer.alloc(5 * 1024 * 1024);
  png.copy(exact);
  const over = Buffer.alloc(5 * 1024 * 1024 + 1);
  png.copy(over);

  const login = await fetch(base + '/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: f.ownerEmail, password: f.password }),
  });
  const token = (await login.json()).data.accessToken;

  async function upload(bytes, name) {
    const data = new FormData();
    data.set('hotelId', f.hotelId);
    data.set('purpose', 'HOTEL_IMAGE');
    data.set('file', new Blob([bytes], { type: 'application/octet-stream' }), name);
    const start = performance.now();
    const r = await fetch(base + '/api/v1/media', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
      body: data,
      signal: AbortSignal.timeout(50000),
    });
    return { status: r.status, body: await r.json(), ms: performance.now() - start };
  }

  for (const [name, bytes, expected] of [
    ['valid-png', png, 201],
    ['valid-jpeg', jpeg, 201],
    ['valid-webp', webp, 201],
    ['exact-5MiB', exact, 201],
    ['over-5MiB', over, 413],
    ['exact-16M-pixels', pixelsMax, 201],
    ['over-16M-pixels', pixelsOver, 400],
    ['empty', Buffer.alloc(0), 400],
    ['text-disguised-jpg', Buffer.from('This is not an image'), 415],
    ['svg', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), 415],
  ]) {
    const before = await state();
    const r = await upload(bytes, 'nfr-' + name + '.jpg');
    const after = await state();
    const negative = expected !== 201;
    const result = {
      name,
      inputBytes: bytes.length,
      inputSha256: crypto.createHash('sha256').update(bytes).digest('hex'),
      expected,
      status: r.status,
      code: r.body.code,
      contentType: r.body.data?.contentType,
      elapsedMs: Math.round(r.ms),
      dbRowsBefore: before.dbRows,
      dbRowsAfter: after.dbRows,
      objectsBefore: before.storage.objects,
      objectsAfter: after.storage.objects,
      pass:
        r.status === expected &&
        (!negative || (before.dbRows === after.dbRows && before.storage.objects === after.storage.objects)),
    };
    report.tests.push(result);
    save();
    console.log(name, JSON.stringify({ status: result.status, expected, pass: result.pass }));
  }

  // NFR-013: Model an uncertain provider outcome: PUT commits 45s after receipt, beyond SDK 30s deadline.
  await fetch(store + '/__delay?ms=45000');
  const before = await state();
  const start = Date.now();
  const timeout = await upload(png, 'nfr-provider-uncertain.png');
  const immediate = await state();
  await fetch(store + '/__delay?ms=0');
  // Wait 45s past failure (all 3 SDK attempts finish by t+35s, reconciler finishes final pass around t+38..43s).
  await new Promise(r => setTimeout(r, 45000));
  const delayed = await state();
  const metadata = JSON.parse(
    sql(
      "SELECT coalesce(json_agg(json_build_object('id',id,'status',status,'objectKey',object_key)),'[]'::json) FROM media_objects WHERE original_filename='nfr-provider-uncertain.png'"
    )
  );
  const cleanupTasks = JSON.parse(
    sql(
      "SELECT coalesce(json_agg(json_build_object('mediaObjectId',media_object_id,'status',status,'attemptCount',attempt_count,'completedAt',completed_at)),'[]'::json) FROM media_cleanup_tasks"
    )
  );
  const orphan = metadata.filter(m => delayed.storage.keys.some(k => k.endsWith('/' + m.objectKey)));
  const allDeleted = metadata.length > 0 && metadata.every(m => m.status === 'DELETED');
  const allCompleted = cleanupTasks.length > 0 && cleanupTasks.every(t => t.status === 'COMPLETED');

  report.providerFault = {
    requestStatus: timeout.status,
    code: timeout.body.code,
    elapsedMs: Math.round(timeout.ms),
    deadline45sPass: timeout.ms <= 45000,
    objectsBefore: before.storage.objects,
    objectsImmediately: immediate.storage.objects,
    objectsAfterDelayedCommit: delayed.storage.objects,
    metadata,
    cleanupTasks,
    deletedMetadataWithRemainingObjects: orphan.length,
    observedUnknownOutcomeReconciled:
      timeout.ms <= 45000 &&
      orphan.length === 0 &&
      delayed.storage.objects === before.storage.objects &&
      allDeleted &&
      allCompleted,
    waitUntil: new Date().toISOString(),
    model: 'S3 PUT accepted, finishes after client timeout; durable reconciler re-deletes after grace window.',
    events: delayed.storage.events.filter(e => e.at >= start),
  };
  report.finishedAt = new Date().toISOString();
  save();
  console.log('Provider fault', JSON.stringify(report.providerFault, null, 2));
})().catch(e => {
  report.error = e.message;
  save();
  console.error(e);
  process.exitCode = 1;
});
