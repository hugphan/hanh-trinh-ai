// Chụp màn hình một trang web bằng Chrome headless qua CDP (không cần cài thêm gói).
// Dùng: node scripts/chup-man-hinh.mjs <url> <file.png> [rộng] [cao] [js-chạy-trước] [chờ-ms] [toàn-trang:1]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, w = '1440', h = '900', js = '', cho = '2500', full = '0'] = process.argv.slice(2);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const cong = 9300 + Math.floor(Math.random() * 500);
const p = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${cong}`, '--hide-scrollbars',
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'chup-'))}`, '--ignore-certificate-errors', 'about:blank'], { stdio: 'ignore' });
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
for (let i = 0; i < 50 && !ws; i++) {
  await ngu(200);
  try { const t = await (await fetch(`http://127.0.0.1:${cong}/json`)).json(); const pg = t.find((x) => x.type === 'page'); if (pg) ws = new WebSocket(pg.webSocketDebuggerUrl); } catch {}
}
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const cho_ = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && cho_.has(m.id)) { cho_.get(m.id)(m); cho_.delete(m.id); } });
const goi = (method, params = {}) => new Promise((r) => { const i = ++id; cho_.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await goi('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 2, mobile: false });
await goi('Page.enable');
await goi('Page.navigate', { url });
await ngu(+cho);
if (js) { await goi('Runtime.evaluate', { expression: js, awaitPromise: true }); await ngu(+cho); }
const r = await goi('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full === '1' });
writeFileSync(out, Buffer.from(r.result.data, 'base64'));
console.log('ok', out);
ws.close(); p.kill();
process.exit(0);
