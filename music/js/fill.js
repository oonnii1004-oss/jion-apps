// 가사·표지를 엄마 대신 끝까지 찾기
// 파일 이름 → iTunes 공식 이름(영어 제목) → LRCLIB 가사 → iTunes 표지. 미리듣기 소리를 내 노래와 비교해서 같은 녹음일 때 가장 믿는다.
// 밖으로 보내는 것은 제목·가수뿐이고, 노래 소리는 이 기기 안에서만 비교한다.
import * as st from './store.js';
import * as cloud from './cloud.js';
import { lookup, sameArtist, otherArtist } from './lrclib.js';
import { songs as itunes, odd, bare, coverOf, pickCover, byRule, loadCover } from './coverfind.js';
import { parseLrc, shiftLrc } from './tags.js';
import { sync, wifi } from './sync.js';
import { emit, DAY } from './util.js';

const SR = 22050, sleep = ms => new Promise(r => setTimeout(r, ms));
async function decode(buf) {
  const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext, a = await new AC(2, 1, SR).decodeAudioData(buf);
  return Array.from({ length: Math.min(2, a.numberOfChannels) }, (_, i) => a.getChannelData(i).slice());
}
// 노래 한 곡을 들은 귀. 일꾼을 못 쓰면 null → 소리 비교 없이 이름·길이로만 찾는다
export async function hear(chs, sr) {
  let w, n = 0; const wait = {}, stop = () => { for (const k in wait) { wait[k][1](new Error('일꾼이 멈췄어요')); delete wait[k]; } };
  const ask = (job, m = {}, move = []) => new Promise((ok, no) => { const k = ++n, t = setTimeout(() => { delete wait[k]; no(new Error('너무 오래 걸려요')); }, 90000); wait[k] = [v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }]; w.postMessage({ n: k, job, ...m }, move); });
  w = new Worker(new URL('./ear-worker.js', import.meta.url), { type: 'module' }); w.onerror = stop;
  w.onmessage = ({ data }) => { const p = wait[data.n]; if (!p) return; delete wait[data.n]; data.e ? p[1](new Error(data.e)) : p[0](data.r); };
  const back = await ask('load', { chs, sr }, chs.map(c => c.buffer)).catch(e => { w.terminate(); throw e; });
  return { chs: back, close: () => w.terminate(), place: x => ask('place', { x }), fit: x => ask('fit', { x }).catch(() => ({ sure: false, d: 0 })),
    same: async url => { try { const r = await fetch(url, { signal: AbortSignal.timeout(12000), credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) return null; const c = await decode(await r.arrayBuffer()); return await ask('same', { chs: c, sr: SR }, c.map(x => x.buffer)); } catch (e) { console.warn('미리듣기', e.message); return null; } } };
}

// 결과: lyr(가사 또는 null) best(찾은 곳) via(영어 이름) other(가수가 달라 안 쓴 것) fit cover, trouble(인터넷·사이트 문제로 다 못 찾음)
export async function findAll({ title, artist, dur }, ear, { lyrics = true, cover = true } = {}) {
  const out = { lyr: null, best: null, via: null, other: '', cover: null, fit: null, why: '', trouble: false }; if (!title) return { ...out, why: 'none' };
  const q = { title, artist: artist || '', dur }, seen = new Set(), no = new Set(); let list = [], hit = null;
  const ask = async t => { try { return await itunes(t); } catch (e) { out.trouble = true; return []; } };
  const listen = async l => { if (!ear) return null; let k = 0;
    for (const x of l) { if (!x.previewUrl || !x.trackTimeMillis || odd(x, title) || seen.has(x.trackId) || Math.abs(x.trackTimeMillis / 1000 - dur) > 12) continue; if (++k > 4) break; seen.add(x.trackId); const r = await ear.same(x.previewUrl); if (r && r.same) return x; if (r) no.add(x.trackId); } return null; };
  let r = null;
  if (lyrics) { const a = await lookup(q); r = a.best; out.why = a.why; if (a.why === 'offline' || a.why === 'busy') out.trouble = true; if (a.why === 'offline') return out; }
  const good = () => r && r.lyr.type === 'timed' && r.sc >= 2;
  if (cover || !good()) {
    list = await ask(artist ? `${artist} ${title}` : title); hit = await listen(list);
    if (!hit && ear && !out.trouble) {        // 단서로 한 번 더: 가사 사이트의 영어 이름, 연주 앨범에 적힌 영어 제목
      const main = artist ? `${artist} ${title}` : title, hint = [r && `${r.artist} ${bare(r.title)}`, ...list.filter(x => odd(x, title) && x.trackTimeMillis && Math.abs(x.trackTimeMillis / 1000 - dur) <= 10).map(x => `${artist} ${bare(x.trackName)}`)].filter(x => x && x !== main);
      for (const t of [...new Set(hint)].slice(0, 2)) { const l = await ask(t.slice(0, 59)); hit = await listen(l); if (hit) break; }
    }
  }
  if (lyrics && !good()) {                   // 공식 이름으로 다시. 소리로 확인한 곡이 먼저, 비교를 못 했을 때만 길이로 짐작한다
    const o = hit || (no.size ? null : byRule(list, q));
    if (o) { const k = await lookup({ title: o.trackName, artist: o.artistName, dur: o.trackTimeMillis / 1000 }); if (k.why === 'offline' || k.why === 'busy') out.trouble = true;
      if (k.best && k.best.sc >= 2 && (!r || k.best.lyr.type === 'timed' || r.sc < 2)) { r = { ...k.best, off: Math.round(Math.abs(o.trackTimeMillis / 1000 - dur)) }; out.via = { title: o.trackName, artist: o.artistName }; } }
  }
  if (r && !out.via && otherArtist(r, q.artist) && !(hit && sameArtist(hit.artistName, r.artist))) { out.other = r.artist; out.otherBest = r; r = null; }
  if (r) {
    out.best = r; out.why = ''; out.lyr = { ...r.lyr }; if (r.off > 3) out.lyr.off = r.off;
    if (r.lyr.type === 'timed' && ear) { const f = await ear.fit(parseLrc(r.lyr.text).map(x => x[0])); out.fit = f; if (f.sure) { delete out.lyr.off; if (Math.abs(f.d) >= .1) out.lyr.text = shiftLrc(r.lyr.text, f.d); } }
  }
  if (cover) { if (hit && hit.artworkUrl100) out.cover = coverOf(hit, true); else { const c = pickCover(list.filter(x => !no.has(x.trackId)), q); if (c && (c.sure || !no.size)) out.cover = c; } }
  return out;
}
// 곡에 붙이는 확인 표시
export const mark = (r, rough) => ({ by: (r && r.best && r.best.artist) || '', t: (r && r.best && r.best.title) || '', d: r && r.fit && r.fit.sure ? r.fit.d : null, rough: rough || null });
export const toCheck = s => !!(s.coverNew || s.named || s.lyrNew);

/* ---------- 빠진 가사·표지 다시 찾기 (엄마 모드를 열 때) ---------- */
// 한 곡에 많아야 5번: 처음 → 1일 뒤 → 3일 뒤 → 7일 뒤 → 14일 뒤. 한 번 열 때 5곡까지, 곡 사이는 3초 쉰다.
export const MAX = 5; const GAP = [0, 1, 3, 7, 14], ONCE = 5; export const A = { on: false, i: 0, n: 0 };
const needL = s => !s.lyrNone && (!s.lyr || !s.lyr.text || !!(s.lyrNew && s.lyrNew.rough)), needC = s => !s.cover && !s.coverOk && !s.coverNone;
export const due = (s, now = st.now()) => { const a = s.auto || {}, n = a.n || 0; return (needL(s) || needC(s)) && n < MAX && (!n || now - (a.at || 0) >= GAP[n] * DAY); };
let busy = null;
export const autoFill = (opt = {}) => busy || (busy = run(opt).catch(e => console.warn('다시 찾기', e)).finally(() => { busy = null; A.on = false; emit('fill'); }));
async function run({ skip = () => false, rest = 3000 }) {
  const can = () => navigator.onLine && cloud.signedIn() && !cloud.stopAt && !st.frozen && !skip();
  if (!can() || st.now() < (st.local.fillWait || 0)) return; if (!await sync()) return;      // 다른 기기에서 고친 것을 먼저 받는다
  const ids = st.songs().filter(s => due(s)).sort((a, b) => ((a.auto || {}).n || 0) - ((b.auto || {}).n || 0) || b.added - a.added).slice(0, ONCE).map(s => s.id); A.n = ids.length;
  for (let i = 0; i < ids.length; i++) {
    if (!can()) return; const s = st.song(ids[i]); if (!s || !st.alive(s.id) || !due(s)) continue; A.on = true; A.i = i + 1; emit('fill');
    if (await one(s) === 'busy') { await st.saveLocal({ fillWait: st.now() + 36e5 }); return; }   // 사이트가 바쁘면 한 시간 쉰다 (횟수에는 넣지 않는다)
    if (i < ids.length - 1) await sleep(rest);
  }
}
async function one(s) {
  let ear = null;
  try {
    let buf = await st.get('audio', s.id).catch(() => null); if (!buf && wifi() !== false) { const b = await cloud.download(`audio/${s.id}.mp3`).catch(() => null); if (b) buf = b.buffer ? b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) : b; }
    if (buf) ear = await hear(await decode(buf.slice(0)), SR).catch(e => { console.warn('소리 비교 없이 찾기', e.message); return null; });
    const r = await findAll(s, ear, { lyrics: needL(s), cover: needC(s) }), body = {};
    let pic = null; if (r.cover) try { const { shrinkCover } = await import('./upload.js'); pic = await shrinkCover(await loadCover(r.cover.url)); } catch (e) { r.trouble = true; }
    let lyr = r.lyr, rough = null; if (lyr && lyr.type === 'plain') { const tx = ear ? await ear.place(lyr.text).catch(() => '') : ''; rough = true; if (tx) lyr = { type: 'timed', text: tx, src: 'auto' }; }
    const c = st.song(s.id); if (!c || !st.alive(s.id) || c.title !== s.title || (c.artist || '') !== (s.artist || '')) return;      // 찾는 사이 엄마가 고쳤으면 넣지 않는다
    if (lyr && needL(c) && !(rough && c.lyr)) Object.assign(body, { lyr, lyrOld: c.lyr || c.lyrOld || null, lyrNew: mark(r, rough) });
    if (pic && needC(c)) { const { putCover } = await import('./upload.js'), v = Math.max(c.cover || 0, c.coverV || 0) + 1; await putCover(s.id, pic, v); Object.assign(body, { cover: v, csize: pic.length, coverNew: { track: r.cover.track, artist: r.cover.artist, album: r.cover.album } }); }
    if (!r.trouble) body.auto = { n: ((c.auto || {}).n || 0) + 1, at: st.now() };
    if (Object.keys(body).length) await st.write('songs/' + s.id, { ...body, u: { '.sv': 'timestamp' } });
    return r.trouble ? 'busy' : 'ok';
  } finally { if (ear) ear.close(); }
}