// 기록 주고받기 · 노래 미리 받아 두기 · 30일 지난 휴지통 정리
import * as st from './store.js';
import * as cloud from './cloud.js';
import { saved, setFetcher } from './player.js';
import { on, emit, monthKey, prevMonth, DAY } from './util.js';

export const S = { state: 'idle', left: 0, busy: false, error: '' };
const net = navigator.connection;
export function wifi() { if (!net || !net.type || net.type === 'unknown' || net.type === 'other') return null; return net.type === 'wifi' || net.type === 'ethernet'; }
const mayDownload = () => navigator.onLine && cloud.signedIn() && (st.local.dl === 'any' || wifi() === true);

let running = null, again = false, wantFull = false;
export function sync(full) {
  if (!cloud.configured() || !cloud.signedIn() || st.frozen) return Promise.resolve(false);
  if (running) { again = true; wantFull = wantFull || !!full; return running; }
  return running = run(full).then(() => { S.error = ''; return true; }, e => { S.error = e.message; return false; })
    .finally(() => { running = null; emit('sync'); if (again) { again = false; const f = wantFull; wantFull = false; setTimeout(() => sync(f), 300); } });
}
async function run(full) {
  const t0 = Date.now(); let sv = await cloud.rtdb(`devices/${st.local.device}/seen`, { method: 'PUT', body: { '.sv': 'timestamp' } });
  if (typeof sv !== 'number') sv = await cloud.rtdb(`devices/${st.local.device}/seen`);
  if (typeof sv === 'number') st.setClock(sv - Math.round((t0 + Date.now()) / 2));
  const first = !st.local.synced, u = full || first ? 0 : Math.max(0, (st.local.songU || 0) - 5000);
  const m = monthKey(), pm = prevMonth(m), all = full || first || st.local.syncMonth !== m, part = p => cloud.rtdb(p);
  const [songs, likes, heard, settings, requests, last, mom, plays] = await Promise.all([
    cloud.rtdb('songs', { query: u ? `&orderBy=${encodeURIComponent('"u"')}&startAt=${u}` : '' }),
    part('likes'), part('heard'), part('settings'), part('requests'), part('last/' + st.local.device), part('mom'),
    all ? part('plays') : Promise.all([part('plays/' + m), part('plays/' + pm)]).then(([a, b]) => ({ [m]: a || {}, [pm]: b || {} })),
  ]);
  st.receive('last', last ? { [st.local.device]: last } : {});   // 듣던 곡·위치·목록은 이 기기 것만 받는다. 곡 목록보다 먼저
  st.receive('songs', songs, true);
  st.receive('likes', likes); st.receive('heard', heard); st.receive('settings', settings); st.receive('requests', requests); st.receive('mom', mom);
  st.receive('plays', plays, true);
  await st.flushDisk();
  await st.saveLocal({ synced: true, syncMonth: m, songU: Object.values(songs || {}).reduce((a, s) => Math.max(a, +s.u || 0), st.local.songU || 0) });
  let err; try { await send(); } catch (e) { err = e; }   // 못 올린 기록이 있어도 노래 받기는 계속한다
  emit('synced'); purge().catch(e => console.warn(e)); downloads();
  if (cloud.stopAt) cloud.checkStore();      // 결제가 다시 연결됐는지 확인
  if (err) throw err;
}
async function send() {
  let err;
  for (const [path, body] of Object.entries({ ...st.outbox })) {
    try { await cloud.rtdb(path, { method: 'PATCH', body }); await st.done(path, body); }
    catch (e) { if (!e.status) throw e; err = e; }      // 한 항목이 거절돼도 나머지는 보낸다. 거절된 기록도 버리지 않고 남겨 둔다
  }
  if (err) throw err;
}

// 한 가지 기록만 지금 바로 보내 본다. 서버에 저장됐으면 true (못 보내면 대기열에 남아 나중에 저절로 간다)
export async function sendNow(path) {
  const body = st.outbox[path]; if (!body) return true; if (!navigator.onLine || !cloud.signedIn()) return false;
  try { await cloud.rtdb(path, { method: 'PATCH', body }); await st.done(path, body); return true; } catch { return false; }
}

/* ---------- 노래 받기 ---------- */
export const missing = () => st.songs().filter(s => !saved.has(s.id));
const inflight = {}; let netFail = false;
export function fetchSong(id) {
  return inflight[id] || (inflight[id] = (async () => {
    try {
      const s = st.song(id), b = await cloud.download(`audio/${id}.mp3`); if (!b || !b.byteLength || (s.size && b.byteLength !== s.size)) return false;
      await st.put('audio', id, b); saved.add(id); await fetchCover(s).catch(() => {}); emit('saved'); return true;
    } catch (e) { console.warn('받기 실패', id, e.message); netFail = e instanceof cloud.NetError; if (e.name === 'QuotaExceededError') S.error = '기기 저장 공간이 부족해요'; return false; }
  })().finally(() => delete inflight[id]));
}
async function fetchCover(s) {
  if (!s || !s.cover) return; const c = await st.get('covers', s.id); if (c && c.v === s.cover) return;
  await st.put('covers', s.id, { v: s.cover, data: await cloud.download(`covers/${s.id}.jpg`) }); emit('cover', s.id);
}
export async function downloads(force) {
  if (S.busy) { S.force = S.force || force; return; }
  if (!force && !mayDownload()) { emit('sync'); return; }
  S.busy = true; S.force = force; const failed = new Set(), wasWifi = wifi() === true; let nets = 0;
  const go = () => (S.force && !(wasWifi && wifi() === false)) || mayDownload();   // 와이파이로 받다가 나가면 멈춘다
  try {
    for (;;) {
      const list = missing().filter(s => !failed.has(s.id)); S.left = list.length; emit('sync');
      if (!list.length || !go()) break; netFail = false;
      if (!(await fetchSong(list[0].id))) { failed.add(list[0].id); if (!navigator.onLine || (netFail && ++nets >= 2)) break; }
    }
    for (const s of st.songs()) if (s.cover && saved.has(s.id) && go()) try { await fetchCover(s); } catch { break; }
  } finally { S.busy = false; S.left = 0; S.force = false; emit('sync'); }
  return failed.size === 0;
}
setFetcher(fetchSong, () => navigator.onLine && cloud.signedIn() && (st.local.dl === 'any' || wifi() === true));

/* ---------- 휴지통: 30일 지나면 파일만 지우고 재생 기록은 남긴다 ---------- */
async function purge() {
  if (!st.clockKnown()) return;
  const T = { '.sv': 'timestamp' }, mark = (id, body) => cloud.rtdb('songs/' + id, { method: 'PATCH', body: { ...body, u: T } });
  for (const [id, s] of Object.entries(st.db.songs)) {
    if (s.purged && saved.has(id)) { await st.del('audio', id); await st.del('covers', id); saved.delete(id); }
    const due = s.deleted && !s.purged && st.now() - s.deleted >= 30 * DAY;
    if (!(due || (s.purged && !s.gone)) || st.outbox['songs/' + id]) continue;
    const f = await cloud.rtdb('songs/' + id);                // 그 사이 다른 기기에서 복구했는지 한 번 더 확인
    if (!f || !f.deleted || f.gone || (!f.purged && st.now() - f.deleted < 30 * DAY)) continue;
    if (!f.purged) await mark(id, { purged: st.now() });      // 먼저 표시해서 복구 목록에서 뺀 다음 파일을 지운다
    await cloud.remove(`audio/${id}.mp3`); if (f.cover) await cloud.remove(`covers/${id}.jpg`);
    await mark(id, { gone: true });
  }
}

let t; const soon = () => { clearTimeout(t); t = setTimeout(sync, 1200); };
on('outbox', soon); on('auth', () => cloud.signedIn() && sync());
addEventListener('online', soon); net && net.addEventListener && net.addEventListener('change', soon);
document.addEventListener('visibilitychange', () => { if (!document.hidden) soon(); });
let tick = 0; setInterval(() => { if (navigator.onLine && (!document.hidden || ++tick % 5 === 0)) sync(); }, 60000);
