// 곡마다 비슷한 크기로 들리게: mp3 안의 음량 값(global_gain)을 재생 직전에 바꾼다.
// 소리를 다시 가공하지 않아 화면이 꺼져도, 아이폰에서도 똑같이 동작한다. (한 칸 = 1.505dB)
import { id3Size } from './tags.js';
const TARGET = -14, STEP = 20 * Math.log10(2) / 4;
const BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
const SR = [44100, 48000, 32000];

export function gainFor(s) {               // 몇 dB 조절할지. 키울 때는 소리가 찢어지지 않게 상한을 둔다
  if (s.lufs == null || !isFinite(s.lufs)) return 0;
  let g = TARGET - s.lufs;
  if (g > 0) g = Math.min(g, 9, Math.max(0, -1 - 20 * Math.log10(Math.max(1e-4, s.peak || 1))));
  return Math.max(-18, g);
}
export function header(b, i) {
  if (b[i] !== 0xFF || (b[i + 1] & 0xE0) !== 0xE0) return null;
  const ver = (b[i + 1] >> 3) & 3, layer = (b[i + 1] >> 1) & 3, bi = b[i + 2] >> 4, si = (b[i + 2] >> 2) & 3;
  if (ver === 1 || layer !== 1 || !bi || bi === 15 || si === 3) return null;
  const v1 = ver === 3, br = (v1 ? BR1 : BR2)[bi], sr = SR[si] / (v1 ? 1 : ver === 2 ? 2 : 4);
  return { v1, br, sr, crc: !(b[i + 1] & 1), mono: (b[i + 3] >> 6) === 3, len: Math.floor((v1 ? 144000 : 72000) * br / sr) + ((b[i + 2] >> 1) & 1), spf: v1 ? 1152 : 576 };
}
const bits = (b, p, n) => { let v = 0; for (let k = 0; k < n; k++, p++) v = (v << 1) | ((b[p >> 3] >> (7 - (p & 7))) & 1); return v; };
const setBits = (b, p, n, v) => { for (let k = n - 1; k >= 0; k--, p++) { const m = 128 >> (p & 7); if ((v >> k) & 1) b[p >> 3] |= m; else b[p >> 3] &= ~m; } };
function crc16(b, i, n) {
  let c = 0xFFFF; const f = x => { for (let k = 7; k >= 0; k--) { const t = ((c >> 15) & 1) ^ ((x >> k) & 1); c = (c << 1) & 0xFFFF; if (t) c ^= 0x8005; } };
  f(b[i + 2]); f(b[i + 3]); for (let k = 0; k < n; k++) f(b[i + 6 + k]); return c;
}
export function firstFrame(b, i = Math.min(id3Size(b), b.length)) {
  for (const end = Math.min(b.length - 4, i + 200000); i < end; i++) { const h = header(b, i); if (h && (i + h.len + 4 > b.length || header(b, i + h.len))) return i; }
  return -1;
}
export function scan(b) {                  // 평균 비트레이트와 길이
  let i = firstFrame(b), n = 0, bytes = 0, sec = 0; if (i < 0) return null;
  while (i + 4 < b.length) { const h = header(b, i); if (!h) { i = firstFrame(b, i + 1); if (i < 0) break; continue; } n++; bytes += h.len; sec += h.spf / h.sr; i += h.len; }
  return n ? { frames: n, sec, kbps: bytes * 8 / sec / 1000 } : null;
}
// b(Uint8Array)를 직접 고친다. 고친 프레임 수를 돌려준다(0이면 mp3 가 아님)
export function applyGain(b, dB) {
  const n = dB < 0 ? Math.round(dB / STEP) : Math.floor(dB / STEP + 1e-6); let i = firstFrame(b), cnt = 0;
  if (i < 0) return 0;
  while (i + 40 < b.length) {
    const h = header(b, i); if (!h) { i = firstFrame(b, i + 1); if (i < 0) break; continue; }
    const si = i + 4 + (h.crc ? 2 : 0), siLen = h.v1 ? (h.mono ? 17 : 32) : (h.mono ? 9 : 17), ch = h.mono ? 1 : 2;
    const tag = String.fromCharCode(...b.subarray(si + siLen, si + siLen + 4));
    if (i + h.len <= b.length && tag !== 'Xing' && tag !== 'Info') {
      if (n) {
        let p = si * 8 + (h.v1 ? (h.mono ? 18 : 20) : (h.mono ? 9 : 10));
        for (let g = 0; g < (h.v1 ? 2 : 1) * ch; g++, p += h.v1 ? 59 : 63) {
          const v = bits(b, p + 21, 8); if (v) setBits(b, p + 21, 8, Math.max(1, Math.min(255, v + n)));
        }
        if (h.crc) { const c = crc16(b, i, siLen); b[i + 4] = c >> 8; b[i + 5] = c & 255; }
      }
      cnt++;
    }
    i += h.len;
  }
  return cnt;
}
