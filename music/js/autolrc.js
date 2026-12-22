// ② 타이밍 없는 가사를 노래에 대충 맞추기
// 1) 목소리가 있을 법한 구간 찾기: 가운데(왼+오른)에서 목소리 대역(약 250~3500Hz)이 커지는 곳
// 2) 그 구간들을 이어 붙인 시간 위에 줄 길이만큼 나눠 놓기
// 정확하지 않다. 몇 초씩 어긋날 수 있어 '대충 맞춘 가사'로 표시하고, 엄마가 ③ 톡톡 맞추기로 고친다.
const HOP = 0.05;                              // 0.05초 단위로 본다

export function voiceParts(chs, sr) {
  const L = chs[0], R = chs[1] || chs[0], n = L.length, step = Math.round(sr * HOP), F = Math.floor(n / step);
  if (F < 20) return [];
  // 한 극(one-pole) 필터 두 개로 목소리 대역만 남긴다
  const hp = Math.exp(-2 * Math.PI * 250 / sr), lp = Math.exp(-2 * Math.PI * 3500 / sr);
  const band = new Float32Array(F), side = new Float32Array(F), all = new Float32Array(F);
  let x1 = 0, y1 = 0, z = 0, s1 = 0, t1 = 0, w = 0;
  for (let f = 0, i = 0; f < F; f++) {
    let eb = 0, es = 0, ea = 0;
    for (const e = i + step; i < e; i++) {
      const m = (L[i] + R[i]) * .5, sd = (L[i] - R[i]) * .5;
      const y = hp * (y1 + m - x1); x1 = m; y1 = y; z = (1 - lp) * y + lp * z;                 // 가운데 소리의 목소리 대역
      const u = hp * (t1 + sd - s1); s1 = sd; t1 = u; w = (1 - lp) * u + lp * w;              // 양옆 소리의 같은 대역
      eb += z * z; es += w * w; ea += m * m;
    }
    band[f] = eb / step; side[f] = es / step; all[f] = ea / step;
  }
  // 목소리 점수 = 가운데 목소리 대역 - 양옆 같은 대역 (가운데에 있는 목소리를 더 쳐준다), 0.6초로 부드럽게
  const sc = new Float32Array(F);
  for (let f = 0; f < F; f++) sc[f] = Math.max(0, band[f] - .7 * side[f]) / (all[f] + 1e-9) * (all[f] > 1e-6 ? 1 : 0);
  const sm = smooth(sc, Math.round(.6 / HOP)), sorted = [...sm].sort((a, b) => a - b);
  const lo = sorted[Math.floor(F * .2)], hi = sorted[Math.floor(F * .9)], th = lo + (hi - lo) * .45;
  let parts = [], st = -1;
  for (let f = 0; f <= F; f++) { const on = f < F && sm[f] > th; if (on && st < 0) st = f; if (!on && st >= 0) { parts.push([st * HOP, f * HOP]); st = -1; } }
  parts = parts.reduce((a, p) => { const l = a[a.length - 1]; if (l && p[0] - l[1] < .8) l[1] = p[1]; else a.push([...p]); return a; }, []);   // 0.8초 안 쉼은 이어 본다
  return parts.filter(p => p[1] - p[0] >= 1.2).map(p => [r2(p[0]), r2(p[1])]);
}
function smooth(a, k) {
  const o = new Float32Array(a.length); let s = 0;
  for (let i = 0; i < a.length; i++) { s += a[i]; if (i >= k) s -= a[i - k]; o[i] = s / Math.min(i + 1, k); }
  return o.map((_, i) => o[Math.min(a.length - 1, i + (k >> 1))]);
}
const r2 = x => Math.round(x * 100) / 100;

// 줄을 목소리 구간 위에 놓는다. 빈 줄로 나뉜 절이 있으면 절마다 목소리 구간 묶음을 따로 준다.
export function place(text, parts, dur) {
  const verses = [[]];
  for (const s of (text || '').replace(/\r/g, '').split('\n').map(x => x.trim())) { if (s) verses[verses.length - 1].push(s); else if (verses[verses.length - 1].length) verses.push([]); }
  if (!verses[verses.length - 1].length) verses.pop();
  if (!verses.length) return '';
  if (!parts.length) { const a = Math.min(10, dur * .08); parts = [[a, Math.max(dur * .92, a + 1)]]; }
  // 실제 노래(반주가 꽉 찬 가요)에서는 중간 '쉼' 찾기가 자주 틀려서, 목소리가 시작~끝의 60% 넘게 잡힐 때만 중간 구간을 믿는다.
  // 아니면 목소리 시작~끝 사이에 줄을 거의 고르게 놓는다 (Accendio 실험: 중간값 3.1초 차이, 62줄 중 56줄이 6초 안)
  const span = parts[parts.length - 1][1] - parts[0][0], voiced = parts.reduce((a, p) => a + p[1] - p[0], 0);
  if (voiced < span * .6) parts = [[parts[0][0], parts[parts.length - 1][1]]];
  const W8 = s => s.replace(/\s/g, '').length + 30;      // 줄마다 거의 같은 시간 (긴 줄만 조금 더)
  const wt = v => v.reduce((x, s) => x + W8(s), 0);
  let groups = [[verses.flat(), parts]];
  if (verses.length > 1 && parts.length >= verses.length) {
    // 절 경계(가사 양 비율)와 가장 가까운 '목소리 쉼'을 골라 자른다
    const len = parts.map(p => p[1] - p[0]), T = len.reduce((x, y) => x + y, 0), W = verses.reduce((x, v) => x + wt(v), 0);
    const cum = len.map((_, i) => len.slice(0, i + 1).reduce((x, y) => x + y, 0) / T);   // i 번째 구간 뒤에서 자르면 앞쪽 비율
    let acc = 0, last = -1; const cuts = [];
    for (let j = 0; j < verses.length - 1; j++) {
      acc += wt(verses[j]) / W; let best = -1, bd = 9;
      for (let i = last + 1; i <= parts.length - (verses.length - 1 - j) - 1; i++) { const d = Math.abs(cum[i] - acc); if (d < bd) { bd = d; best = i; } }
      cuts.push(best); last = best;
    }
    groups = verses.map((v, j) => [v, parts.slice(j ? cuts[j - 1] + 1 : 0, j < cuts.length ? cuts[j] + 1 : parts.length)]);
  }
  const out = []; let prev = -1;
  for (const [lines, ps] of groups) {
    const total = ps.reduce((a, p) => a + p[1] - p[0], 0), w = lines.map(W8), sum = w.reduce((a, b) => a + b, 0);
    const at = v => { for (const [a, b] of ps) { if (v <= b - a) return a + v; v -= b - a; } return ps[ps.length - 1][1]; };
    let acc = 0;
    lines.forEach((s, i) => {
      let t = at(acc / sum * total);
      const near = ps.find(p => Math.abs(p[0] - t) < 1.2); if (near && near[0] > prev) t = near[0];   // 구간 시작 가까우면 맞춘다
      t = Math.max(t, prev + .5); prev = t; out.push(lrc(t) + s); acc += w[i];
    });
  }
  return out.join('\n');
}
const lrc = s => { const cs = Math.round(s * 100); return `[${String(Math.floor(cs / 6000)).padStart(2, '0')}:${String(Math.floor(cs / 100) % 60).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}]`; };
