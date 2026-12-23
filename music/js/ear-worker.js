// 노래 듣는 일꾼: 화면이 멈추지 않게 무거운 계산은 모두 여기서 한다.
//  load: 노래를 듣고 특징을 뽑는다 (소리는 그대로 돌려준다) · same: 미리듣기와 같은 녹음인가 · fit: 가사를 몇 초 옮기면 맞나 · place: 통가사를 대충 놓기 · print: 소리 지문
import { voiceParts, place } from './autolrc.js';
import { thin, print } from './print.js';
const SR = 22050, N = 1024, H = 441;          // 0.02초 단위로 본다
let F = null, parts = [], dur = 0, low = null;

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let s = 2; s <= n; s <<= 1) { const a = -2 * Math.PI / s, wr = Math.cos(a), wi = Math.sin(a), z = s / 2;
    for (let i = 0; i < n; i += s) { let r = 1, q = 0; for (let k = 0; k < z; k++) { const u = i + k, v = u + z, x = re[v] * r - im[v] * q, y = re[v] * q + im[v] * r; re[v] = re[u] - x; im[v] = im[u] - y; re[u] += x; im[u] += y; const t = r * wr - q * wi; q = r * wi + q * wr; r = t; } } }
}
const half = c => { const o = new Float32Array(c.length >> 1); for (let i = 0; i < o.length; i++) o[i] = (c[2 * i] + c[2 * i + 1]) / 2; return o; };
// 가운데에서 나는 소리(목소리가 많다)의 크기(act)와 새로 커지는 정도(flux)
function listen(chs, sr) {
  const [L, R] = [chs[0], chs[1] || chs[0]].map(c => sr === SR * 2 ? half(c) : c), m = Math.max(0, Math.floor((L.length - N) / H)), b0 = 12, nb = 174;
  const flux = new Float32Array(m), act = new Float32Array(m), win = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)), re = new Float64Array(N), im = new Float64Array(N); let prev = new Float32Array(nb), cur = new Float32Array(nb);
  for (let f = 0; f < m; f++) {
    for (let i = 0; i < N; i++) { re[i] = L[f * H + i] * win[i]; im[i] = R[f * H + i] * win[i]; } fft(re, im); let fl = 0, ac = 0;
    for (let b = 0; b < nb; b++) { const k = b0 + b, n = N - k, lr = (re[k] + re[n]) / 2, li = (im[k] - im[n]) / 2, rr = (im[k] + im[n]) / 2, ri = (re[n] - re[k]) / 2;
      const v = Math.log1p(20 * Math.max(0, Math.sqrt((lr + rr) ** 2 + (li + ri) ** 2) / 2 - .75 * Math.sqrt((lr - rr) ** 2 + (li - ri) ** 2))); cur[b] = v; ac += v; if (v > prev[b]) fl += v - prev[b]; }
    const t = prev; prev = cur; cur = t; flux[f] = fl / nb; act[f] = ac / nb;
  }
  return { flux, act, m };
}
// 미리듣기(30초)를 10초씩 세 조각으로 잘라, 두 조각 넘게 노래 속 같은 자리에서 잘 겹치면 같은 녹음이다
function same(chs, sr) {
  const p = listen(chs, sr).flux, at = [];
  for (const [a, b] of [[0, 500], [500, 1000], [1000, 1450]]) {
    if (b > p.length || F.m < b - a) continue; const n = b - a; let mx = 0, my = 0, best = -1, pos = 0; for (let i = a; i < b; i++) mx += p[i]; mx /= n;
    const X = new Float32Array(n); let xx = 0; for (let i = 0; i < n; i++) { X[i] = p[a + i] - mx; xx += X[i] ** 2; } if (xx < 1e-9) continue;
    let s1 = 0, s2 = 0; for (let i = 0; i < n; i++) { s1 += F.flux[i]; s2 += F.flux[i] ** 2; }
    for (let f = 0; ; f++) {
      let d = 0; for (let i = 0; i < n; i++) d += X[i] * F.flux[f + i]; my = s2 - s1 * s1 / n; const c = my > 1e-9 ? d / Math.sqrt(xx * my) : 0; if (c > best) { best = c; pos = f; }
      if (f + n >= F.m) break; s1 += F.flux[f + n] - F.flux[f]; s2 += F.flux[f + n] ** 2 - F.flux[f] ** 2;
    }
    at.push([best, pos - a]);
  }
  const ok = at.filter(x => x[0] >= .55), yes = ok.some(x => ok.some(y => x !== y && Math.abs(x[1] - y[1]) <= 5));
  const top = at.reduce((a, x) => !a || x[0] > a[0] ? x : a, null);          // at: 미리듣기가 시작되는 곳이 내 노래의 몇 초인지 (같은 부분부터 들려줄 때 쓴다)
  return { same: yes, at: top ? Math.max(0, Math.round(top[1] * .2) / 10) : 0, score: at.map(x => Math.round(x[0] * 100) / 100) };
}
// 줄이 시작될 때 목소리가 커지는 자리를 찾아 -12~+12초를 다 대 본다
function peaks(st) {
  const cs = new Float64Array(F.m + 1); for (let i = 0; i < F.m; i++) cs[i + 1] = cs[i] + F.act[i];
  const av = (a, b) => { a = Math.max(0, a); b = Math.min(F.m, b); return b > a ? (cs[b] - cs[a]) / (b - a) : 0; }, z = a => { const m = a.reduce((x, y) => x + y, 0) / a.length, s = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length) || 1; return a.map(x => (x - m) / s); };
  const D = [], P = [], Q = [];
  for (let d = -600; d <= 600; d++) { let a = 0, b = 0, k = 0; for (const t of st) { const j = Math.round(t / .02) + d; if (j < 30 || j > F.m - 60) continue; k++; a += av(j, j + 30) - av(j - 20, j - 2); let q = 0; for (let i = j - 1; i < j + 4; i++) if (F.flux[i] > q) q = F.flux[i]; b += q; } D.push(d * .02); P.push(k ? a / k : 0); Q.push(k ? b / k : 0); }
  const zp = z(P), zq = z(Q), sc = zp.map((x, i) => x + zq[i]), out = [];
  for (const i of sc.map((_, i) => i).sort((a, b) => sc[b] - sc[a])) if (out.every(o => Math.abs(o[0] - D[i]) > .3)) { out.push([Math.round(D[i] * 100) / 100, Math.round(sc[i] * 10) / 10]); if (out.length > 1) break; }
  return out;
}
// 전체·앞 절반·뒤 절반이 모두 같은 답이고 다음 답보다 뚜렷이 좋을 때만 믿는다 (아주 뚜렷하면 한쪽 절반만 같아도)
function fit(st) {
  if (st.length < 10) return { sure: false, d: 0 }; const h = st.length >> 1, a = peaks(st), b = peaks(st.slice(0, h)), c = peaks(st.slice(h)), d = a[0][0];
  const x = Math.abs(b[0][0] - d) <= .3, y = Math.abs(c[0][0] - d) <= .3, gap = a[0][1] - a[1][1];
  return { d, sure: (x && y && gap >= 1) || ((x || y) && a[0][1] >= 6 && gap >= 1.5) };
}
onmessage = ({ data: { n, job, chs, sr, x } }) => {
  try {
    if (job === 'load') { dur = chs[0].length / sr; low = thin(chs, sr); F = listen(chs, sr); parts = voiceParts(chs, sr); return postMessage({ n, r: chs }, [...new Set(chs.map(c => c.buffer))]); }
    postMessage({ n, r: job === 'same' ? same(chs, sr) : job === 'fit' ? fit(x) : job === 'print' ? print(low) : place(x, parts, dur) });
  } catch (e) { postMessage({ n, e: String(e && e.message || e) }); }
};