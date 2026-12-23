// 노래 이름 알아내기 + 가사·표지를 엄마 대신 끝까지 찾기
// 파일 이름 → iTunes 공식 이름(영어 제목) → LRCLIB 가사 → iTunes 표지. 미리듣기 소리를 내 노래와 비교해서 같은 녹음일 때 가장 믿는다.
// 밖으로 보내는 것은 제목·가수(와 소리 지문 숫자)뿐이고, 노래 소리는 이 기기 안에서만 비교한다.
import * as st from './store.js';
import * as cloud from './cloud.js';
import { lookup, sameArtist, sameName, otherArtist, rename, key, isKo } from './lrclib.js';
import { songs as itunes, odd, bare, coverOf, pickCover, byRule, loadCover, korean, KR, JP } from './coverfind.js';
import { sameSound } from './kana.js';
import * as aid from './aid.js';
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
  return { chs: back, close: () => w.terminate(), place: x => ask('place', { x }), print: () => ask('print'), fit: x => ask('fit', { x }).catch(() => ({ sure: false, d: 0 })),
    same: async url => { try { const r = await fetch(url, { signal: AbortSignal.timeout(12000), credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) return null; const c = await decode(await r.arrayBuffer()); return await ask('same', { chs: c, sr: SR }, c.map(x => x.buffer)); } catch (e) { console.warn('미리듣기', e.message); return null; } } };
}

/* ---------- 이 노래가 무슨 노래인지 (파일 이름은 찾는 말로만 쓴다) ---------- */
// ① 소리 지문(열쇠가 있을 때) → ② iTunes 에서 찾아 미리듣기와 소리가 같은 곡 → ③ 애매하면 이름은 그대로 두고 확인 표시만
// 소리가 겹치는 정도: 같은 노래는 0.6~0.97, 다른 노래는 0.4 아래였다 (30곡으로 재 봄). 그 사이면 애매한 것
export const SURE = .72, MAY = .45, FAR = .4; const NEAR = 12, VER = /[([][^)\]]*(live|ver\.?|version|remix|acoustic|라이브|버전)\s*[)\]]/i;
export const avg = r => r.score.reduce((a, b) => a + b, 0) / (r.score.length || 1), foreign = s => /[\u3040-\u30ff\u4e00-\u9fff]/.test(s) && !isKo(s), kor = s => isKo(s);
// "사랑을 했다 (LOVE SCENARIO)" → "사랑을 했다"
const nice = s0 => { const s = s0.replace(/\s*[([](?:feat|ft|with)\b[^)\]]*[)\]]/i, ''), b = bare(s); return b && kor(b) && !kor(s.replace(b, '')) ? b : s.trim(); };
export const eq = (a, b) => !!key(a) && (key(a) === key(b) || (!!key(bare(a)) && key(bare(a)) === key(bare(b))));
export const sameWho = (a, b) => sameArtist(a, b) || sameSound(a, b);          // 로쿠데나시 = ロクデナシ
// 지금 이름 q 와 진짜 이름들(names: 한국 이름, 영어 이름)을 보고 어떻게 적을지 정한다. ask: 엄마에게 물어볼 것
export function decide(q, names) {
  const off = names[0], hit = f => names.some(f), t0 = q.title || '', a0 = q.artist || ''; let title = t0, artist = a0, ask = false;
  const aSame = !!a0 && hit(n => sameWho(a0, n.artist)), tIsArtist = hit(n => eq(n.artist, t0));
  const tSame = hit(n => eq(n.title, t0) || (aSame && key(t0).length > 2 && key(n.title).includes(key(t0))));             // 가수가 맞고 긴 공식 제목 안에 지금 제목이 있으면 같은 이름 (짧은 쪽을 쓴다)
  if (tSame) { const n = names.find(n => kor(n.title) && eq(n.title, t0)); if (n) title = key(n.title) === key(t0) ? n.title.trim() : /[([]/.test(t0) ? t0 : bare(n.title); }          // 사랑을했다 → 사랑을 했다
  else if (!foreign(off.title) && (kor(off.title) || !kor(t0) || tIsArtist)) title = nice(off.title);
  else if (!aSame) ask = true;                                                                                      // 한글 이름인데 진짜 이름은 외국말뿐: 바꾸지 않고 묻는다
  if (!aSame && !foreign(off.artist)) { if (!a0) artist = off.artist; else if (!(tSame || ask) || kor(a0) === kor(off.artist)) artist = off.artist; }   // 아일릿 = ILLIT 처럼 글자만 다른 이름은 그대로
  else if (!a0 && !ask) ask = true;
  return { title, artist, ask };
}
// 결과: hit(소리가 같은 iTunes 곡) name(바꿀 이름, 확실할 때만) ask({t,a,by} 물어볼 것) list/no(표지·가사 찾기에서 이어 쓴다)
// heard: 들어 본 후보 모두, may: 소리가 애매한 후보, print: 소리 지문이 알려 준 이름, sure: 소리로 확실함
const askOf = (h, n, by) => ({ t: n.title, a: n.artist, by, id: h.x.trackId, pv: h.x.previewUrl, at: h.at || 0, art: h.x.artworkUrl100 || '', al: h.x.collectionName || '', x: h.x.trackName });
export async function whoIs({ title, artist, dur, askNo }, ear, k = aid.keys()) {
  const w = { hit: null, name: null, ask: null, may: null, sure: false, heard: [], print: null, by: '', ko: null, list: [], no: new Set(), trouble: false }, q = { title, artist: artist || '' }; if (!ear || !title) return w;
  const seen = new Set(); let top = null, print = null;
  const find = async (term, more) => { let l; try { l = await itunes(term.slice(0, 80), 15, more); } catch (e) { w.trouble = true; return []; } let n = 0;
    for (const x of l) { if (!x.previewUrl || !x.trackTimeMillis || seen.has(x.trackId) || odd(x, title) || Math.abs(x.trackTimeMillis / 1000 - dur) > NEAR) continue; if (++n > 4) break;
      seen.add(x.trackId); const r = await ear.same(x.previewUrl); if (!r) continue; const s = avg(r), g = { x, s, same: r.same, at: r.at }; w.heard.push(g); if (!r.same) { w.no.add(x.trackId); continue; } if (!top || s > top.s + .005) top = g; if (s >= .9) break; } return l; };
  if (k.app) try { print = await aid.ask(await ear.print(), dur, k); } catch (e) { console.warn('소리 지문', e.message); }                  // 안 되면 조용히 다음 방법으로
  w.print = print; const pq = print && `${print.artist} ${bare(print.title)}`, good = () => top && top.s >= SURE;
  if (print && foreign(print.title + print.artist)) { await find(pq, JP); if (!top) await find(bare(print.title), JP); }      // 일본 노래: 일본어 이름으로 일본 iTunes 에서 먼저
  if (print && !good()) await find(pq, KR);
  const main = artist ? `${artist} ${title}` : title;
  if (!top || top.s < SURE) w.list = await find(main); if (!top || top.s < SURE) await find(main, KR); if (artist && !top) await find(title); if (!top && foreign(main)) await find(main, JP);
  // 소리는 어중간해도 지문이 같은 이름을 말하면 같은 노래로 본다
  const agree = l => !!print && print.score >= .9 && l.some(n => eq(n.title, print.title) || (key(print.title).length > 2 && key(n.title).includes(key(print.title)))) && l.some(n => sameWho(n.artist, print.artist));        // l 은 같은 곡의 한국 이름과 영어 이름: 제목은 한국 것, 가수는 영어 것과 맞아도 된다
  let may = top ? null : w.heard.filter(h => h.s >= MAY && !(askNo || {})['i' + h.x.trackId]).sort((a, b) => b.s - a.s)[0]; let mayKo = null;
  if (may) { mayKo = await korean(may.x.trackId).catch(() => null); if (agree([may.x, mayKo].filter(Boolean).map(x => ({ title: x.trackName, artist: x.artistName })))) { top = may; w.no.delete(may.x.trackId); }
    else if (may.s < .6 && ![may.x, mayKo].some(x => x && (eq(x.trackName, title) || (artist && sameWho(artist, x.artistName))))) may = null; }        // 이름도 가수도 안 닮았으면 묻지 않는다
  const p = print ? { title: print.title, artist: print.artist } : null;
  if (top) {
    const us = { title: top.x.trackName, artist: top.x.artistName }; w.hit = top.x; w.ko = await korean(top.x.trackId).catch(() => null);
    const names = [...(w.ko ? [{ title: w.ko.trackName, artist: w.ko.artistName }] : []), us, ...(p ? [p] : [])], d = decide(q, names), sure = w.sure = (top.s >= SURE || agree(names.filter(n => n !== p))) && !(VER.test(us.title) && !VER.test(title));
    w.by = 'sound'; if (sure && !d.ask) w.name = { title: d.title, artist: d.artist }; else if (d.ask || d.title !== title || d.artist !== q.artist) w.ask = askOf(top, names[0], 'sound'); else w.name = { ...q };
  } else if (p) { const d = decide(q, [p]); w.by = 'print'; if (print.score >= .9 && !d.ask) w.name = { title: d.title, artist: d.artist }; else w.ask = { t: p.title, a: p.artist, by: 'print' }; }
  if (!top && may) { const n = mayKo || may.x; w.may = askOf(may, { title: n.trackName, artist: n.artistName }, 'may'); if (!w.name) w.ask = w.may; }        // 정말 애매: 들어 보고 고르게 한다
  return w;
}
// 이름을 못 알아냈을 때: 가사 사이트에 제목·가수·길이가 모두 같은 곡이 있으면 맞는 이름, 아니면 확인 표시 (비슷한 이름이 있으면 같이 보여 준다)
export function doubt(w, r, q, weak) {
  if (w.name) return null; if (w.ask) return w.ask; const b = r && r.best, n = b && !r.via ? rename(b, q.title, q.artist) : null;
  if (n) return { t: n.title, a: n.artist, by: 'lyrics' }; if (!weak || (q.artist && b && b.sc === 3 && b.how === 'same')) return null; return { t: '', a: '', by: '' };
}

// 결과: lyr(가사 또는 null) best(찾은 곳) via(영어 이름) other(가수가 달라 안 쓴 것) fit cover, trouble(인터넷·사이트 문제로 다 못 찾음)
export async function findAll({ title, artist, dur }, ear, { lyrics = true, cover = true, who = null } = {}) {
  const out = { lyr: null, best: null, via: null, other: '', cover: null, fit: null, why: '', trouble: false }; if (!title) return { ...out, why: 'none' };
  const q = { title, artist: artist || '', dur, ko: isKo(title, artist, who && who.ko ? who.ko.trackName + who.ko.artistName : '') }, seen = new Set(), no = who ? who.no : new Set(); let list = who ? who.list : [], hit = who ? who.hit : null;
  const ask = async t => { try { return await itunes(t); } catch (e) { out.trouble = true; return []; } };
  const listen = async l => { if (!ear) return null; let k = 0;
    for (const x of l) { if (!x.previewUrl || !x.trackTimeMillis || odd(x, title) || seen.has(x.trackId) || Math.abs(x.trackTimeMillis / 1000 - dur) > 12) continue; if (++k > 4) break; seen.add(x.trackId); const r = await ear.same(x.previewUrl); if (r && r.same) return x; if (r) no.add(x.trackId); } return null; };
  let r = null;
  if (lyrics) { const a = await lookup(q); r = a.best; out.why = a.why; if (a.why === 'offline' || a.why === 'busy') out.trouble = true; if (a.why === 'offline') return out; }
  const pn = who && who.print && who.print.score >= .9 ? { trackName: who.print.title, artistName: who.print.artist, trackTimeMillis: dur * 1000 } : null;       // 소리 지문이 알려 준 이름 (일본어 이름 등)
  const good = () => r && r.lyr.type === 'timed' && r.sc >= 2 && r.g >= 0;
  if (!hit && (cover || !good())) {
    if (!who) { list = await ask(artist ? `${artist} ${title}` : title); hit = await listen(list); }
    if (!hit && ear && !out.trouble) {        // 단서로 한 번 더: 가사 사이트의 영어 이름, 연주 앨범에 적힌 영어 제목
      const main = artist ? `${artist} ${title}` : title, hint = [r && `${r.artist} ${bare(r.title)}`, ...list.filter(x => odd(x, title) && x.trackTimeMillis && Math.abs(x.trackTimeMillis / 1000 - dur) <= 10).map(x => `${artist} ${bare(x.trackName)}`)].filter(x => x && x !== main);
      for (const t of [...new Set(hint)].slice(0, 2)) { const l = await ask(t.slice(0, 59)); hit = await listen(l); if (hit) break; }
    }
  }
  if (lyrics && !good()) {                   // 공식 이름으로 다시. 소리로 확인한 곡이 먼저, 비교를 못 했을 때만 길이로 짐작한다
    const rule = hit || pn || no.size ? null : byRule(list, q);
    for (const o of [hit, pn, rule].filter(Boolean)) { if (good()) break; const k = await lookup({ title: o.trackName, artist: o.artistName, dur: o.trackTimeMillis / 1000, ko: q.ko }); if (k.why === 'offline' || k.why === 'busy') out.trouble = true;
      if (k.best && k.best.sc >= 2 && (!r || r.sc < 2 || (k.best.v >= r.v && k.best.lyr.type === 'timed'))) { r = { ...k.best, off: Math.round(Math.abs(o.trackTimeMillis / 1000 - dur)) }; out.via = { title: o.trackName, artist: o.artistName }; } }
  }
  if (r && !out.via && otherArtist(r, q.artist) && !(hit && sameArtist(hit.artistName, r.artist))) { out.other = r.artist; out.otherBest = r; r = null; }
  if (r) {
    out.best = r; out.why = ''; out.lyr = { ...r.lyr }; if (r.off > 3) out.lyr.off = r.off;
    if (r.lyr.type === 'timed' && ear) { const f = await ear.fit(parseLrc(r.lyr.text).map(x => x[0])); out.fit = f; if (f.sure) { delete out.lyr.off; if (Math.abs(f.d) >= .1) out.lyr.text = shiftLrc(r.lyr.text, f.d); } }
  }
  if (cover) { if (hit && hit.artworkUrl100) out.cover = { ...coverOf(hit, true), heard: true }; else { const l = list.filter(x => !no.has(x.trackId)), c = pickCover(l, q); if (c && (c.sure || !no.size)) out.cover = { ...c, pv: (l.find(x => x.trackName === c.track && x.artistName === c.artist && (x.collectionName || '') === c.album) || {}).previewUrl || '' }; } }
  return out;
}
// 곡에 붙이는 확인 표시
export const mark = (r, rough) => ({ by: (r && r.best && r.best.artist) || '', t: (r && r.best && r.best.title) || '', d: r && r.fit && r.fit.sure ? r.fit.d : null, rough: rough || null });
// 물어볼 후보가 없는 곡(nameAsk.t 가 빈 것)은 엄마에게 묻지 않고, 다음에 저절로 다시 찾기만 한다
export const toCheck = s => !!(s.coverNew || s.named || (s.nameAsk && s.nameAsk.t) || s.lyrNew);
export const newCover = c => c.heard ? null : { track: c.track, artist: c.artist, album: c.album, pv: c.pv || '', art: c.url || '' };        // 소리로 확인한 표지는 묻지 않는다

/* ---------- 빠진 가사·표지 다시 찾기 (엄마 모드를 열 때) ---------- */
// 한 곡에 많아야 5번: 처음 → 1일 뒤 → 3일 뒤 → 7일 뒤 → 14일 뒤. 한 번 열 때 5곡까지, 곡 사이는 3초 쉰다.
export const MAX = 5; const GAP = [0, 1, 3, 7, 14], ONCE = 5; export const A = { on: false, i: 0, n: 0 };
const needL = s => !s.lyrNone && (!s.lyr || !s.lyr.text || !!(s.lyrNew && s.lyrNew.rough)), needC = s => !s.cover && !s.coverOk && !s.coverNone, needN = s => !!s.nameAsk && !s.nameAsk.t && !s.nameOk;   // 이름: 전혀 못 알아낸 곡만 다시
export const due = (s, now = st.now()) => { const a = s.auto || {}, n = a.n || 0; return (needL(s) || needC(s) || needN(s)) && n < MAX && (!n || now - (a.at || 0) >= GAP[n] * DAY); };
let busy = null, more = false;            // more: 다시 확인하는 중에 또 부르면, 하던 곡만 마치고 빠진 것부터 찾는다
export const autoFill = (opt = {}) => { if (busy) { more = true; return busy; } more = false; return busy =  run(opt).catch(e => console.warn('다시 찾기', e)).finally(() => { busy = null; A.on = false; emit('fill'); if (more && !opt.last) { more = false; setTimeout(() => autoFill({ ...opt, last: true }), 200); } }); };
async function run({ skip = () => false, rest = 3000 }) {
  const can = () => navigator.onLine && cloud.signedIn() && !cloud.stopAt && !st.frozen && !skip();
  if (!can() || st.now() < (st.local.fillWait || 0)) return; if (!await sync()) return;      // 다른 기기에서 고친 것을 먼저 받는다
  const ids = st.songs().filter(s => due(s)).sort((a, b) => ((a.auto || {}).n || 0) - ((b.auto || {}).n || 0) || b.added - a.added).slice(0, ONCE).map(s => s.id); A.n = ids.length;
  for (let i = 0; i < ids.length; i++) {
    if (!can()) return; const s = st.song(ids[i]); if (!s || !st.alive(s.id) || !due(s)) continue; A.on = true; A.kind = 'fill'; A.i = i + 1; emit('fill');
    if (await one(s) === 'busy') { await st.saveLocal({ fillWait: st.now() + 36e5 }); return; }   // 사이트가 바쁘면 한 시간 쉰다 (횟수에는 넣지 않는다)
    if (i < ids.length - 1) await sleep(rest);
  }
  // 이어서: 이미 정한 이름·표지가 노래 소리와 맞는지 다시 확인 (곡마다 한 번, 한 번 열 때 5곡까지)
  const { recheck, checkDue } = await import('./recheck.js'), l = st.songs().filter(checkDue).sort((a, b) => b.added - a.added).slice(0, ONCE).map(s => s.id); A.n = l.length;
  for (let i = 0; i < l.length && can() && !more; i++) { const s = st.song(l[i]); if (!s || !st.alive(s.id) || !checkDue(s)) continue; A.on = true; A.kind = 'check'; A.i = i + 1; emit('fill'); if (await recheck(s) === 'busy') return; if (i < l.length - 1) await sleep(rest); }
}
export async function soundOf(id) {
  let buf = await st.get('audio', id).catch(() => null); if (!buf && wifi() !== false) { const b = await cloud.download(`audio/${id}.mp3`).catch(() => null); if (b) buf = b.buffer ? b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) : b; } return buf;
}
export async function earFor(id) { const buf = await soundOf(id); return buf ? await hear(await decode(buf.slice(0)), SR).catch(e => { console.warn('소리 비교 없이 찾기', e.message); return null; }) : null; }
async function one(s) {
  let ear = null;
  try {
    ear = await earFor(s.id);
    const w = ear ? await whoIs(s, ear) : null, nm = w && w.name && needN(s) ? w.name : { title: s.title, artist: s.artist || '' }, body = {};
    const r = needL(s) || needC(s) ? await findAll({ ...nm, dur: s.dur }, ear, { lyrics: needL(s), cover: needC(s), who: w }) : { lyr: null, cover: null, trouble: false }; if (w && w.trouble) r.trouble = true;
    let pic = null; if (r.cover) try { const { shrinkCover } = await import('./upload.js'); pic = await shrinkCover(await loadCover(r.cover.url)); } catch (e) { r.trouble = true; }
    let lyr = r.lyr, rough = null; if (lyr && lyr.type === 'plain') { const tx = ear ? await ear.place(lyr.text).catch(() => '') : ''; rough = true; if (tx) lyr = { type: 'timed', text: tx, src: 'auto' }; }
    const c = st.song(s.id); if (!c || !st.alive(s.id) || c.title !== s.title || (c.artist || '') !== (s.artist || '')) return;      // 찾는 사이 엄마가 고쳤으면 넣지 않는다
    if (w && w.may && !needN(c) && needC(c) && !pic) body.nameAsk = w.may;                       // 이름은 정해졌는데 표지가 애매한 곡
    if (w && needN(c)) { if (w.name) Object.assign(body, { nameAsk: null }, w.name.title !== c.title || w.name.artist !== (c.artist || '') ? { ...w.name, nameOld: { title: c.title, artist: c.artist || '' } } : {}); else if (w.ask) body.nameAsk = w.ask; }
    if (lyr && needL(c) && !(rough && c.lyr)) Object.assign(body, { lyr, lyrOld: c.lyr || c.lyrOld || null, lyrNew: mark(r, rough) });
    if (pic && needC(c)) { const { putCover } = await import('./upload.js'), v = Math.max(c.cover || 0, c.coverV || 0) + 1; await putCover(s.id, pic, v); Object.assign(body, { cover: v, csize: pic.length, coverNew: newCover(r.cover) }); }
    if (!r.trouble) body.auto = { n: ((c.auto || {}).n || 0) + 1, at: st.now() };
    if (Object.keys(body).length) await st.write('songs/' + s.id, { ...body, u: { '.sv': 'timestamp' } });
    return r.trouble ? 'busy' : 'ok';
  } finally { if (ear) ear.close(); }
}