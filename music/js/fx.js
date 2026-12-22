// 재생 화면 효과: 표지 색 파스텔 배경 · 기본 표지 강아지 까딱 · 소리 물결 막대
// 소리는 재생 중에 듣지 않고(화면이 꺼지거나 블루투스일 때 재생이 멈출 수 있어서), 이 기기에 저장된 노래 파일을 한 번 미리 분석해 둔다.
import * as st from './store.js';
import * as pl from './player.js';
import { coverBlob } from './covers.js';

export const fxOn = () => st.setting('fx', true) !== false;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const FPS = 100;                         // 분석은 1초에 100칸

/* ---- 노래 파일 분석: 낮은 소리·높은 소리 크기, 박자 ---- */
export function analyse(pcm, rate) {
  const hop = Math.round(rate / FPS), n = Math.floor(pcm.length / hop), lo = new Float32Array(n), hi = new Float32Array(n);
  const a = 1 - Math.exp(-2 * Math.PI * 150 / rate); let y = 0;
  for (let f = 0; f < n; f++) {
    let sl = 0, sh = 0; const o = f * hop;
    for (let i = 0; i < hop; i++) { const x = pcm[o + i]; y += a * (x - y); sl += y * y; sh += (x - y) * (x - y); }
    lo[f] = Math.sqrt(sl / hop); hi[f] = Math.sqrt(sh / hop);
  }
  const top = v => { const s = Float32Array.from(v).sort(); return s[Math.floor(s.length * .95)] || 1; };
  const nl = top(lo), nh = top(hi);
  const L = new Uint8Array(n), H = new Uint8Array(n), flux = new Float32Array(n);
  for (let f = 0; f < n; f++) {
    L[f] = Math.min(255, lo[f] / nl * 230); H[f] = Math.min(255, hi[f] / nh * 230);
    if (f) flux[f] = Math.max(0, lo[f] - lo[f - 1]) / nl + .5 * Math.max(0, hi[f] - hi[f - 1]) / nh;
  }
  // 박자: 소리가 갑자기 커지는 순간들의 간격 (분당 70~180박), 120 근처를 조금 더 믿는다
  let best = 0, lag = 0;
  for (let k = Math.round(FPS * 60 / 180); k <= Math.round(FPS * 60 / 70); k++) {
    let s = 0; for (let f = k; f < n; f++) s += flux[f] * flux[f - k];
    const bpm = FPS * 60 / k, w = Math.exp(-Math.pow(Math.log2(bpm / 120), 2) / (2 * .5 * .5)); s *= w;
    if (s > best) { best = s; lag = k; }
  }
  // 정수 칸 사이를 더 정확하게 (앞뒤 칸으로 꼭짓점 맞추기)
  const ac = k => { let s = 0; for (let f = k; f < n; f++) s += flux[f] * flux[f - k]; return s; };
  let exact = lag;
  if (lag > 1) { const p = ac(lag - 1), c = ac(lag), q = ac(lag + 1), d = p - 2 * c + q; if (d < 0) exact = lag + .5 * (p - q) / d; }
  let ph = 0, bp = -1;
  for (let p = 0; p < lag; p++) { let s = 0; for (let f = p; f < n; f += exact) s += flux[Math.round(f)] || 0; if (s > bp) { bp = s; ph = p; } }
  return { lo: L, hi: H, bpm: lag ? FPS * 60 / exact : 0, t0: ph / FPS, n };
}
const memo = new Map();                         // 최근 3곡만 기억
export function analysis(id) {
  if (memo.has(id)) return memo.get(id);
  const job = (async () => {
    const buf = await st.get('audio', id).catch(() => null); if (!buf) return null;
    const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!AC) return null;
    const a = await new AC(1, 1, 11025).decodeAudioData(buf.slice(0));
    const c0 = a.getChannelData(0), c1 = a.numberOfChannels > 1 ? a.getChannelData(1) : null, m = c1 ? new Float32Array(c0.length) : c0;
    if (c1) for (let i = 0; i < m.length; i++) m[i] = (c0[i] + c1[i]) / 2;
    await new Promise(r => setTimeout(r, 0));
    return analyse(m, a.sampleRate);
  })().catch(() => null);
  memo.set(id, job); job.then(r => { memo.set(id, Promise.resolve(r)); });
  while (memo.size > 3) memo.delete(memo.keys().next().value);
  return job;
}

/* ---- 표지 색으로 은은한 파스텔 배경 ---- */
const tints = new Map();
export async function tintOf(s) {
  if (!s || !s.cover) return null; const k = s.id + ':' + s.cover; if (tints.has(k)) return tints.get(k);
  let out = null; const b = await coverBlob(s).catch(() => null); if (!b) return null;   // 아직 안 받은 표지는 기억하지 않는다
  try {
    {
      const bm = await createImageBitmap(b), c = document.createElement('canvas'); c.width = c.height = 24;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bm, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data;
      let x = 0, y = 0, w = 0, sw = 0;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i] / 255, gg = d[i + 1] / 255, bb = d[i + 2] / 255, mx = Math.max(r, gg, bb), mn = Math.min(r, gg, bb), l = (mx + mn) / 2, ch = mx - mn;
        if (!ch) continue; const sat = ch / (1 - Math.abs(2 * l - 1) || 1);
        let hue = mx === r ? ((gg - bb) / ch) % 6 : mx === gg ? (bb - r) / ch + 2 : (r - gg) / ch + 4; hue *= 60;
        const wt = sat * (1 - Math.abs(l - .5));   // 진한 색, 너무 밝거나 어두운 색은 덜 센다
        x += Math.cos(hue * Math.PI / 180) * wt; y += Math.sin(hue * Math.PI / 180) * wt; w += wt; sw += sat;
      }
      const n = d.length / 4, sat = sw / n;
      if (w > 0 && sat > .08) { const hue = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; out = `hsl(${Math.round(hue)} ${Math.round(Math.min(70, 35 + sat * 40))}% 91%)`; }
    }
  } catch {}
  tints.set(k, out); return out;
}
let tintFor = null;
export async function setTint(s) {               // 재생 화면에서만, 효과가 켜져 있을 때만
  const want = s && fxOn() ? s.id + ':' + s.cover : null; tintFor = want;
  const col = want ? await tintOf(s) : null; if (tintFor !== want) return;
  const b = document.body;
  if (col) { b.style.setProperty('--tint', col); b.classList.add('tinted'); } else b.classList.remove('tinted');
}

/* ---- 움직임: 막대·강아지 (재생 중·화면이 보일 때만) ---- */
const F = { bars: null, dog: null, id: null, an: null, raf: 0, h: [] };
export const BARS = 14;
const LO = 6, HI = 28;                          // 막대 높이 6~28px
// 막대마다 출렁이는 빠르기·시작 시점을 조금씩 다르게 (늘 같은 값이라 화면이 매번 같다)
const SP = Array.from({ length: BARS }, (_, i) => 2.2 + ((i * 7) % 5) * .45), PH = Array.from({ length: BARS }, (_, i) => (i * 2.39) % (2 * Math.PI));
const px = v => (LO + (HI - LO) * Math.max(0, Math.min(1, v))).toFixed(1) + 'px';
export function attach({ id, bars, dog }) {
  F.bars = bars; F.dog = dog; F.id = id; F.an = null; F.h = new Array(BARS).fill(0);
  if (id && (bars || dog) && fxOn()) analysis(id).then(r => { if (F.id === id) F.an = r; });
  kick();
}
const live = () => F.bars && F.bars.isConnected && F.bars.offsetParent && fxOn() && !still() && document.visibilityState === 'visible' && pl.playing();
export const running = () => !!F.raf;
export function kick() { if (!F.raf && live()) F.raf = requestAnimationFrame(frame); else if (!live()) rest(); }
function rest() {
  if (F.raf) { cancelAnimationFrame(F.raf); F.raf = 0; }
  if (F.bars) [...F.bars.children].forEach(b => b.style.height = LO + 'px');
  if (F.dog) F.dog.style.transform = '';
}
function frame() {
  F.raf = 0; if (!live()) return rest();
  const t = pl.time().cur, a = F.an, kids = F.bars.children;
  for (let i = 0; i < kids.length; i++) {
    const d = Math.abs(i - (BARS - 1) / 2) / ((BARS - 1) / 2);
    const w = .5 + .5 * Math.sin(t * SP[i] + PH[i]);                       // 막대마다 다른 빠르기·시작 시점의 출렁임
    let v;
    if (a) { const f = Math.max(0, Math.min(a.n - 1, Math.round((t - d * .12) * FPS))); v = ((1 - d) * a.lo[f] + d * a.hi[f]) / 255; v = v * (.55 + .45 * w) + .12 * w; }   // 박자(소리 크기)에 맞춰
    else v = .15 + .3 * w;                                                    // 분석 전에는 잔잔하게
    v = Math.max(0, Math.min(1, v));
    F.h[i] = v > F.h[i] ? v : F.h[i] * .85 + v * .15; kids[i].style.height = px(F.h[i]);
  }
  if (F.dog && a && a.bpm) { const beats = (t - a.t0) * a.bpm / 60; F.dog.style.transform = `rotate(${(5 * Math.sin(Math.PI * beats)).toFixed(2)}deg)`; }
  F.raf = requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', kick);
