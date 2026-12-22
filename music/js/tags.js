// 노래 파일 속 제목·가수·표지·가사 읽기 (mp3: ID3v1/v2, m4a: iTunes 태그)
const u32 = (b, o) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
const syn = (b, o) => (b[o] << 21) | (b[o + 1] << 14) | (b[o + 2] << 7) | b[o + 3];
const ascii = (b, o, n) => String.fromCharCode(...b.subarray(o, o + n));
const clean = s => (s || '').replace(/\0+$/g, '').replace(/\r\n?/g, '\n').trim();

function legacy(b) {                       // 옛날 한국 mp3 는 글자가 EUC-KR 로 들어 있는 경우가 많다
  if (!b.some(x => x > 127)) return new TextDecoder('latin1').decode(b);
  for (const e of ['utf-8', 'euc-kr']) try { return new TextDecoder(e, { fatal: true }).decode(b); } catch {}
  return new TextDecoder('latin1').decode(b);
}
function dec(b, enc) {
  if (enc === 0) return legacy(b);
  if (enc === 3) return new TextDecoder('utf-8').decode(b);
  if (enc === 2) return new TextDecoder('utf-16be').decode(b);
  if (b[0] === 0xFE && b[1] === 0xFF) return new TextDecoder('utf-16be').decode(b.subarray(2));
  if (b[0] === 0xFF && b[1] === 0xFE) return new TextDecoder('utf-16le').decode(b.subarray(2));
  return new TextDecoder('utf-16le').decode(b);
}
function endOf(b, o, enc) {                // 글자 끝(0) 위치 → [끝, 다음 시작]
  if (enc === 1 || enc === 2) { for (let i = o; i + 1 < b.length; i += 2) if (!b[i] && !b[i + 1]) return [i, i + 2]; return [b.length, b.length]; }
  const i = b.indexOf(0, o); return i < 0 ? [b.length, b.length] : [i, i + 1];
}
function unsync(b) { const r = new Uint8Array(b.length); let n = 0; for (let i = 0; i < b.length; i++) { r[n++] = b[i]; if (b[i] === 0xFF && b[i + 1] === 0) i++; } return r.subarray(0, n); }

export function id3Size(b) { return b.length > 10 && ascii(b, 0, 3) === 'ID3' ? 10 + syn(b, 6) + (b[5] & 0x10 ? 10 : 0) : 0; }

function id3v2(b) {
  const out = {}, total = Math.min(id3Size(b), b.length); if (!total) return out;
  const v = b[3]; let d = b.subarray(10, total); if (b[5] & 0x80 && v < 4) d = unsync(d);
  let p = 0;
  if (b[5] & 0x40 && v > 2) p = v === 4 ? syn(d, 0) : u32(d, 0) + 4;
  const H = v === 2 ? 6 : 10;
  while (p + H < d.length) {
    const id = ascii(d, p, v === 2 ? 3 : 4); if (!/^[A-Z0-9]{3,4}$/.test(id)) break;
    const size = v === 2 ? (d[p + 3] << 16) | (d[p + 4] << 8) | d[p + 5] : v === 4 ? syn(d, p + 4) : u32(d, p + 4);
    if (size <= 0 || p + H + size > d.length) break;
    let f = d.subarray(p + H, p + H + size);
    if (v === 4) { const fl = d[p + 9]; if (fl & 1) f = f.subarray(4); if (fl & 2) f = unsync(f); }
    p += H + size;
    try { frame(id, f, out); } catch {}
  }
  return out;
}
function frame(id, f, out) {
  const e = f[0];
  if (id === 'TIT2' || id === 'TT2') out.title = clean(dec(f.subarray(1), e).split('\0')[0]);
  else if (id === 'TPE1' || id === 'TP1') out.artist = clean(dec(f.subarray(1), e)).replace(/\0/g, ', ');
  else if (id === 'APIC') {
    const [m, a] = endOf(f, 1, 0), type = f[a], [, z] = endOf(f, a + 1, e);
    if (!out.cover || type === 3) out.cover = { type: ascii(f, 1, m - 1), data: f.slice(z) };
  } else if (id === 'PIC') { const [, z] = endOf(f, 5, e); out.cover = { type: /png/i.test(ascii(f, 1, 3)) ? 'image/png' : 'image/jpeg', data: f.slice(z) }; }
  else if (id === 'USLT' || id === 'ULT') { const [, z] = endOf(f, 4, e); const t = clean(dec(f.subarray(z), e)); if (t) out.lyrics = out.lyrics && isTimed(out.lyrics) ? out.lyrics : t; }
  else if (id === 'TXXX' || id === 'TXX') { const [a, z] = endOf(f, 1, e); if (/lyric/i.test(dec(f.subarray(1, a), e))) { const t = clean(dec(f.subarray(z), e)); if (t && (!out.lyrics || isTimed(t))) out.lyrics = t; } }
  else if ((id === 'SYLT' || id === 'SLT') && f[4] === 2 && (f[5] === 1 || f[5] === 0)) {
    let [, p] = endOf(f, 6, e); const rows = [];
    while (p < f.length) {
      const [a, z] = endOf(f, p, e); if (z + 4 > f.length) break;
      const t = dec(f.subarray(p, a), e), ms = u32(f, z); p = z + 4;
      if (!rows.length || /^[\r\n]/.test(t) || rows.at(-1).end) rows.push({ ms, t: '' });
      const r = rows.at(-1); r.t += t.replace(/[\r\n]/g, ''); r.end = /[\r\n]$/.test(t); r.n = (r.n || 0) + 1;
    }
    // 줄바꿈 표시가 전혀 없으면 한 조각이 한 줄이다 → 다시 나눈다
    if (rows.length === 1 && rows[0].n > 1) {
      rows.length = 0; [, p] = endOf(f, 6, e);
      while (p < f.length) { const [a, z] = endOf(f, p, e); if (z + 4 > f.length) break; rows.push({ ms: u32(f, z), t: dec(f.subarray(p, a), e) }); p = z + 4; }
    }
    if (rows.length > 1) out.synced = toLrc(rows.map(r => [r.ms / 1000, r.t.trim()]));
  }
}
function id3v1(b) {
  const o = b.length - 128; if (o < 0 || ascii(b, o, 3) !== 'TAG') return {};
  const g = (p, n) => { let s = b.subarray(o + p, o + p + n); const z = s.indexOf(0); return clean(legacy(z < 0 ? s : s.subarray(0, z))); };
  return { title: g(3, 30), artist: g(33, 30) };
}
/* ---- m4a ---- */
function* boxes(b, s, e) {
  while (s + 8 <= e) {
    let n = u32(b, s), hd = 8; const t = ascii(b, s + 4, 4);
    if (n === 1) { n = u32(b, s + 8) * 2 ** 32 + u32(b, s + 12); hd = 16; } else if (n === 0) n = e - s;
    if (n < hd) return; yield { t, s: s + hd, e: Math.min(e, s + n) }; s += n;
  }
}
const find = (b, r, t) => { for (const x of boxes(b, r.s, r.e)) if (x.t === t) return x; };
function mp4(b) {
  const out = {}; let r = { s: 0, e: b.length };
  for (const t of ['moov', 'udta', 'meta', 'ilst']) { r = find(b, r, t); if (!r) return out; if (t === 'meta') r = { s: r.s + 4, e: r.e }; }
  for (const x of boxes(b, r.s, r.e)) {
    const d = find(b, x, 'data'); if (!d) continue; const v = b.subarray(d.s + 8, d.e), txt = () => clean(new TextDecoder().decode(v));
    if (x.t === '\xA9nam') out.title = txt(); else if (x.t === '\xA9ART') out.artist = txt(); else if (x.t === '\xA9lyr') out.lyrics = txt();
    else if (x.t === 'covr') out.cover = { type: v[0] === 0x89 ? 'image/png' : 'image/jpeg', data: v.slice() };
  }
  return out;
}
export const isMp4 = b => b.length > 12 && ascii(b, 4, 4) === 'ftyp';

/* ---- 노래 부분만 떼어 지문 만들기: 태그만 다른 같은 파일도 같은 곡으로 본다 ---- */
export async function fingerprint(b) {
  let part = b;
  if (isMp4(b)) { const m = find(b, { s: 0, e: b.length }, 'mdat'); if (m) part = b.subarray(m.s, m.e); }
  else { let s = Math.min(id3Size(b), b.length), e = b.length; if (e - 128 > s && ascii(b, e - 128, 3) === 'TAG') e -= 128; part = b.subarray(s, e); }
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', part))].map(x => x.toString(16).padStart(2, '0')).join('');
}

// 파일 이름에서 가수·제목 나누기. "가수 - 제목"(띄어 쓴 하이픈) 또는 하이픈이 하나뿐인 "가수-제목"만 나눈다.
// 하이픈이 여러 개면(예: G-DRAGON-무제) 어디서 나눌지 모르니 나누지 않는다.
const DASH = /[-\u2013\u2014]/;
export function splitName(name) {
  const base = name.normalize('NFC').replace(/\.[^.]+$/, '').replace(/^\d{1,3}[.\s_-]+(?=\D)/, '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  const two = (a, t) => (a = a.trim(), t = t.trim(), a && t ? { title: t, artist: a, split: true } : null);
  const sp = /\s[-\u2013\u2014]\s/.exec(base);
  const r = (sp && sp.index > 0 && two(base.slice(0, sp.index), base.slice(sp.index + sp[0].length)))
    || ((base.match(new RegExp(DASH.source, 'g')) || []).length === 1 && two(...base.split(DASH)));
  return r || { title: base, artist: '', split: false };
}
// 제목 다듬기: 앞 번호("03.", "01 -", "Track 3")와 끝 꼬리("(Official Audio)", "[MV]", "(가사)" 같은 것)만 뗀다.
// "(feat. …)", "(나만 안되는 연애)"처럼 진짜 이름의 일부는 그대로 둔다.
const JUNK = String.raw`official(?:\s+(?:audio|video|music\s*video|m\/?v|lyrics?\s*video|visuali[sz]er))?|(?:lyrics?|lyric\s*video|audio|visuali[sz]er|m\/?v|mv|hq|hd|4k|1080p|720p|\d{3}\s*kbps|가사|가사\s*포함|고음질|음원|뮤직\s*비디오)`;
const TAIL = new RegExp(String.raw`\s*(?:[(\[【「]\s*(?:${JUNK})(?:\s*[/|,·&+]\s*(?:${JUNK}))*\s*[)\]】」]|[-–—|]\s*(?:official\s+(?:audio|video|music\s*video|m\/?v)|m\/?v|lyrics?))\s*$`, 'i');
export function tidy(title) {
  let t = (title || '').normalize('NFC').replace(/\s+/g, ' ').trim(), o = t;
  t = t.replace(/^(?:track\s*)?\d{1,3}\s*[.)_\-–—]\s*(?=\S)/i, '').replace(/^track\s*\d{1,3}\s+(?=\S)/i, '');
  for (let k = 0; k < 4 && TAIL.test(t); k++) t = t.replace(TAIL, '').trim();
  return t || o;
}
const same = (a, b) => (a || '').normalize('NFC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '') === (b || '').normalize('NFC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '');

export function readTags(b, name) {
  const t = isMp4(b) ? mp4(b) : { ...id3v1(b), ...Object.fromEntries(Object.entries(id3v2(b)).filter(([, v]) => v)) };
  const n = splitName(name); t.fromName = false;
  if (!t.title) { t.title = n.title; if (!t.artist && n.split) t.artist = n.artist; t.fromName = n.split; }
  else if (!t.artist && n.split && same(n.title, t.title)) { t.artist = n.artist; t.fromName = true; }   // 파일 속 제목과 파일 이름의 제목이 같을 때만 가수를 빌려 온다
  const tt = tidy(t.title); t.tidied = !!t.title && tt !== t.title.trim(); if (t.title) t.title = tt;   // 앞 번호·끝 꼬리 떼기
  const text = t.synced || t.lyrics || '';
  t.lyr = text ? { type: isTimed(text) ? 'timed' : 'plain', text } : null;
  return t;
}

/* ---- 가사 ---- */
const STAMP = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
export function isTimed(t) { return ((t || '').match(STAMP) || []).length >= 3; }
export function parseLrc(t) {
  const off = +((/\[offset:\s*([+-]?\d+)\]/i.exec(t) || [])[1] || 0) / 1000, r = [];
  for (const line of t.split(/\r?\n/)) {
    const st = [...line.matchAll(STAMP)]; if (!st.length) continue;
    const text = line.replace(STAMP, '').replace(/<\d+:\d+(?:\.\d+)?>/g, '').trim();
    for (const m of st) r.push([Math.max(0, +m[1] * 60 + +m[2] + (m[3] ? +m[3] / 10 ** m[3].length : 0) - off), text]);
  }
  return r.filter(x => x[1]).sort((a, b) => a[0] - b[0]);
}
// 시간 표시를 모두 dt 초만큼 옮긴다 (0초 아래로는 안 감)
export const shiftLrc = (t, dt) => (t || '').replace(STAMP, (m, a, b, c) => { const s = Math.max(0, +a * 60 + +b + (c ? +('0.' + c) : 0) + dt); return toLrc([[s, '']]); });
export const stripLrc = t => (t || '').replace(/^\[(?:ti|ar|al|by|offset|length|re|ve):.*\]\s*$/gim, '').replace(STAMP, '').trim();
const toLrc = rows => rows.map(([s, t]) => { const cs = Math.round(s * 100); return `[${String(Math.floor(cs / 6000)).padStart(2, '0')}:${String(Math.floor(cs / 100) % 60).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}]${t}`; }).join('\n');
