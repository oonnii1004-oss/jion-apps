// 노래 소리 지문(Chromaprint) 만들기: 노래 앞 2분을 숫자로 줄인다. 지문에서 노래를 되살릴 수는 없다.
// 계산 방법과 숫자표는 Chromaprint 를 그대로 옮긴 것: Copyright (C) 2010-2016 Lukas Lalinsky, MIT License (github.com/acoustid/chromaprint)
// 화면이 멈추지 않게 노래 듣는 일꾼(ear-worker.js) 안에서만 쓴다.
export const RATE = 11025; const N = 4096, HOP = 1365, SEC = 120;

// 소리를 11025Hz 한 줄로 줄인다 (높은 소리를 먼저 걸러 낸다)
export function thin(chs, sr) {
  const k = Math.round(sr / RATE), L = chs[0], R = chs[1] || L, half = 16 * k, n = Math.min(Math.floor(L.length / k), RATE * SEC), out = new Float32Array(n);
  const w = new Float32Array(half * 2 + 1); let sum = 0;
  for (let i = -half; i <= half; i++) { const x = i * .92 / k, v = (i ? Math.sin(Math.PI * x) / (Math.PI * x) : 1) * (.54 + .46 * Math.cos(Math.PI * i / half)); w[i + half] = v; sum += v; }
  for (let i = 0; i < w.length; i++) w[i] /= sum * 2;
  for (let i = 0; i < n; i++) { const c = i * k, a = Math.max(0, c - half), b = Math.min(L.length - 1, c + half); let s = 0; for (let j = a; j <= b; j++) s += (L[j] + R[j]) * w[j - c + half]; out[i] = s; }
  return out;
}
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let s = 2; s <= n; s <<= 1) { const z = s / 2, st = n / s; for (let i = 0; i < n; i += s) for (let k = 0; k < z; k++) { const c = COS[k * st], d = SIN[k * st], u = i + k, v = u + z, x = re[v] * c - im[v] * d, y = re[v] * d + im[v] * c; re[v] = re[u] - x; im[v] = im[u] - y; re[u] += x; im[u] += y; } }
}
const COS = Float64Array.from({ length: N / 2 }, (_, i) => Math.cos(2 * Math.PI * i / N)), SIN = Float64Array.from({ length: N / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / N));
const LO = Math.max(1, Math.round(N * 28 / RATE)), HI = Math.min(N / 2, Math.round(N * 3520 / RATE));
const NOTE = Uint8Array.from({ length: HI }, (_, i) => { if (i < LO) return 0; const o = Math.log2(i * RATE / N / 27.5); return Math.floor(12 * (o - Math.floor(o))); });
// [모양, 시작 음, 높이, 너비, 나누는 값 셋]
const C = [[0, 4, 3, 15, 1.98215, 2.35817, 2.63523], [4, 4, 6, 15, -1.03809, -.651211, -.282167], [1, 0, 4, 16, -.298702, .119262, .558497], [3, 8, 2, 12, -.105439, .0153946, .135898],
  [3, 4, 4, 8, -.142891, .0258736, .200632], [4, 0, 3, 5, -.826319, -.590612, -.368214], [1, 2, 2, 9, -.557409, -.233035, .0534525], [2, 7, 3, 4, -.0646826, .00620476, .0784847],
  [2, 6, 2, 16, -.192387, -.029699, .215855], [2, 1, 3, 2, -.0397818, -.00568076, .0292026], [5, 10, 1, 15, -.53823, -.369934, -.190235], [3, 6, 2, 10, -.124877, .0296483, .139239],
  [2, 1, 1, 14, -.101475, .0225617, .231971], [3, 5, 6, 4, -.0799915, -.00729616, .063262], [1, 9, 2, 12, -.272556, .019424, .302559], [3, 4, 2, 14, -.164292, -.0321188, .0846339]];

export function raw(x) {                     // 11025Hz 소리 → 32비트 숫자들
  const m = x.length < N ? 0 : Math.floor((x.length - N) / HOP) + 1, win = Float64Array.from({ length: N }, (_, i) => .54 - .46 * Math.cos(2 * Math.PI * i / (N - 1)));
  const ch = Array.from({ length: m }, () => new Float64Array(12)), re = new Float64Array(N), im = new Float64Array(N);
  for (let f = 0; f < m; f += 2) {           // 두 조각을 한 번에 계산한다
    const a = f * HOP, two = f + 1 < m, b = a + HOP; for (let i = 0; i < N; i++) { re[i] = x[a + i] * win[i]; im[i] = two ? x[b + i] * win[i] : 0; } fft(re, im);
    for (let k = LO; k < HI; k++) { const n = N - k, ar = (re[k] + re[n]) / 2, ai = (im[k] - im[n]) / 2, br = (im[k] + im[n]) / 2, bi = (re[n] - re[k]) / 2; ch[f][NOTE[k]] += ar * ar + ai * ai; if (two) ch[f + 1][NOTE[k]] += br * br + bi * bi; }
  }
  const rows = Math.max(0, m - 4), I = [new Float64Array(13)];   // 앞뒤 다섯 칸을 섞고, 크기를 고르게 한 뒤, 넓이를 빨리 재는 표를 만든다
  for (let r = 0; r < rows; r++) {
    const v = new Float64Array(12); let s = 0; for (let i = 0; i < 12; i++) { v[i] = ch[r][i] * .25 + ch[r + 1][i] * .75 + ch[r + 2][i] + ch[r + 3][i] * .75 + ch[r + 4][i] * .25; s += v[i] * v[i]; }
    s = Math.sqrt(s); const p = I[r], q = new Float64Array(13); let c = 0; for (let i = 0; i < 12; i++) { c += s < 1e-11 ? 0 : v[i] / s; q[i + 1] = p[i + 1] + c; } I.push(q);
  }
  const A = (x1, y1, x2, y2) => I[x2][y2] - I[x1][y2] - I[x2][y1] + I[x1][y1], out = [];   // [x1,x2) × [y1,y2)
  for (let o = 0; o + 16 <= rows; o++) {
    let bits = 0;
    for (const [t, y, h, w, q0, q1, q2] of C) {
      const X = o + w, Y = y + h, all = A(o, y, X, Y); let a = 0;
      if (t === 0) a = all; else if (t === 1) a = A(o, y + (h >> 1), X, Y); else if (t === 2) a = A(o + (w >> 1), y, X, Y);
      else if (t === 3) a = A(o, y + (h >> 1), o + (w >> 1), Y) + A(o + (w >> 1), y, X, y + (h >> 1));
      else if (t === 4) { const z = Math.floor(h / 3); a = A(o, y + z, X, y + 2 * z); } else { const z = Math.floor(w / 3); a = A(o + z, y, o + 2 * z, Y); }
      const v = Math.log((1 + a) / (1 + (t === 0 ? 0 : all - a))); bits = (bits << 2) | (v < q1 ? (v < q0 ? 0 : 1) : v < q2 ? 3 : 2);
    }
    out.push(bits >>> 0);
  }
  return out;
}
export function pack(d) {                    // 숫자들을 짧은 글자로 (AcoustID 가 받는 모양)
  const nb = [], eb = []; let p = 0;
  for (const v of d) { let x = (v ^ p) >>> 0, bit = 1, last = 0; p = v; while (x) { if (x & 1) { const g = bit - last; nb.push(Math.min(g, 7)); if (g >= 7) eb.push(g - 7); last = bit; } x >>>= 1; bit++; } nb.push(0); }
  const by = [1, (d.length >> 16) & 255, (d.length >> 8) & 255, d.length & 255];
  const put = (a, w) => { let b = 0, n = 0; for (const v of a) { b |= v << n; n += w; while (n >= 8) { by.push(b & 255); b >>= 8; n -= 8; } } if (n) by.push(b & 255); };
  put(nb, 3); put(eb, 5); let s = ''; for (const b of by) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export const print = thinned => { const r = raw(thinned); return r.length ? pack(r) : ''; };
