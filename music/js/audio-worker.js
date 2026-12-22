// 올릴 때 쓰는 일꾼: 음량 재기(ITU-R BS.1770) + 필요하면 mp3 로 줄이기
importScripts('../vendor/lamejs.iife.js');
function biquad(x, b0, b1, b2, a1, a2) {
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = x[i], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; } return y;
}
function kweight(x, sr) {
  let f = 1681.974450955533, G = 3.999843853973347, Q = 0.7071752369554196, K = Math.tan(Math.PI * f / sr), Vh = 10 ** (G / 20), Vb = Vh ** 0.4996667741545416, a0 = 1 + K / Q + K * K;
  const y = biquad(x, (Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0);
  f = 38.13547087602444; Q = 0.5003270373238773; K = Math.tan(Math.PI * f / sr); a0 = 1 + K / Q + K * K;
  return biquad(y, 1, -2, 1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0);
}
function loudness(chs, sr) {
  const hop = Math.round(sr * .1), n = Math.floor(chs[0].length / hop), e = new Float64Array(n);
  for (const c of chs) { const y = kweight(c, sr); for (let k = 0; k < n; k++) { let s = 0; for (let i = k * hop, z = i + hop; i < z; i++) s += y[i] * y[i]; e[k] += s / hop; } }
  const bl = []; for (let k = 0; k + 4 <= n; k++) bl.push((e[k] + e[k + 1] + e[k + 2] + e[k + 3]) / 4);
  const L = p => -0.691 + 10 * Math.log10(p), avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  let g = bl.filter(p => p > 0 && L(p) > -70); if (!g.length) return null;
  const rel = L(avg(g)) - 10; g = g.filter(p => L(p) > rel); return L(avg(g));
}
onmessage = ({ data: { chs, sr, kbps } }) => {
  try {
    let peak = 0; for (const c of chs) for (let i = 0; i < c.length; i++) { const a = Math.abs(c[i]); if (a > peak) peak = a; }
    const mono = chs.length === 1, lufs = loudness(mono ? [chs[0], chs[0]] : chs, sr); let mp3 = null;
    if (kbps) {
      const scale = peak > 1 ? 1 / peak : 1, enc = new lamejs.Mp3Encoder(chs.length, sr, mono ? Math.min(kbps, 96) : kbps), out = [], N = 1152 * 40, len = chs[0].length;
      const pcm = (c, i) => { const s = c.subarray(i, i + N), r = new Int16Array(s.length); for (let k = 0; k < s.length; k++) r[k] = Math.max(-32768, Math.min(32767, Math.round(s[k] * scale * 32767))); return r; };
      for (let i = 0, t = 0; i < len; i += N) {
        const d = mono ? enc.encodeBuffer(pcm(chs[0], i)) : enc.encodeBuffer(pcm(chs[0], i), pcm(chs[1], i)); if (d.length) out.push(new Uint8Array(d));
        if (++t % 20 === 0) postMessage({ progress: i / len });
      }
      const d = enc.flush(); if (d.length) out.push(new Uint8Array(d));
      mp3 = new Uint8Array(out.reduce((a, x) => a + x.length, 0)); let o = 0; for (const x of out) { mp3.set(x, o); o += x.length; }
    }
    postMessage({ ok: true, lufs, peak: Math.min(peak, 1.5), mp3 }, mp3 ? [mp3.buffer] : []);
  } catch (e) { postMessage({ ok: false, error: String(e && e.message || e) }); }
};
