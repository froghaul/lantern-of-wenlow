// Runs a dev page in headless Chrome in REAL time (needed for audio), then prints #log.
// usage: node dev/run-real.mjs dev/audio-test.html [timeoutSeconds]
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
const file = resolve(process.argv[2]); const limit = (+process.argv[3] || 120) * 1000;
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', `--remote-debugging-port=${port}`, '--user-data-dir=' + resolve('dev/out/chrome-prof'), 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs; for (let i = 0; i < 50; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pending = {};
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending[d.id]) { pending[d.id](d.result); delete pending[d.id]; } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.navigate', { url: 'file://' + file });
const t0 = Date.now(); let out = '';
while (Date.now() - t0 < limit) {
  await sleep(1000);
  const r = await send('Runtime.evaluate', { expression: "document.getElementById('log') ? document.getElementById('log').textContent : ''", returnByValue: true });
  out = r && r.result ? r.result.value : '';
  if (/DONE|PASS|ERROR/.test(out)) break;
  if (process.env.DBG && Date.now() - t0 > 12000) { const r2 = await send('Runtime.evaluate', { expression: "(document.getElementById('cine').hidden) + ' | ' + document.body.innerText.slice(0,300)", returnByValue: true }); out = 'DEBUG: ' + r2.result.value; break; }
}
console.log(out);
ws.close(); chrome.kill();
process.exit(0);
