// Takes portfolio screenshots of EduFlow with Microsoft Edge (headless).
// Run from the project folder: node portfolio/capture.mjs
// It starts its own API and web server on spare ports with a fresh demo database, so
// your own accounts and data never appear in the pictures. Your running app is untouched.
// Uses only Node's built-ins (fetch, WebSocket) and the Chrome DevTools Protocol.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const API_PORT = 5062; // not 5060/5061: browsers and fetch block those ports
const WEB_PORT = 5174;
const APP = process.env.APP_URL || `http://localhost:${WEB_PORT}`;
const API = process.env.API_URL || `http://localhost:${API_PORT}/api`;
const PROJECT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9333;
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'raw');
const EDGE_PATHS = [
  process.env.BROWSER_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function token(email, password) {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`Login failed for ${email} (${res.status}). Is the API running?`);
  return (await res.json()).token;
}

async function waitFor(url, what) {
  for (let i = 0; i < 150; i++) {
    try { if ((await fetch(url)).ok) return; } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error(`${what} did not start.`);
}

/** Starts a separate API (fresh demo database) and web server just for the screenshots. */
async function startDemoServers() {
  if (process.env.APP_URL) return [];
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eduflow-demo-'));
  fs.mkdirSync(OUT, { recursive: true });
  const log = (name) => fs.openSync(path.join(OUT, name), 'w');
  const api = spawn(process.execPath, ['--no-warnings', 'server.js'], {
    cwd: path.join(PROJECT, 'backend'),
    env: { ...process.env, PORT: String(API_PORT), DB_PATH: path.join(dataDir, 'demo.db'), NODE_ENV: 'development' },
    stdio: ['ignore', log('demo-api.log'), log('demo-api.log')],
  });
  const web = spawn(process.execPath, [path.join('node_modules', 'vite', 'bin', 'vite.js'), '--port', String(WEB_PORT), '--strictPort'], {
    cwd: path.join(PROJECT, 'frontend'),
    env: { ...process.env, VITE_API_PROXY: `http://localhost:${API_PORT}` },
    stdio: ['ignore', log('demo-web.log'), log('demo-web.log')],
  });
  await waitFor(`${API}/categories`, 'The demo API');
  await waitFor(APP, 'The demo web server');
  return [api, web, dataDir];
}

async function main() {
  console.log('Starting a demo copy of EduFlow...');
  const [api, web, dataDir] = await startDemoServers();
  const stopDemo = () => {
    api?.kill();
    web?.kill();
    if (dataDir) setTimeout(() => { try { fs.rmSync(dataDir, { recursive: true, force: true }); } catch { /* still locked */ } }, 800);
  };
  try {
    await capture();
  } finally {
    stopDemo();
  }
}

async function capture() {
  const tokens = {
    student: await token('student@eduflow.dev', 'Student@2026'),
    admin: await token('admin@eduflow.dev', 'Admin@2026'),
  };

  const browserPath = EDGE_PATHS.find((p) => p && fs.existsSync(p));
  if (!browserPath) throw new Error('Microsoft Edge was not found.');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'eduflow-capture-'));
  const browser = spawn(browserPath, [
    '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    '--hide-scrollbars', '--mute-audio', '--no-first-run', '--no-default-browser-check',
    '--disable-sync', '--disable-features=AutofillServerCommunication', 'about:blank',
  ], { stdio: 'ignore' });

  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      target = list.find((t) => t.type === 'page');
    } catch { /* not ready yet */ }
  }
  if (!target) throw new Error('Could not start Edge in the background.');

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let nextId = 1;
  const pending = new Map();
  const waiters = [];
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method) {
      for (const w of [...waiters]) if (w.method === msg.method) { waiters.splice(waiters.indexOf(w), 1); w.resolve(msg.params); }
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const once = (method) => new Promise((resolve) => waiters.push({ method, resolve }));
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;

  await send('Page.enable');
  await send('Runtime.enable');

  let viewport = { width: 1440, height: 900, dpr: 2, mobile: false };
  const setViewport = (v) => {
    viewport = v;
    return send('Emulation.setDeviceMetricsOverride', { width: v.width, height: v.height, deviceScaleFactor: v.dpr, mobile: v.mobile });
  };

  async function goto(url, settle = 1800) {
    const loaded = once('Page.loadEventFired');
    await send('Page.navigate', { url });
    await loaded;
    await evaluate('document.fonts.ready.then(() => true)');
    await sleep(settle);
  }

  async function signInAs(role) {
    await goto(`${APP}/pricing`, 300);
    await evaluate(role
      ? `localStorage.setItem('eduflow.token', ${JSON.stringify(tokens[role])}); true`
      : `localStorage.removeItem('eduflow.token'); true`);
  }

  async function shot(name, { full = false } = {}) {
    await evaluate('window.scrollTo(0, 0); true');
    await sleep(300);
    let clip = { x: 0, y: 0, width: viewport.width, height: viewport.height, scale: 1 };
    if (full) {
      const height = await evaluate('Math.ceil(document.documentElement.scrollHeight)');
      clip = { ...clip, height: Math.min(height, 12000) };
    }
    const { data } = await send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: full });
    fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(data, 'base64'));
    console.log('  saved', `${name}.png`);
  }

  fs.mkdirSync(OUT, { recursive: true });
  const desktop = { width: 1440, height: 900, dpr: 2, mobile: false };
  const mobile = { width: 390, height: 844, dpr: 3, mobile: true };

  const pages = [
    // [file name, url path, signed-in role, also capture full page]
    ['home', '/', null, true],
    ['courses', '/courses', null, true],
    ['course-details', '/courses/modern-react-from-zero-to-production', 'student', true],
    ['pricing', '/pricing', null, true],
    ['login', '/login', null, false],
    ['register', '/register', null, false],
    ['dashboard', '/dashboard', 'student', true],
    ['learn', '/learn/modern-react-from-zero-to-production', 'student', false],
    ['admin-overview', '/admin', 'admin', true],
    ['admin-courses', '/admin/courses', 'admin', false],
    ['admin-course-editor', '/admin/courses/1', 'admin', true],
    ['admin-students', '/admin/students', 'admin', false],
  ];
  // Small fixes so the pictures show what a visitor sees:
  // - the sign-in form shows the demo account, never anything the browser auto-fills
  // - YouTube players show the video's cover image (headless Edge draws them black)
  const prepare = {
    login: `[...document.querySelectorAll('button')].find((b) => b.textContent.includes('Student account'))?.click(); true`,
    learn: `document.querySelectorAll('iframe[src*="youtube"]').forEach((f) => {
      const id = (f.src.match(/embed\\/([^?]+)/) || [])[1];
      const d = document.createElement('div');
      d.className = f.className;
      d.style.cssText = 'width:' + f.offsetWidth + 'px;height:' + f.offsetHeight + 'px;display:grid;place-items:center;background:#000 center/cover no-repeat;'
        + 'background-image:url(https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg),url(https://i.ytimg.com/vi/' + id + '/hqdefault.jpg)';
      d.innerHTML = '<svg width="68" height="48" viewBox="0 0 68 48"><path d="M66.5 7.7c-.8-2.9-3-5.2-6-6C55.2.3 34 .3 34 .3s-21.2 0-26.5 1.4c-2.9.8-5.2 3.1-6 6C0 13 0 24 0 24s0 11 1.5 16.3c.8 2.9 3.1 5.2 6 6C12.8 47.7 34 47.7 34 47.7s21.2 0 26.5-1.4c2.9-.8 5.2-3.1 6-6C68 35 68 24 68 24s0-11-1.5-16.3z" fill="#f00"/><path d="M45 24 27 14v20" fill="#fff"/></svg>';
      f.replaceWith(d);
    }); true`,
  };
  const mobilePages = ['home', 'courses', 'course-details', 'dashboard', 'learn', 'pricing'];

  for (const [label, v] of [['desktop', desktop], ['mobile', mobile]]) {
    console.log(`\n${label}:`);
    await setViewport(v);
    for (const [name, url, role, full] of pages) {
      if (label === 'mobile' && !mobilePages.includes(name)) continue;
      await signInAs(role);
      await goto(APP + url, name === 'home' ? 2600 : 2000);
      if (prepare[name]) { await evaluate(prepare[name]); await sleep(1500); }
      await shot(`${label}-${name}`);
      if (full && label === 'desktop') await shot(`${label}-${name}-full`, { full: true });
    }
  }

  ws.close();
  browser.kill();
  await sleep(500);
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* Edge may still hold a lock */ }
  console.log(`\nDone. Screenshots are in ${OUT}`);
}

main().catch((err) => { console.error('\nCapture failed:', err.message); process.exitCode = 1; })
  .finally(() => setTimeout(() => process.exit(), 1500));
