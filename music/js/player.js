// 재생: 목록 안에서만 이어 듣기 · 반복 · 섞기 · 이어 듣기 · 음량 맞추기 · 잠금화면 조작 · 잠들기 타이머
import * as st from './store.js';
import { on, emit, monthKey, toast } from './util.js';
import { gainFor, applyGain } from './mp3gain.js';
import { defaultArt } from './theme.js';
import { coverBlob } from './covers.js';

export const LISTS = { new: '🆕 새 노래', like: '❤ 좋아요', top: '🏆 TOP 5', all: '전체' };
const byNew = (a, b) => (b.added - a.added) || (a.title < b.title ? -1 : 1);
// 내 목록: 목록마다 settings/list_<id> 에 따로 저장한다 (두 기기에서 고쳐도 다른 목록을 덮어쓰지 않게). 지우면 deleted 시각만 적어 휴지통으로.
export const allMyLists = () => Object.entries(st.db.settings).filter(([k, x]) => k.startsWith('list_') && x && x.v && x.v.name).map(([k, x]) => ({ id: k.slice(5), ...x.v })).sort((a, b) => (a.made || 0) - (b.made || 0));
export const myLists = () => allMyLists().filter(l => !l.deleted);
export const myList = id => myLists().find(l => l.id === id) || null;
export const saveMyList = (id, v) => st.setSetting('list_' + id, v);
export const label = k => LISTS[k] || (k === 'sel' ? '☑ 고른 곡' : k && k.startsWith('my:') ? '📁 ' + ((myList(k.slice(3)) || {}).name || '내 목록') : '전체');
const okKind = k => !!LISTS[k] || k === 'sel' || (!!k && k.startsWith('my:') && !!myList(k.slice(3)));
export function listSongs(kind) {
  if (kind === 'top') return st.top(monthKey()).map(x => st.song(x.id));
  if (kind === 'sel') return P.sel.filter(st.alive).map(st.song);
  if (kind && kind.startsWith('my:')) { const l = myList(kind.slice(3)); return l ? (l.ids || []).filter(st.alive).map(st.song) : []; }
  const all = st.songs().sort(byNew);
  return kind === 'new' ? all.filter(s => s.isNew).sort((a, b) => (b.newAt || b.added) - (a.newAt || a.added)) : kind === 'like' ? all.filter(s => st.liked(s.id)) : all;
}

const audio = new Audio(); audio.preload = 'auto'; audio.setAttribute('playsinline', '');
export const P = { list: 'all', order: [], id: null, repeat: 'all', shuffle: false, loading: false, sleep: null, resume: null, sel: [] };   // resume: 앱을 열 때 듣던 곡·위치 (재생 바에 '이어 듣기'로 작게)
export const saved = new Set();            // 이 기기에 저장된 곡
let fetchSong = async () => false, canFetch = () => false;
export const setFetcher = (f, c) => { fetchSong = f; canFetch = c; };

let mounted = null;                       // 지금 실제로 틀 수 있게 올라가 있는 곡
let ready = {}, token = 0, baseVol = 1, pendingPos = 0, listened = 0, counted = false, lastCur = 0, lastWall = 0, errors = 0, want = false;
export const playing = () => !audio.paused && !audio.ended;
export const time = () => ({ cur: P.id && audio.src && !P.loading ? (audio.readyState ? audio.currentTime : pendingPos) : pendingPos, dur: (audio.readyState && isFinite(audio.duration) && audio.duration) || (st.song(P.id) || {}).dur || 0 });

/* ---------- 목록 ---------- */
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function refresh() {                       // 듣는 동안 목록이 바뀌면: 빠진 곡은 빼고 새 곡은 뒤에 붙인다
  if (P.list === 'top' && P.order.length) { P.order = P.order.filter(st.alive); return; }   // 달이 바뀌거나 순위가 바뀌어도 듣던 5곡을 그대로
  const ids = listSongs(P.list).map(s => s.id), has = new Set(ids), old = new Set(P.order);
  P.order = P.order.filter(id => has.has(id) || (id === P.id && st.alive(id))).concat(ids.filter(id => !old.has(id)));
}
const usable = id => st.alive(id) && (saved.has(id) || canFetch());
function near(dir) {                       // 다음(이전)에 틀 수 있는 곡 → {id, wrapped}
  const was = [...P.order]; refresh(); const set = new Set(P.order), seq = was.concat(P.order.filter(x => !was.includes(x))), n = seq.length, i = seq.indexOf(P.id);
  const okay = P.order.some(x => saved.has(x)) ? x => saved.has(x) : usable;   // 저장된 곡이 있으면 그 곡들로만 이어 간다 (받느라 멈추지 않게)
  for (let k = 1; k <= n; k++) { const j = i < 0 ? (dir > 0 ? k - 1 : n - k) : i + dir * k, id = seq[((j % n) + n) % n]; if (set.has(id) && okay(id)) return { id, wrapped: j < 0 || j >= n }; }
  return null;
}

/* ---------- 곡 준비 ---------- */
async function prepare(id) {
  if (ready[id]) return ready[id];
  let buf = await st.get('audio', id);
  if (!buf) { saved.delete(id); if (!canFetch() || !(await fetchSong(id))) return null; buf = await st.get('audio', id); if (!buf) return null; }
  if (ready[id]) return ready[id];
  const s = st.song(id) || {}, b = new Uint8Array(buf), g = gainFor(s), ok = applyGain(b, g);
  return ready[id] = { id, url: URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })), vol: ok ? 1 : Math.min(1, 10 ** (g / 20)) };
}
function trim(keep) { for (const id in ready) if (!keep.includes(id)) { URL.revokeObjectURL(ready[id].url); delete ready[id]; } }
let preT;
function preloadNext() { clearTimeout(preT); preT = setTimeout(async () => { const n = near(1); trim([P.id, n && n.id]); if (n && n.id !== P.id && saved.has(n.id)) try { await prepare(n.id); } catch {} }, 600); }

function mount(r, pos, play) {
  P.loading = false; mounted = r.id; pendingPos = pos || 0; baseVol = r.vol; audio.src = r.url; volume();
  audio.addEventListener('loadedmetadata', () => { if (audio.src === r.url && pendingPos) { audio.currentTime = lastCur = Math.min(pendingPos, Math.max(0, audio.duration - 1)); } pendingPos = 0; }, { once: true });
  lastCur = pos || 0; lastWall = Date.now();
  if (play) go(); meta(); preloadNext(); update(); remember(true);
}
function go() { want = true; const p = audio.play(); if (p) p.catch(e => { if (e.name === 'NotAllowedError') { want = false; update(); } }); }
async function start(id, { pos = 0, play = true, count = false, auto = false } = {}) {
  const my = ++token; P.id = id; listened = count ? 30 : 0; counted = count; want = play; pendingPos = pos;
  if (ready[id]) return mount(ready[id], pos, play);          // 미리 준비된 곡은 기다림 없이 바로 (화면이 꺼져 있을 때 중요)
  P.loading = true; mounted = null; audio.pause(); want = play; update();
  let r = null; try { r = await prepare(id); } catch (e) { console.warn(e); }
  if (my !== token) return;
  if (r) return mount(r, pos, want);
  P.loading = false; audio.removeAttribute('src'); audio.load(); update();
  if (play) { if (auto && errors++ < P.order.length) return next(true); toast('이 노래는 아직 못 받았어. 와이파이에서 받을게!'); }
}

/* ---------- 조작 ---------- */
export function playList(kind, id) {
  const ids = listSongs(kind).map(s => s.id); if (!ids.length) return toast('아직 노래가 없어!');
  if (id && !usable(id)) return toast('이 노래는 아직 못 받았어. 와이파이에서 받을게!');
  if (!id) id = (P.shuffle ? mix(ids) : ids).find(usable); if (!id) return toast('아직 받은 노래가 없어. 와이파이에서 받을게!');
  P.list = kind; P.order = P.shuffle ? [id, ...mix(ids.filter(x => x !== id))] : ids; errors = 0; start(id);
}
export function playIds(ids) { P.sel = [...ids]; playList('sel'); }   // 고른 곡만 듣기
export function toggle() {
  if (!P.id) return playList(P.list);
  if (playing() || (P.loading && want)) { want = false; audio.pause(); return update(); }
  if (mounted === P.id && !audio.error && !P.loading) return go();
  start(P.id, { pos: pendingPos, count: counted });
}
export const pause = () => { want = false; audio.pause(); update(); };
export function next(auto) {
  const n = near(1);
  if (!n) { if (!auto) toast(P.order.length ? '아직 받은 노래가 없어. 와이파이에서 받을게!' : '아직 노래가 없어!'); return; }
  if (auto && n.wrapped && P.repeat === 'off') return start(n.id, { play: false });
  if (n.id === P.id) return replay(auto);
  start(n.id, { auto });
}
export function prev() {
  if (P.id && time().cur > 3 && mounted === P.id) return seek(0);
  const n = near(-1); if (!n) return next(); if (n.id === P.id) return replay(); start(n.id);
}
function replay(natural) { if (mounted !== P.id) return start(P.id); audio.currentTime = 0; lastCur = 0; if (natural) { listened = 0; counted = false; } go(); }
export function seek(t) { if (!audio.readyState) { pendingPos = t; } else { audio.currentTime = t; lastCur = t; } update(); remember(); }
export function cycleRepeat() { P.repeat = { all: 'one', one: 'off', off: 'all' }[P.repeat]; toast({ all: '🔁 전체 반복', one: '🔂 한 곡 반복', off: '반복 꺼짐' }[P.repeat], 1500); remember(true); update(); }
export function toggleShuffle() {
  P.shuffle = !P.shuffle; const now = listSongs(P.list).map(s => s.id), ids = P.list === 'top' && P.order.length ? now.filter(x => P.order.includes(x)).concat(P.order.filter(x => !now.includes(x))) : now;
  P.order = P.shuffle ? [P.id, ...mix(ids.filter(x => x !== P.id))].filter(Boolean) : ids;
  toast(P.shuffle ? '🔀 랜덤 듣기' : '순서대로', 1500); remember(true); update(); preloadNext();
}
export function setSleep(v) { P.sleep = v === 'song' ? { song: true } : v ? { until: Date.now() + v * 60000 } : null; volume(); update(); }

/* ---------- 소리 크기와 잠들기 ---------- */
function sleepLeft() { const s = P.sleep; if (!s) return Infinity; return s.song ? (audio.duration || Infinity) - audio.currentTime : (s.until - Date.now()) / 1000; }
function volume() { const l = sleepLeft(); audio.volume = baseVol * (l < 10 ? Math.max(0, l / 10) : 1); }
function sleepTick() {
  if (!P.sleep) return;
  if (!P.sleep.song && sleepLeft() <= 0) { P.sleep = null; pause(); volume(); return; }
  volume();
}
setInterval(sleepTick, 250);

/* ---------- 재생 기록 ---------- */
audio.addEventListener('playing', () => { if (P.resume) { P.resume = null; update(); } });   // 무엇이든 재생을 시작하면 '이어 듣기' 표시는 끝
audio.addEventListener('timeupdate', () => {
  if (mounted !== P.id) return;
  const c = audio.currentTime, w = Date.now(), d = c - lastCur, real = (w - lastWall) / 1000; lastCur = c; lastWall = w;
  if (d > 0 && d <= real + 1.5 && !audio.paused) listened += Math.min(d, real + .3);   // 건너뛴 부분은 들은 시간으로 세지 않는다
  if (!counted && listened >= 30 && P.id) { counted = true; st.addPlay(monthKey(), P.id); }
  sleepTick(); emit('time'); if (w - lastSave > 5000) remember();
});
audio.addEventListener('ended', () => {
  errors = 0; const id = P.id, dur = audio.duration || 0;
  if (listened >= dur * .5 && st.song(id) && st.isBadgeNew(st.song(id))) st.write('heard', { [id]: st.now() });
  if (P.sleep && P.sleep.song) { P.sleep = null; want = false; const n = near(1); if (n && n.id !== id) start(n.id, { play: false }); volume(); return update(); }
  if (P.repeat === 'one') return replay(true);
  next(true);
});
audio.addEventListener('error', () => { if (!audio.src || P.loading || !want) return; if (errors++ < Math.max(1, P.order.length)) next(true); });
audio.addEventListener('playing', () => { errors = 0; want = true; lastCur = audio.currentTime; lastWall = Date.now(); update(); });
audio.addEventListener('pause', () => { update(); if (!audio.ended) remember(true); });
for (const e of ['play', 'loadedmetadata', 'seeked', 'durationchange']) audio.addEventListener(e, () => update());

/* ---------- 이어 듣기 ---------- */
let lastSave = 0, lastSent = 0;
const KEY = 'jiomusic_last';
function snapshot() { return { list: P.list, id: P.id, pos: Math.round(time().cur * 10) / 10, repeat: P.repeat, shuffle: P.shuffle, counted, t: st.now() }; }
export function remember(send) {
  lastSave = Date.now(); if (!st.local.device || !P.id || st.frozen) return; const s = snapshot();
  try { localStorage.setItem(KEY, JSON.stringify({ ...s, order: P.shuffle || P.list === 'top' ? P.order : null, sel: P.list === 'sel' ? P.sel : null })); } catch {}
  if (send && Date.now() - lastSent > 3000) { lastSent = Date.now(); st.write('last/' + st.local.device, { ...s, sel: P.list === 'sel' ? P.sel : null }); }
}
addEventListener('pagehide', () => remember());
document.addEventListener('visibilitychange', () => { if (document.hidden) { lastSent = 0; remember(true); } });
export function restore() {                // 듣던 목록·곡·위치 되살리기. 이 기기의 기록만 쓴다 (다른 기기에서 듣던 곳은 따라가지 않는다)
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (!s || !s.id) s = st.db.last[st.local.device] || null;
  if (s && s.list === 'sel') P.sel = s.sel || s.order || [];
  if (s) { P.list = okKind(s.list) ? s.list : 'all'; P.repeat = ['all', 'one', 'off'].includes(s.repeat) ? s.repeat : 'all'; P.shuffle = !!s.shuffle; }
  if (!listSongs(P.list).length && !(s && s.order && s.order.some(st.alive))) P.list = 'all';
  const ids = listSongs(P.list).map(x => x.id); P.order = s && s.order || (P.shuffle ? mix(ids) : ids); refresh();
  P.resume = s && s.id && st.alive(s.id) && (s.pos || 0) > 3 ? { id: s.id, pos: s.pos } : null;
  if (s && s.id && st.alive(s.id)) { P.id = s.id; pendingPos = s.pos || 0; counted = !!s.counted; if (saved.has(s.id)) return start(s.id, { pos: s.pos || 0, play: false, count: counted }); }
  else { const n = near(1); if (n) { P.id = n.id; if (saved.has(n.id)) return start(n.id, { play: false }); } }
  update();
}
on('data', p => {
  if (p !== 'songs' && p !== 'likes') return;
  if (P.id && !st.alive(P.id)) { const was = playing(), n = near(1); if (n && n.id !== P.id) start(n.id, { play: was }); else { pause(); mounted = null; audio.removeAttribute('src'); audio.load(); P.id = null; pendingPos = 0; } }
  if (!P.id && st.local.device && booted) restore();
  update();
});
let booted = false; export const boot = () => { booted = true; return restore(); };

/* ---------- 잠금화면 · 블루투스 ---------- */
const ms = navigator.mediaSession;
async function meta() {
  if (!ms || !window.MediaMetadata) return; const id = P.id, s = st.song(id); if (!s) return;
  const put = art => { if (P.id === id) ms.metadata = new MediaMetadata({ title: s.title, artist: s.artist || '', album: '지오뮤직', artwork: art ? [{ src: art, sizes: '512x512' }] : [] }); };
  put(); const c = await coverBlob(s);
  put(c ? await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(''); r.readAsDataURL(c); }) : await defaultArt());
}
on('cover', id => id === P.id && meta()); on('themed', meta);
if (ms) {
  const set = (a, f) => { try { ms.setActionHandler(a, f); } catch {} };
  set('play', () => { if (!playing()) toggle(); }); set('pause', pause); set('stop', pause);
  set('previoustrack', () => prev()); set('nexttrack', () => next());
  set('seekto', d => seek(d.seekTime)); set('seekbackward', null); set('seekforward', null);
}
function update() {
  if (ms) { ms.playbackState = playing() ? 'playing' : P.id ? 'paused' : 'none'; try { if (audio.duration && isFinite(audio.duration)) ms.setPositionState({ duration: audio.duration, position: Math.min(audio.currentTime, audio.duration), playbackRate: 1 }); } catch {} }
  emit('player');
}
// 블루투스·이어폰이 끊기면 멈춘다. (안드로이드와 아이폰은 기기가 먼저 멈춰 주고, 여기서 한 번 더 확인한다)
// 멈춘 뒤에는 절대 저절로 다시 틀지 않는다.
const md = navigator.mediaDevices; let outs = null;
async function outputs() { try { return (await md.enumerateDevices()).filter(d => d.kind === 'audiooutput').length; } catch { return null; } }
if (md && md.enumerateDevices) {
  outputs().then(n => outs = n);
  md.addEventListener && md.addEventListener('devicechange', async () => { const n = await outputs(); if (n != null && outs != null && n < outs && playing()) pause(); outs = n; });
}
export const _audio = audio;
