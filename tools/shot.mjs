// Pictures of the tour, frozen at one exact moment. Run `npm run build` first.
// npm run shot -- --at living,pool [--out shots] [--size 1600x900] [--phone] [--time 0]
// Needs Playwright: npm i --no-save playwright
import { mkdirSync } from 'node:fs';
import { preview } from 'vite';
import { chromium } from 'playwright';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; }, phone = process.argv.includes('--phone');
const stops = arg('at', 'living,kitchen,pool,bed1,bath1,garden,arrive').split(','), out = arg('out', 'shots'), [width, height] = arg('size', phone ? '390x700' : '1280x720').split('x').map(Number), time = +arg('time', 0);
const server = await preview({ preview: { port: 0 } }), browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await (await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone })).newPage(); page.setDefaultTimeout(300000); page.on('pageerror', e => console.error(e.message));
  await page.goto(`http://localhost:${server.httpServer.address().port}/tour.html?hq`); await page.waitForSelector('html[data-ready="1"]', { state: 'attached' }); await page.addStyleTag({ content: 'body>*:not(#view){display:none!important}' }); mkdirSync(out, { recursive: true });
  for (const at of stops) { await page.evaluate(o => __villa.still(o), { at, time }); await page.screenshot({ path: `${out}/${at}${phone ? '-phone' : ''}.png` }); console.log(at); }
} finally { await browser.close(); await server.close(); }
