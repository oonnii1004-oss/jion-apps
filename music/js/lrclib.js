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

// 고르는 기준: 제목이 같고, 길이가 3초 안이고, 가수를 알면 가수도 맞아야 한다. 타이밍 있는 가사 → 길이가 가까운 것 순.
export function pick(list, { title, artist, dur }) {
  const ok = list.filter(x => x && !x.instrumental && (x.syncedLyrics || x.plainLyrics) && key(x.trackName) === key(title)
    && (!dur || !x.duration || Math.abs(x.duration - dur) <= LIMIT) && (!artist || sameArtist(artist, x.artistName)));
  ok.sort((a, b) => (!!b.syncedLyrics && isTimed(b.syncedLyrics)) - (!!a.syncedLyrics && isTimed(a.syncedLyrics)) || Math.abs((a.duration || 0) - dur) - Math.abs((b.duration || 0) - dur));
  const x = ok[0]; if (!x) return null;
  const timed = x.syncedLyrics && isTimed(x.syncedLyrics);
  return { type: timed ? 'timed' : 'plain', text: (timed ? x.syncedLyrics : x.plainLyrics).slice(0, 20000), src: 'lrclib', ref: x.id, by: x.artistName || '' };
}

export async function findLyrics({ title, artist, dur }, ms = 8000) {
  if (!title || !navigator.onLine) return null;
  const tries = artist ? [{ track_name: title, artist_name: artist }, { q: `${artist} ${title}` }, { track_name: title }] : [{ track_name: title }];
  let best = null;
  for (const q of tries) {
    try { const r = pick(await get(q, ms), { title, artist, dur }); if (r && (r.type === 'timed' || !best)) best = r; if (best && best.type === 'timed') break; }
    catch (e) { console.warn('가사 찾기', e.message); if (e.name === 'TimeoutError' || e.name === 'TypeError') break; }   // 인터넷이 안 되면 더 묻지 않는다
  }
  return best;
}
