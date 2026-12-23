// 앨범 표지 자동 찾기: iTunes 검색(무료, 가입 필요 없음). 보내는 것은 제목·가수뿐.
// 한국 노래도 "아이브 Accendio", "볼빨간사춘기 Find you"처럼 한국 이름으로 찾으면 영어 이름(IVE, BOL4)으로 나온다.
// 영어 제목으로만 올라 있는 곡(체포하겠어 → You're Under Arrest)도 있어서, 노래 길이(3초 안)를 함께 본다. 찾은 표지는 엄마가 확인한다.
import { sameName, lookup } from './lrclib.js';

const API = 'https://itunes.apple.com/';
const ODD = /karaoke|instrumental|\binst\b|\bmr\b|remix|sped\s*up|slowed|nightcore|\b8d\b|japanese\s*ver|\bjp\s*ver|-japanese|カラオケ|原曲歌手|originally performed|tribute|music box|lullaby|piano ver/i;
// 다른 사람이 따라 부르거나 연주한 앨범 (원곡이 아님): 뒤로 미루고 자동으로는 안 고른다
const COPY = /\bcover(s|ed)?\b|guitar|piano|acoustic|k-?pop idol|inspo|fantasy for solo|in the style of|made famous|orgel|오르골|피아노|기타로|태교|자장가|연주곡|8-?bit|cello|violin|string quartet|カバー|歌ってみた|オルゴール/i;
export const odd = (x, title) => (!ODD.test(title || '') && ODD.test(`${x.trackName} ${x.collectionName || ''}`)) || (!COPY.test(title || '') && COPY.test(`${x.trackName} ${x.collectionName || ''} ${x.artistName || ''}`));
export const big = u => u.replace(/\/\d+x\d+(bb)?\.(jpg|png|webp)$/i, '/600x600bb.jpg');
export const bare = s => (s || '').replace(/\s*[([].*?[)\]]\s*/g, ' ').trim();

export function pickCover(list, { title, artist, dur }) {
  const odd = ODD.test(title || '');
  const c = (list || []).filter(x => x && x.artworkUrl100 && x.trackName && (odd || !ODD.test(`${x.trackName} ${x.collectionName || ''}`)) && (COPY.test(title || '') || !COPY.test(`${x.trackName} ${x.collectionName || ''} ${x.artistName || ''}`))).map((x, i) => {
    const d = x.trackTimeMillis ? Math.abs(x.trackTimeMillis / 1000 - dur) : null;
    const t = sameName(x.trackName, title) || sameName(bare(x.trackName), bare(title)), a = !!artist && sameName(x.artistName, artist);
    return { x, i, d, t, a };
  }).filter(o => {
    if (o.t) return !dur || (o.d != null && o.d <= (artist ? 10 : 3));            // 제목이 같으면: 가수를 알면 10초 안(편집본), 모르면 3초 안
    return !!artist && !!dur && o.d != null && o.d <= 3 && (o.a || o.i < 3);      // 제목이 다르면(영어 제목 등): 가수를 알고, 길이 3초 안, 그 가수로 찾은 맨 앞 3곡 안
  });
  c.sort((p, q) => (q.t * 2 + q.a) - (p.t * 2 + p.a) || p.i - q.i);   // 그다음은 iTunes 가 "가수 제목"으로 먼저 보여 준 순서 (같은 제목 다른 가수보다 믿을 만함)
  const b = c[0]; if (!b) return null;
  return coverOf(b.x, b.t);
}
export const coverOf = (x, sure) => ({ url: big(x.artworkUrl100), track: x.trackName, artist: x.artistName, album: x.collectionName || '', sure });

let turn = Promise.resolve(), last = 0;             // 몰아서 묻지 않게 1초씩 띄운다
export const songs = (term, limit = 15, more = {}) => apple('search', { term, media: 'music', entity: 'song', limit: String(limit), ...more });
// 한국 iTunes 에 적힌 이름(대개 한글): Way Back Home · SHAUN → Way Back Home · 숀
export const KR = { country: 'KR', lang: 'ko_kr' };
export const JP = { country: 'JP', lang: 'ja_jp' };        // 일본 노래는 일본 iTunes 에서 일본어 이름으로
export const korean = async id => (await apple('lookup', { id: String(id), ...KR })).find(x => x.trackName) || null;
async function apple(what, q) {
  await (turn = turn.then(async () => { const w = last + 1000 - Date.now(); if (w > 0) await new Promise(r => setTimeout(r, w)); last = Date.now(); }));
  const r = await fetch(`${API}${what}?${new URLSearchParams(q)}`, { signal: AbortSignal.timeout(9000), credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!r.ok) throw new Error('iTunes ' + r.status); return (await r.json()).results || [];
}
// 그 앨범에 들어 있는 노래들 (같은 앨범 표지를 다른 노래 표지로 잘못 보지 않게)
export const album = async (id, more = {}) => (await apple('lookup', { id: String(id), entity: 'song', limit: '200', ...more })).filter(x => x.trackName);
export async function findCover({ title, artist, dur }) {
  if (!title || !navigator.onLine) return null;
  return pickCover(await songs(artist ? `${artist} ${title}` : title), { title, artist, dur });
}

// 엄마가 고를 표지 후보 (최대 n개): 원곡 → 제목·가수·길이가 맞는 순. 따라 부른 앨범은 뒤로. 같은 그림은 한 번만.
// term 을 주면(엄마가 직접 쓴 검색어) 제목 대신 노래 길이가 가까운 순으로 보여 준다.
export function coverList(list, { title, artist, dur }, n = 5, term = '') {
  const seen = new Set(), out = [];
  const c = (list || []).filter(x => x && x.artworkUrl100 && x.trackName).map((x, i) => {
    const d = x.trackTimeMillis && dur ? Math.abs(x.trackTimeMillis / 1000 - dur) : null;
    const t = !term && (sameName(x.trackName, title) || sameName(bare(x.trackName), bare(title))), a = !!artist && sameName(x.artistName, artist), o = odd(x, title);
    const near = d == null ? 0 : d <= 3 ? 2 : d <= 10 ? 1 : d <= 20 ? 0 : -2;
    return { x, i, d, o, s: t * 4 + a * 2 + near - o * 6 };
  });
  c.sort((p, q) => q.s - p.s || (term ? (p.d ?? 99) - (q.d ?? 99) : p.i - q.i));
  for (const o of c) { const u = big(o.x.artworkUrl100); if (seen.has(u)) continue; seen.add(u);
    out.push({ url: u, small: o.x.artworkUrl100.replace(/\/\d+x\d+(bb)?\.(jpg|png|webp)$/i, '/200x200bb.jpg'), track: o.x.trackName, artist: o.x.artistName, album: o.x.collectionName || '', sec: o.x.trackTimeMillis ? Math.round(o.x.trackTimeMillis / 1000) : null, copy: o.o });
    if (out.length >= n) break; }
  return out;
}
export async function coverChoices(q, term = '') {
  const t = term || (q.artist ? `${q.artist} ${q.title}` : q.title); if (!t) return [];
  return coverList(await songs(t, term ? 50 : 25), q, 5, term);
}

// 가사 사이트에 영어 이름으로만 올라 있는 곡(체포하겠어 → You're Under Arrest · ILLIT): iTunes 에서 공식 이름을 찾는다.
// 길이 3초 안, 원곡, 같은 가수이거나 "가수 제목"으로 찾은 맨 앞 3곡 안일 때만 믿는다.
export async function officialName({ title, artist, dur }) {
  if (!title || !artist || !dur) return null;
  const x = byRule(await songs(`${artist} ${title}`, 10), { title, artist, dur });
  return x ? { title: x.trackName, artist: x.artistName } : null;
}
export function byRule(l, { title, artist, dur }) {
  if (!title || !artist || !dur) return null;
  const x = l.find((x, i) => x.trackName && x.trackTimeMillis && Math.abs(x.trackTimeMillis / 1000 - dur) <= 3 && !odd(x, title) && (sameName(x.artistName, artist) || i < 3));
  if (!x || (sameName(x.trackName, title) && sameName(x.artistName, artist))) return null;
  return x;
}
// 가사 찾기 전체: 지금 이름으로 → 없으면 공식(영어) 이름으로 한 번 더. via: 영어 이름으로 찾았을 때 그 이름.
export async function lyricsLookup(q) {
  const r = await lookup(q); if (r.best || r.why !== 'none') return r;
  const o = await officialName(q).catch(() => null); if (!o) return r;
  const k = await lookup({ ...o, dur: q.dur }); return k.best ? { best: k.best, why: '', via: o } : { ...k, why: k.why === 'none' ? 'none' : k.why };
}

// 찾은 그림을 받아 JPEG 로 (그림 서버는 그림으로 읽을 때만 허락해서 canvas 로 옮긴다)
// 그림 서버가 가끔 첫 요청을 실패해서, 잠깐 뒤 다시 받아 보고 안 되면 다른 크기로 받는다
export async function loadCover(url) {
  const sz = n => url.replace('/600x600bb.', `/${n}x${n}bb.`), list = [...new Set([url, /^https:/.test(url) ? url + '?r=1' : url, sz(592), sz(400), sz(200)])]; let err;
  for (const u of list) { try { return await loadOne(u); } catch (e) { err = e; await new Promise(r => setTimeout(r, 400)); } }
  throw err;
}
function loadOne(url) {
  return new Promise((ok, no) => {
    const i = new Image(); i.crossOrigin = 'anonymous'; i.referrerPolicy = 'no-referrer';
    i.onload = () => { try { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); c.toBlob(b => b ? ok(b) : no(new Error('표지를 읽지 못했어요')), 'image/jpeg', .9); } catch (e) { no(e); } };
    i.onerror = () => no(new Error('표지를 받지 못했어요')); i.src = url;
  });
}
