// LRCLIB(lrclib.net)에서 노래 가사 찾기. 보내는 것은 제목·가수뿐이다.
// 찾은 가사는 곡 정보(songs/<id>.lyr)에 함께 저장되므로, 그다음부터는 인터넷 없이도 나온다.
import { isTimed } from './tags.js';

const API = 'https://lrclib.net/api/search';
const LIMIT = 3, NEAR = 10;                   // 길이가 3초 넘게 다르면 다른 판으로 본다. 단 제목·가수가 다 맞으면 10초까지 (앞뒤를 자른 파일)
export const key = s => (s || '').normalize('NFC').toLowerCase()
  .replace(/\((?:feat|ft|with|prod)[^)]*\)|\[(?:feat|ft)[^\]]*\]/g, '')   // (feat. …) 는 빼고 비교
  .replace(/[\s\p{P}\p{S}]/gu, '');
// 가수 이름은 "IVE (아이브)" 처럼 두 이름이 같이 적히는 일이 많아 조각으로 나눠 비교한다
const names = s => (s || '').normalize('NFC').toLowerCase().split(/[()[\],&/·]|\s+(?:x|and|feat\.?|ft\.?)\s+/).map(key).filter(Boolean);
export const sameArtist = (a, b) => { const x = names(a), y = names(b); return !x.length || x.some(n => y.some(m => n === m || (n.length > 2 && m.includes(n)) || (m.length > 2 && n.includes(m)))); };

// 가사 사이트에 한꺼번에 몰아서 묻지 않는다: 물음 사이를 0.5초 넘게 띄운다
let turn = Promise.resolve(), last = 0;
const queue = () => (turn = turn.then(async () => { const w = last + 500 - Date.now(); if (w > 0) await new Promise(r => setTimeout(r, w)); last = Date.now(); }));
// 괄호 안에 한글 제목을 같이 적은 곡이 많다: "If I have you only (그대만 있다면)" → 조각마다 본다
const pieces = s => new Set([key(s), ...(s || '').split(/[()[\],]/).map(key)].filter(Boolean));
const OTHER = /karaoke|instrumental|\(inst|\binst\.|\bmr\b|remix|sped\s*up|slowed|nightcore|japanese\s*ver|\bjp\s*ver|english\s*ver|piano ver/i;   // 다른 판
async function get(q, ms) {
  await queue();
  const r = await fetch(API + '?' + new URLSearchParams(q), { signal: AbortSignal.timeout(ms), credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!r.ok) throw new Error('LRCLIB ' + r.status);
  let d; try { d = await r.json(); } catch { throw new Error('LRCLIB 답이 이상해요'); }
  if (!Array.isArray(d)) throw new Error('LRCLIB 답이 이상해요'); return d;
}

// 고르는 기준 (점수 높은 것 먼저 → 타이밍 있는 것 → 길이가 가까운 것)
//  3: 제목이 같고 가수도 맞음 (가수·제목이 서로 바뀌어 있어도 됨), 길이 3초 안
//  2: 위와 같은데 길이가 3~10초 다름 (파일 앞뒤가 잘림) — 타이밍이 몇 초 어긋날 수 있다
//  1: 제목만 같음 (가수가 다르거나 모름) — 길이가 2초 안일 때만
// 한국 노래면 한글 가사를 먼저 고른다: 한글 2 · 영어 0 · 일본어 -2 를 점수에 더해서 본다
const HAN = /[가-힣]/; export const isKo = (...a) => HAN.test(a.join(''));
const lang = t => (t.match(/[\u3040-\u30ff]/g) || []).length >= 20 ? -2 : (t.match(/[가-힣]/g) || []).length >= 20 ? 2 : 0;
export function pick(list, { title, artist, dur, ko = isKo(title, artist) }) {
  const T = key(title), B = key((title || '').replace(/[([].*?[)\]]/g, ' ')) || T, A = key(artist), ok = [], other = OTHER.test(title || '');
  for (const x of list) {
    if (!x || x.instrumental || !(x.syncedLyrics || x.plainLyrics)) continue;
    if (!other && OTHER.test(x.trackName || '')) continue;
    const d = dur && x.duration ? Math.abs(x.duration - dur) : 0; if (d > NEAR) continue;
    const tk = key(x.trackName), ps = pieces(x.trackName), hit = tk === T || ps.has(T) || (!other && ps.has(B)); let sc = 0, how = '';
    if (hit && (!artist || sameArtist(artist, x.artistName))) { sc = d <= LIMIT ? 3 : artist ? 2 : 0; how = 'same'; }
    else if (A && tk === A && sameArtist(title, x.artistName)) { sc = d <= LIMIT ? 3 : 2; how = 'swap'; }
    else if (dur && d <= 2 && (hit || (A && tk === A))) { sc = 1; how = 'title'; }
    if (sc) { const g = ko ? lang(x.syncedLyrics || x.plainLyrics) : 0; ok.push({ x, sc, how, d, g, v: sc + (sc > 1 ? g : Math.min(0, g)) }); }
  }
  const tm = x => !!x.syncedLyrics && isTimed(x.syncedLyrics);
  ok.sort((a, b) => b.v - a.v || tm(b.x) - tm(a.x) || a.d - b.d);
  const o = ok[0]; if (!o) return null; const x = o.x, timed = tm(x);
  return { lyr: { type: timed ? 'timed' : 'plain', text: (timed ? x.syncedLyrics : x.plainLyrics).slice(0, 20000), src: 'lrclib', ref: x.id, by: x.artistName || '' },
    title: (x.trackName || '').trim(), artist: (x.artistName || '').trim(), how: o.how, sc: o.sc, g: o.g, v: o.v, off: Math.round(o.d) };
}

// 찾는 순서: 제목+가수 → 가수·제목 바꿔서 → 제목만 → 가수 자리 말만 → 둘을 한 줄로
export async function search(q, ms) { return (await lookup(q, ms)).best; }
// 찾은 것과 못 찾은 까닭: why = 'none'(사이트에 없음) | 'offline'(인터넷 문제) | 'busy'(사이트가 바쁨·오류)
export async function lookup({ title, artist, dur, ko = isKo(title, artist) }, ms = 8000) {
  if (!title) return { best: null, why: 'none' }; if (!navigator.onLine) return { best: null, why: 'offline' };
  const tries = artist ? [{ track_name: title, artist_name: artist }, { track_name: artist, artist_name: title }, { track_name: title }, { track_name: artist }, { q: `${artist} ${title}` }]
    : [{ track_name: title }, { q: title }];
  let best = null, ok = 0, net = 0, busy = 0;
  for (const q of tries) {
    try { const r = pick(await get(q, ms), { title, artist, dur, ko }); ok++; if (r && (!best || r.v > best.v || (r.v === best.v && r.lyr.type === 'timed' && best.lyr.type !== 'timed'))) best = r; if (best && best.sc === 3 && best.lyr.type === 'timed' && best.g >= 0) break; }
    catch (e) { console.warn('가사 찾기', e.message); if (e.name === 'TimeoutError' || e.name === 'TypeError' || e.name === 'AbortError') { net++; break; } if (++busy >= 2) break; await new Promise(r => setTimeout(r, 700)); }   // 인터넷이 안 되거나 사이트가 두 번 바쁘다고 하면 더 묻지 않는다
  }
  return { best, why: best ? '' : ok && !net ? 'none' : net ? 'offline' : busy ? 'busy' : 'none' };
}
export const findLyrics = async q => (await search(q))?.lyr || null;
// 같은 이름으로 볼까: 띄어쓰기·대소문자·기호를 빼고, 한쪽이 다른 쪽 안에 들어 있으면 같다 ("아이브" ⊂ "IVE (아이브)")
export const sameName = (a, b) => { const x = key(a), y = key(b); return !!x && !!y && (x === y || x.includes(y) || y.includes(x)); };
// 찾은 곳의 제목·가수가 지금과 다르면 바꿀 내용. 지금 이름이 비어 있으면 채운다.
export function rename(r, title, artist) {
  if (!r || !r.title) return null;
  const nt = !title || !sameName(r.title, title) ? r.title : title, na = !artist ? (r.artist || '') : sameName(r.artist, artist) ? artist : r.artist || artist;
  return nt !== title || na !== artist ? { title: nt, artist: na } : null;
}
// 가수를 아는데 제목만 같은 다른 가수의 노래 → 엄마에게 물어야 하는 경우
export const otherArtist = (r, artist) => !!r && r.sc === 1 && !!artist && !sameName(r.artist, artist);
