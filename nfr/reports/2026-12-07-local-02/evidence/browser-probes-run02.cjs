const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('./browser-tools/node_modules/playwright-core');

const f = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixture.json'), 'utf8'));
const axePath = path.join(__dirname, 'browser-tools/node_modules/axe-core/axe.min.js');
const axeVersion = require('./browser-tools/node_modules/axe-core/package.json').version;
const base = 'http://127.0.0.1:15174';

function findBrowserTargets() {
  const targets = [];
  const localAppData = process.env.LOCALAPPDATA || '';
  const pwChrome = [
    path.join(localAppData, 'ms-playwright', 'chromium-1243', 'chrome-win64', 'chrome.exe'),
    path.join(localAppData, 'ms-playwright', 'chromium-1243', 'chrome-win', 'chrome.exe'),
  ].find(p => fs.existsSync(p));
  if (pwChrome) targets.push({ name: 'chromium', launch: { executablePath: pwChrome, headless: true } });

  const edge = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].find(p => fs.existsSync(p));
  if (edge) targets.push({ name: 'msedge', launch: { executablePath: edge, headless: true } });

  const chrome = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ].find(p => fs.existsSync(p));
  if (chrome) targets.push({ name: 'chrome', launch: { executablePath: chrome, headless: true } });

  return targets;
}

const report = {
  startedAt: new Date().toISOString(),
  base,
  backend: 'fresh run-02 backend :18085',
  axeVersion,
  engines: [],
  cases: [],
};
const save = () =>
  fs.writeFileSync(path.join(__dirname, 'browser-results.json'), JSON.stringify(report, null, 2));

const pages = [
  ['home', '/'],
  ['login', '/login'],
  ['forgot-password', '/forgot-password'],
  ['search', '/explore'],
  ['hotel', `/stays/${f.hotelId}?checkIn=${f.checkIn}&checkOut=${f.checkOut}&adults=2&children=0`],
];

(async () => {
  const targets = findBrowserTargets();
  if (!targets.length) throw new Error('No Chromium/Edge/Chrome executable found');
  for (const target of targets) {
    const browser = await chromium.launch(target.launch);
    report.engines.push({ channel: target.name, version: browser.version() });
    for (const width of [360, 390, 768, 1366]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'vi-VN' });
      for (const [name, url] of pages) {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        const result = { channel: target.name, viewport: { width, height: 900 }, page: name, path: url };
        try {
          const response = await page.goto(base + url, { waitUntil: 'domcontentloaded' });
          await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
          await page.addScriptTag({ path: axePath });
          const scan = await page.evaluate(async () => {
            const r = await axe.run(document, {
              runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
            });
            return {
              violations: r.violations.map(v => ({
                id: v.id,
                impact: v.impact,
                nodes: v.nodes.map(n => ({ target: n.target, failureSummary: n.failureSummary })),
              })),
              incomplete: r.incomplete.map(i => ({ id: i.id, impact: i.impact, nodes: i.nodes.length })),
              passes: r.passes.length,
            };
          });
          result.status = response.status();
          result.axe = scan;
          result.runtimeErrors = errors;
          result.layout = await page.evaluate(() => ({
            innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
            horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
          }));
          result.seriousCritical = scan.violations.filter(v => ['serious', 'critical'].includes(v.impact)).length;
          result.pass =
            result.status === 200 &&
            errors.length === 0 &&
            result.seriousCritical === 0 &&
            !result.layout.horizontalOverflow;
        } catch (e) {
          result.error = e.message;
          result.pass = false;
        }
        report.cases.push(result);
        save();
        console.log(
          target.name,
          name,
          width,
          'pass=' + result.pass,
          'a11ySerious=' + result.seriousCritical,
          'overflow=' + result.layout?.horizontalOverflow,
          result.layout ? `scroll=${result.layout.scrollWidth}/${result.layout.innerWidth}` : ''
        );
        await page.close();
      }
      await context.close();
    }

    // Real login functional flow
    const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const page = await context.newPage();
    try {
      await page.goto(base + '/login?returnTo=%2Fmy-bookings');
      await page.locator('input[name=email]').fill(f.customerEmail);
      await page.locator('input[name=password]').fill(f.password);
      await page.getByRole('dialog').locator('button[type=submit]').click();
      await page.waitForURL('**/my-bookings', { timeout: 20000 });
      report.cases.push({
        channel: target.name,
        page: 'login-functional',
        path: '/login -> /my-bookings',
        pass: true,
        finalPath: new URL(page.url()).pathname,
      });
    } catch (e) {
      report.cases.push({ channel: target.name, page: 'login-functional', pass: false, error: e.message });
    }
    save();
    await context.close();
    await browser.close();
  }
  report.finishedAt = new Date().toISOString();
  save();
  const failed = report.cases.filter(c => !c.pass);
  console.log(`Browser probes complete: ${report.cases.length - failed.length}/${report.cases.length} passed`);
  if (failed.length) {
    console.log('FAILURES:', JSON.stringify(failed, null, 2));
    process.exitCode = 1;
  }
})().catch(e => {
  report.fatal = e.message;
  save();
  console.error(e);
  process.exitCode = 1;
});
