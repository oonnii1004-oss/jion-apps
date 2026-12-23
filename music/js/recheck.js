// 이미 정한 이름·표지 다시 확인. 엄마가 "맞아요"를 누른 것도, 아래 세 가지가 모두 맞을 때만 바꾼다
//  1) 지금 이름(표지)의 진짜 노래를 찾았고  2) 그 소리가 내 파일과 확실히 다르고  3) 내 파일과 소리가 같은 다른 노래를 찾았다
// 하나라도 모르면 건드리지 않는다. 바꾼 곡은 fixed 에 옛 것을 남겨 엄마 모드에서 알리고, 되돌리면(keep) 다시는 바꾸지 않는다
import * as st from './store.js';
import * as cloud from './cloud.js';
import { whoIs, findAll, decide, earFor, eq, sameWho, avg, mark, SURE, FAR } from './fill.js';
import { songs as itunes, album, odd, bare, coverOf, loadCover, korean, KR } from './coverfind.js';
import { key } from './lrclib.js';

export const checkKey = s => `1|${s.cover || 0}|${s.title}|${s.artist || ''}`;      // 이름이나 표지가 바뀌면 다시 한 번 확인한다
export const checkDue = s => !s.keep && !s.fixed && s.chk !== checkKey(s) && !(s.nameAsk && s.nameAsk.t);
const T = { '.sv': 'timestamp' };

// 그림 비교: 16칸으로 줄여 색 차이를 본다 (같은 그림 0~2, 다른 그림 22 이상이었다)
const tiny = async blob => { const im = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 16, 16); return g.getImageData(0, 0, 16, 16).data; };
const apart = (a, b) => { let t = 0; for (let i = 0; i < a.length; i++) if (i % 4 < 3) t += Math.abs(a[i] - b[i]); return t / (a.length * .75); };
const SAMEPIC = 6;
const picOf = async s => { const c = await st.get('covers', s.id).catch(() => null), d = c && c.v === s.cover ? c.data : await cloud.download(`covers/${s.id}.jpg`); return tiny(new Blob([d], { type: 'image/jpeg' })); };

// 결과: { name, cover, from, clean } — 바꿀 것만 들어 있다
export async function judge(s, ear, who = null) {
  const out = { name: null, cover: null, from: null, clean: false, trouble: false }, w = who || await whoIs(s, ear); if (w.trouble) return { ...out, trouble: true };
  if (!w.hit || !w.sure) return out;                                            // 3) 소리가 확실히 같은 노래를 못 찾았으면 끝
  const real = [w.ko, w.hit].filter(Boolean).map(x => ({ title: x.trackName, artist: x.artistName })), fits = l => l.some(n => eq(n.title, s.title) && sameWho(s.artist || '', n.artist));
  const heard = [...w.heard];
  // 지금 이름의 진짜 노래 들어 보기 (길이는 달라도 된다)
  const near = []; if (s.artist) for (const more of [KR, {}]) { let l; try { l = await itunes(`${s.artist} ${s.title}`.slice(0, 80), 15, more); } catch { return { ...out, trouble: true }; }
    for (const x of l) if (x.previewUrl && !odd(x, s.title) && fits([{ title: x.trackName, artist: x.artistName }]) && !near.some(y => y.trackId === x.trackId)) near.push(x); }
  const mine = []; for (const x of near.slice(0, 4)) { let g = heard.find(h => h.x.trackId === x.trackId); if (!g) { const r = await ear.same(x.previewUrl); if (!r) return { ...out, trouble: true }; g = { x, s: avg(r), same: r.same }; heard.push(g); } mine.push(g); }
  const some = real.some(n => sameWho(s.artist || '', n.artist) && (key(n.title).includes(key(s.title)) || key(s.title).includes(key(n.title))));       // 긴 공식 제목·다른 판이면 같은 이름으로 본다
  if (s.artist && !fits(real) && !some && mine.length && mine.every(h => !h.same && h.s < FAR)) {
    const d = decide({ title: '', artist: '' }, real); if (d.title && d.artist && !d.ask) out.name = { title: d.title, artist: d.artist };
  }
  // 지금 표지가 어느 앨범 그림인지 보고, 그 앨범의 소리로 판단한다. 어느 앨범인지 모르면(엄마가 넣은 사진 등) 그대로 둔다
  if (s.cover) {
    let cur; try { cur = await picOf(s); } catch { return { ...out, trouble: true }; }
    const same = []; let lost = false; for (const h of heard) { if (!h.x.artworkUrl100) continue; try { if (apart(cur, await tiny(await loadCover(coverOf(h.x, true).url))) <= SAMEPIC) same.push(h); } catch { lost = true; } }
    if (same.some(h => h.same || h.x.trackId === w.hit.trackId)) out.clean = true;
    else if (!lost && same.length && same.every(h => h.s < FAR) && w.hit.artworkUrl100) {
      let inside = false; for (const h of same) { if (!h.x.collectionId) { inside = true; break; } try { const l = await album(h.x.collectionId); if (!l.length || l.some(x => real.some(n => eq(x.trackName, n.title)) || Math.abs(x.trackTimeMillis / 1000 - s.dur) <= 2)) inside = true; } catch { return { ...out, trouble: true }; } }
      if (!inside) { out.cover = coverOf(w.hit, true); out.from = coverOf(same[0].x, true); }              // 그 앨범 안에 내 노래가 있으면 맞는 표지다
    }
  }
  return out;
}
export async function recheck(s) {
  let ear = null; const was = checkKey(s);
  try {
    ear = await earFor(s.id); if (!ear) return 'skip';
    const w = await whoIs(s, ear), r = await judge(s, ear, w); if (r.trouble) return 'busy';
    const body = {}, fixed = { at: st.now() }; let lyr = null, pic = null;
    if (r.name && s.lyr && s.lyr.src === 'lrclib') { const f = await findAll({ ...r.name, dur: s.dur }, ear, { lyrics: true, cover: false, who: w }).catch(() => null); if (!f || f.trouble) return 'busy'; if (f.lyr && f.lyr.type === 'timed' && f.lyr.ref !== s.lyr.ref) lyr = { lyr: f.lyr, new: f.fit && f.fit.sure ? null : mark(f) }; }
    const { shrinkCover, putCover } = await import('./upload.js'); if (r.cover) try { pic = await shrinkCover(await loadCover(r.cover.url)); } catch { return 'busy'; }
    const c = st.song(s.id); if (!c || !st.alive(s.id) || c.keep || checkKey(c) !== was || st.frozen) return 'skip';          // 그 사이 엄마가 고쳤으면 넣지 않는다
    if (r.name) { fixed.name = { title: c.title, artist: c.artist || '' }; Object.assign(body, r.name, { nameOld: null, nameAsk: null, named: null, nameOk: true }); if (lyr) { fixed.lyr = true; Object.assign(body, { lyr: lyr.lyr, lyrOld: c.lyr, lyrNew: lyr.new }); } }
    if (pic) { const v = Math.max(c.cover || 0, c.coverV || 0) + 1; await putCover(s.id, pic, v); fixed.cover = { url: r.from.url, album: r.from.album || r.from.track, to: r.cover.album || r.cover.track }; Object.assign(body, { cover: v, csize: pic.length, coverNew: null, coverOk: true }); }
    else if (r.clean && c.coverNew) body.coverNew = null;                    // 묻고 있던 표지가 소리로 확인됨
    if (r.name || pic) body.fixed = fixed;
    body.chk = checkKey({ ...c, ...body }); await st.write('songs/' + s.id, { ...body, u: T }); return r.name || pic ? 'fixed' : 'ok';
  } catch (e) { console.warn('다시 확인', e); return 'busy'; } finally { if (ear) ear.close(); }
}
// ↩ 원래대로: 옛 이름·표지로 돌리고, 이 곡은 다시는 저절로 바꾸지 않는다
export async function undo(id) {
  const s = st.song(id), f = s && s.fixed; if (!f) return; const body = { fixed: null, keep: true, nameOk: true, coverOk: true };
  if (f.cover) { const { shrinkCover, putCover } = await import('./upload.js'), pic = await shrinkCover(await loadCover(f.cover.url)), v = Math.max(s.cover || 0, s.coverV || 0) + 1; await putCover(id, pic, v); Object.assign(body, { cover: v, csize: pic.length }); }
  if (f.name) Object.assign(body, f.name); if (f.lyr && s.lyrOld) Object.assign(body, { lyr: s.lyrOld, lyrOld: s.lyr || null, lyrNew: null });
  await st.write('songs/' + id, { ...body, u: T });
}