// LRCLIB(lrclib.net)에서 노래 가사 찾기. 보내는 것은 제목·가수뿐이다.
// 찾은 가사는 곡 정보(songs/<id>.lyr)에 함께 저장되므로, 그다음부터는 인터넷 없이도 나온다.
import { isTimed } from './tags.js';

const API = 'https://lrclib.net/api/search';
const LIMIT = 3;                              // 노래 길이가 3초 넘게 다르면 다른 판으로 본다
export const key = s => (s || '').normalize('NFC').toLowerCase()
  .replace(/\((?:feat|ft|with|prod)[^)]*\)|\[(?:feat|ft)[^\]]*\]/g, '')   // (feat. …) 는 빼고 비교
  .replace(/[\s\p{P}\p{S}]/gu, '');
// 가수 이름은 "IVE (아이브)" 처럼 두 이름이 같이 적히는 일이 많아 조각으로 나눠 비교한다
const names = s => (s || '').normalize('NFC').toLowerCase().split(/[()[\],&/·]|\s+(?:x|and|feat\.?|ft\.?)\s+/).map(key).filter(Boolean);
export const sameArtist = (a, b) => { const x = names(a), y = names(b); return !x.length || x.some(n => y.some(m => n === m || (n.length > 2 && m.includes(n)) || (m.length > 2 && n.includes(m)))); };

async function get(q, ms) {
  const r = await fetch(API + '?' + new URLSearchParams(q), { signal: AbortSignal.timeout(ms), credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!r.ok) throw new Error('LRCLIB ' + r.status);
  const d = await r.json(); return Array.isArray(d) ? d : [];
}

// 고르는 기준 (점수 높은 것 먼저 → 타이밍 있는 것 → 길이가 가까운 것)
//  3: 제목이 같고 가수도 맞음 (가수·제목이 서로 바뀌어 있어도 됨)
//  1: 제목만 같음 (가수가 다르거나 모름) — 길이가 2초 안일 때만
// 노래 길이가 3초 넘게 다르면 다른 판으로 보고 안 고른다.
export function pick(list, { title, artist, dur }) {
  const T = key(title), A = key(artist), ok = [];
  for (const x of list) {
    if (!x || x.instrumental || !(x.syncedLyrics || x.plainLyrics)) continue;
    const d = dur && x.duration ? Math.abs(x.duration - dur) : 0; if (d > LIMIT) continue;
    const tk = key(x.trackName); let sc = 0, how = '';
    if (tk === T && (!artist || sameArtist(artist, x.artistName))) { sc = 3; how = 'same'; }
    else if (A && tk === A && sameArtist(title, x.artistName)) { sc = 3; how = 'swap'; }
    else if (dur && d <= 2 && (tk === T || (A && tk === A))) { sc = 1; how = 'title'; }
    if (sc) ok.push({ x, sc, how, d });
  }
  const tm = x => !!x.syncedLyrics && isTimed(x.syncedLyrics);
  ok.sort((a, b) => b.sc - a.sc || tm(b.x) - tm(a.x) || a.d - b.d);
  const o = ok[0]; if (!o) return null; const x = o.x, timed = tm(x);
  return { lyr: { type: timed ? 'timed' : 'plain', text: (timed ? x.syncedLyrics : x.plainLyrics).slice(0, 20000), src: 'lrclib', ref: x.id, by: x.artistName || '' },
    title: (x.trackName || '').trim(), artist: (x.artistName || '').trim(), how: o.how, sc: o.sc };
}

// 찾는 순서: 제목+가수 → 가수·제목 바꿔서 → 제목만 → 가수 자리 말만 → 둘을 한 줄로
export async function search({ title, artist, dur }, ms = 8000) {
  if (!title || !navigator.onLine) return null;
  const tries = artist ? [{ track_name: title, artist_name: artist }, { track_name: artist, artist_name: title }, { track_name: title }, { track_name: artist }, { q: `${artist} ${title}` }]
    : [{ track_name: title }, { q: title }];
  let best = null;
  for (const q of tries) {
    try { const r = pick(await get(q, ms), { title, artist, dur }); if (r && (!best || r.sc > best.sc || (r.sc === best.sc && r.lyr.type === 'timed' && best.lyr.type !== 'timed'))) best = r; if (best && best.sc === 3 && best.lyr.type === 'timed') break; }
    catch (e) { console.warn('가사 찾기', e.message); if (e.name === 'TimeoutError' || e.name === 'TypeError') break; }   // 인터넷이 안 되면 더 묻지 않는다
  }
  return best;
}
export const findLyrics = async q => (await search(q))?.lyr || null;
// 찾은 곳의 제목·가수가 지금과 다르면 바꿀 내용 (띄어쓰기·대소문자·기호 차이는 같은 것으로 봄)
export function rename(r, title, artist) {
  if (!r || !r.title) return null;
  const nt = key(r.title) === key(title) ? title : r.title, na = key(r.artist) === key(artist) ? artist : (r.artist || artist);
  return nt !== title || na !== artist ? { title: nt, artist: na } : null;
}
