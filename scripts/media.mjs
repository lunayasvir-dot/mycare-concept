// Makes the pictures and the explainer video of the start page from the real screens, in both languages.
// Run `npm run dev` in one window and `npm run media` in another. Uses the installed Chrome, nothing else.
// `npm run media -- --pictures` skips the video, which takes about two minutes.
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const url = 'http://localhost:5173';
const out = new URL('../public/guide/', import.meta.url);
mkdirSync(out, { recursive: true });

// name: [role, stage reached, path, extra state for Rina]
const shots = {
  home: ['rina', null, '/app'], mulai: ['rina', null, '/app/mulai', { start: { step: 1, whom: 'self', consent: false, finding: ['lump'], story: '', papers: 'yes', firstExam: null } }],
  kirim: ['rina', 'opened', '/app/berkas', { docs: ['usg', 'lab', 'letter'] }], berkas: ['rina', 'fileReady', '/app/berkas'], passport: ['rina', 'board', '/app/passport/status'],
  lokasi: ['rina', 'planSigned', '/app/lokasi'], biaya: ['rina', 'planSigned', '/app/biaya'], keluarga: ['rina', 'costSeen', '/app/keluarga'], nadia: ['nadia', 'costSeen', '/nadia'],
  atur: ['rina', 'stepMissed', '/app/atur-lagi', { missReason: 'company' }], rawat: ['rina', 'stepRecovered', '/app/perawatan'], riwayat: ['rina', 'completed', '/app/riwayat'], lanjut: ['rina', 'completed', '/app/lanjut'],
  bantu: ['nadia', 'payerApproved', '/nadia', { insuranceCard: true, checklist: { transport: { done: true, who: 'nadia' }, companion: { done: true, who: 'nadia' } } }], terbuka: ['nadia', 'costSeen', '/nadia', { sharing: { active: true, clock: true, cost: true, messages: true, results: true } }],
};
const onPage = ['mulai', 'kirim', 'lokasi', 'rawat', 'keluarga', 'nadia', 'bantu', 'terbuka'];

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' });
async function still(lang, name) {
  const [role, stage, path, extra] = shots[name];
  const context = await browser.newContext({ viewport: { width: 390, height: 860 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(url);
  await page.evaluate(async ([lang, role, stage, extra]) => {
    const { useStore } = await import('/src/core/store.ts');
    const s = useStore.getState();
    s.reset(); s.set({ lang }); s.enter('rina');
    if (stage) s.jump('rina', stage);
    s.patch('rina', { coverSeen: true, ...extra }); s.set({ role });
  }, [lang, role, stage, extra ?? {}]);
  await page.goto(url + path);
  await page.locator('main').first().waitFor();
  const top = await page.evaluate(() => document.querySelector('main').getBoundingClientRect().top);
  await page.setViewportSize({ width: 390, height: Math.round(top) + 780 });
  await page.waitForTimeout(1800);
  const png = await page.screenshot({ clip: { x: 0, y: top, width: 390, height: 780 } });
  await context.close();
  return [name, `data:image/png;base64,${png.toString('base64')}`];
}

async function make(lang) {
  const todo = Object.keys(shots), images = {};
  await Promise.all([1, 2, 3].map(async () => { let n; while ((n = todo.shift())) { const [k, v] = await still(lang, n); images[k] = v; } }));
  const page = await browser.newPage();
  await page.goto(url);
  const files = await page.evaluate(draw, { lang, images, onPage, video: !process.argv.includes('--pictures') });
  for (const [name, data] of Object.entries(files)) writeFileSync(new URL(name, out), Buffer.from(data, 'base64'));
  console.log(lang, Object.entries(files).map(([n, d]) => `${n} ${Math.round(d.length * 0.75 / 1024)} kB`).join(', '));
}

/** Runs inside the browser: draws every frame on a canvas and encodes it. */
async function draw({ lang, images, onPage, video }) {
  const { translate } = await import('/src/data/copy/index.ts');
  const { scenes } = await import('/src/features/guide/scenes.ts');
  const { Output, Mp4OutputFormat, BufferTarget, CanvasSource } = await import('/node_modules/mediabunny/dist/bundles/mediabunny.min.mjs');
  const t = (k) => translate(lang, k);
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const img = Object.fromEntries(await Promise.all(Object.entries(images).map(async ([k, v]) => [k, await load(v)])));
  const logo = await load('/brand/mayapada-logo.png'), badge = await load('/brand/mycare-app.png');
  await Promise.all(['600 80px Poppins', '400 30px "Inter Variable"', '600 30px "Inter Variable"'].map((f) => document.fonts.load(f)));
  const base64 = async (blob) => { const u = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  const files = {};

  for (const k of onPage) {
    const c = new OffscreenCanvas(520, 700);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    g.drawImage(img[k], 0, 0, 780, 1050, 0, 0, 520, 700);
    files[`${k}-${lang}.webp`] = await base64(await c.convertToBlob({ type: 'image/webp', quality: 0.82 }));
  }

  const W = 1920, H = 1080, FPS = 30;
  const canvas = new OffscreenCanvas(W, H);
  const g = canvas.getContext('2d'); g.imageSmoothingQuality = 'high';
  const ease = (x) => { const v = Math.min(1, Math.max(0, x)); return 1 - (1 - v) ** 3; };
  const wrap = (text, x, y, width, line, align = 'left') => { g.textAlign = align; let row = ''; for (const w of text.split(' ')) { const next = row ? `${row} ${w}` : w; if (g.measureText(next).width > width && row) { g.fillText(row, x, y); y += line; row = w; } else row = next; } g.fillText(row, x, y); return y + line; };
  /** A title that does not fit on one line breaks at its comma. */
  const title = (text, x, y, width, line) => { const at = text.indexOf(', '); return at > 0 && g.measureText(text).width > width ? wrap(text.slice(at + 2), x, wrap(text.slice(0, at + 1), x, y, width, line), width, line) : wrap(text, x, y, width, line); };
  const curve = () => { g.fillStyle = '#8FD3A2'; g.beginPath(); g.moveTo(W, 700); g.bezierCurveTo(W - 60, 880, W - 190, 1000, W - 420, H); g.lineTo(W, H); g.fill(); g.fillStyle = '#0079CA'; g.beginPath(); g.moveTo(W, 780); g.bezierCurveTo(W - 90, 950, W - 260, 1040, W - 560, H); g.lineTo(W, H); g.fill(); };
  const count = scenes.length - 2;

  function frame(scene, s, cover) {
    const enter = ease(s / 0.6), leave = scene.n === 8 ? 1 : ease((scene.secs - s) / 0.3);
    g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); curve();
    g.drawImage(logo, 100, 64, 245, 80);
    g.fillStyle = '#52606d'; g.font = '400 24px "Inter Variable"'; g.textAlign = 'left'; g.fillText(t('concept'), 104, H - 48);
    g.globalAlpha = Math.min(enter, leave);
    if (!scene.shots.length) {
      g.save(); g.beginPath(); g.roundRect(W / 2 - 60, 300, 120, 120, 22); g.clip(); g.drawImage(badge, W / 2 - 60, 300, 120, 120); g.restore();
      g.fillStyle = '#0066AC'; g.font = '600 92px Poppins';
      const y = wrap(t(`g.v${scene.n}`), W / 2, 550 + (1 - enter) * 24, 1500, 108, 'center');
      g.fillStyle = '#1f2933'; g.font = '400 42px "Inter Variable"'; wrap(t(`g.v${scene.n}b`), W / 2, y + 4, 1300, 58, 'center');
      return;
    }
    const x = 104, up = (1 - enter) * 24;
    g.fillStyle = '#00843F'; g.beginPath(); g.arc(x + 38, 350 + up, 38, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '600 38px "Inter Variable"'; g.textAlign = 'center'; g.fillText(String(scene.n), x + 38, 364 + up);
    g.fillStyle = '#0066AC'; g.font = '600 72px Poppins';
    const y = title(t(`g.v${scene.n}`), x, 480 + up, 900, 88);
    g.fillStyle = '#1f2933'; g.font = '400 38px "Inter Variable"'; wrap(t(`g.v${scene.n}b`), x, y + 4, 830, 56);
    g.globalAlpha = 1;
    if (!cover) for (let i = 1; i <= count; i++) { g.fillStyle = i <= scene.n ? '#00843F' : '#dbe5ee'; g.beginPath(); g.roundRect(x + (i - 1) * 92, 900, 80, 8, 4); g.fill(); }
    // The phone stays still. Only the screen inside it changes.
    const w = 460, h = 920, px = 1220, py = 80;
    g.save(); g.shadowColor = 'rgb(31 41 51 / .22)'; g.shadowBlur = 60; g.shadowOffsetY = 24; g.fillStyle = '#1f2933'; g.beginPath(); g.roundRect(px - 14, py - 14, w + 28, h + 28, 66); g.fill(); g.restore();
    g.save(); g.beginPath(); g.roundRect(px, py, w, h, 53); g.clip(); g.fillStyle = '#fff'; g.fillRect(px, py, w, h);
    const half = scene.secs / 2, second = scene.shots.length > 1 ? ease((s - half) / 0.5) : 0;
    g.globalAlpha = enter; g.drawImage(img[scene.shots[0]], px - second * w * 0.3, py, w, h);
    if (second) { g.globalAlpha = 1; g.drawImage(img[scene.shots[1]], px + (1 - second) * w, py, w, h); }
    g.restore(); g.globalAlpha = 1;
  }

  if (video) {
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
  const source = new CanvasSource(canvas, { codec: 'avc', bitrate: 1_100_000, keyFrameInterval: 2 });
  output.addVideoTrack(source, { frameRate: FPS });
  await output.start();
  let n = 0;
  for (const scene of scenes) for (let i = 0; i < Math.round(scene.secs * FPS); i++, n++) { frame(scene, i / FPS); await source.add(n / FPS, 1 / FPS); }
  await output.finalize();
  files[`mycare-${lang}.mp4`] = await base64(new Blob([output.target.buffer]));
  }

  frame(scenes[3], 2, true);
  const small = new OffscreenCanvas(1280, 720);
  small.getContext('2d').drawImage(canvas, 0, 0, 1280, 720);
  files[`mycare-${lang}.webp`] = await base64(await small.convertToBlob({ type: 'image/webp', quality: 0.85 }));
  return files;
}

await Promise.all([make('id'), make('en')]);
await browser.close();
