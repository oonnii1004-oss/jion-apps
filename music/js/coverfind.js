// 앨범 표지 자동 찾기: iTunes 검색(무료, 가입 필요 없음). 보내는 것은 제목·가수뿐.
// 한국 노래도 "아이브 Accendio", "볼빨간사춘기 Find you"처럼 한국 이름으로 찾으면 영어 이름(IVE, BOL4)으로 나온다.
// 영어 제목으로만 올라 있는 곡(체포하겠어 → You're Under Arrest)도 있어서, 노래 길이(3초 안)를 함께 본다. 찾은 표지는 엄마가 확인한다.
import { sameName } from './lrclib.js';

const API = 'https://itunes.apple.com/search';
const ODD = /karaoke|instrumental|\binst\b|\bmr\b|remix|sped\s*up|slowed|nightcore|\b8d\b|japanese\s*ver|-japanese|originally performed|tribute|music box|lullaby|piano ver/i;
const bare = s => (s || '').replace(/\s*[([].*?[)\]]\s*/g, ' ').trim();

export function pickCover(list, { title, artist, dur }) {
  const odd = ODD.test(title || '');
  const c = (list || []).filter(x => x && x.artworkUrl100 && x.trackName && (odd || !ODD.test(`${x.trackName} ${x.collectionName || ''}`))).map((x, i) => {
    const d = x.trackTimeMillis ? Math.abs(x.trackTimeMillis / 1000 - dur) : null;
    const t = sameName(x.trackName, title) || sameName(bare(x.trackName), bare(title)), a = !!artist && sameName(x.artistName, artist);
    return { x, i, d, t, a };
  }).filter(o => {
    if (o.t) return !dur || (o.d != null && o.d <= (artist ? 10 : 3));            // 제목이 같으면: 가수를 알면 10초 안(편집본), 모르면 3초 안
    return !!artist && !!dur && o.d != null && o.d <= 3 && (o.a || o.i < 3);      // 제목이 다르면(영어 제목 등): 가수를 알고, 길이 3초 안, 그 가수로 찾은 맨 앞 3곡 안
  });
  c.sort((p, q) => (q.t * 2 + q.a) - (p.t * 2 + p.a) || p.i - q.i);   // 그다음은 iTunes 가 "가수 제목"으로 먼저 보여 준 순서 (같은 제목 다른 가수보다 믿을 만함)
  const b = c[0]; if (!b) return null;
  return { url: b.x.artworkUrl100.replace(/\/\d+x\d+(bb)?\.(jpg|png|webp)$/i, '/600x600bb.jpg'), track: b.x.trackName, artist: b.x.artistName, album: b.x.collectionName || '', sure: b.t };
}

export async function findCover({ title, artist, dur }) {
  if (!title || !navigator.onLine) return null;
  const term = artist ? `${artist} ${title}` : title;
  const r = await fetch(`${API}?${new URLSearchParams({ term, media: 'music', entity: 'song', limit: '15' })}`);
  if (!r.ok) return null;
  const j = await r.json(); return pickCover(j.results, { title, artist, dur });
}

// 찾은 그림을 받아 JPEG 로 (그림 서버는 그림으로 읽을 때만 허락해서 canvas 로 옮긴다)
export function loadCover(url) {
  return new Promise((ok, no) => {
    const i = new Image(); i.crossOrigin = 'anonymous'; i.referrerPolicy = 'no-referrer';
    i.onload = () => { try { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); c.toBlob(b => b ? ok(b) : no(new Error('표지를 읽지 못했어요')), 'image/jpeg', .9); } catch (e) { no(e); } };
    i.onerror = () => no(new Error('표지를 받지 못했어요')); i.src = url;
  });
}
