// 기록 보관: 기기에 먼저 저장하고(outbox), 인터넷이 되면 올린다.
// 같은 주소(github.io)를 쓰는 다른 앱과 섞이지 않도록 이름은 모두 jiomusic 으로 시작한다.
import { emit, rid } from './util.js';

let idb;
function open() {
  return idb || (idb = new Promise((ok, no) => {
    const r = indexedDB.open('jiomusic', 1);
    r.onupgradeneeded = () => {           // 버전을 올릴 때는 여기에 '추가'만 한다 (기존 칸을 지우지 않는다)
      for (const n of ['kv', 'audio', 'covers']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n);
    };
    r.onsuccess = () => ok(r.result); r.onerror = () => { idb = null; no(r.error); };
  }));
}
async function tx(store, mode, fn) {
  const d = await open();
  return new Promise((ok, no) => {
    const t = d.transaction(store, mode), q = fn(t.objectStore(store));
    t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error || new Error('저장 실패'));
  });
}
export const get = (s, k) => tx(s, 'readonly', o => o.get(k));
export const put = (s, k, v) => tx(s, 'readwrite', o => o.put(v, k));
export const del = (s, k) => tx(s, 'readwrite', o => o.delete(k));
export const keys = s => tx(s, 'readonly', o => o.getAllKeys());

const PARTS = ['songs', 'likes', 'plays', 'heard', 'settings', 'requests', 'last', 'mom'];
export const db = Object.fromEntries(PARTS.map(p => [p, {}]));
export const local = {};                  // 이 기기에만 두는 설정
export let outbox = {};                   // { 'likes/ID': {v:true,t:..} , ... }
export let frozen = false;                 // 다른 창이 열리면 이 창은 기록을 쓰지 않는다
export const freeze = () => { frozen = true; };
let clock = 0, dirty = new Set(), timer;

export const now = () => Date.now() + clock;
export const clockKnown = () => !!local.clockAt;
export function setClock(offset) { clock = offset; saveLocal({ clock: offset, clockAt: Date.now() }); }

export async function load() {
  for (const p of PARTS) db[p] = (await get('kv', 'db:' + p)) || {};
  outbox = (await get('kv', 'outbox')) || {};
  Object.assign(local, (await get('kv', 'local')) || {});
  clock = local.clock || 0;
  if (!local.device) await saveLocal({ device: rid('d') });
  overlay();
}
export function saveLocal(patch) { Object.assign(local, patch); if (frozen) return Promise.resolve(); return put('kv', 'local', { ...local }); }

function apply(path, body) {
  const seg = path.split('/'); let n = db;
  for (const s of seg) n = (n[s] && typeof n[s] === 'object') ? n[s] : (n[s] = {});
  for (const [k, v] of Object.entries(body)) {
    if (v && typeof v === 'object' && '.sv' in v) continue;
    if (v === null) delete n[k]; else n[k] = v;
  }
  dirty.add(seg[0]);
}
function overlay() { for (const [p, b] of Object.entries(outbox)) apply(p, b); }

function persist() {
  clearTimeout(timer);
  timer = setTimeout(flushDisk, 150);
}
export async function flushDisk() {
  if (frozen) return;
  const parts = [...dirty]; dirty = new Set();
  try { for (const p of parts) await put('kv', 'db:' + p, db[p]); } catch (e) { parts.forEach(p => dirty.add(p)); console.warn(e); }
}
let obChain = Promise.resolve();
const saveOutbox = () => (obChain = obChain.then(() => frozen || put('kv', 'outbox', { ...outbox })).catch(e => console.warn(e)));

// 기록 쓰기. 같은 칸의 변경은 하나로 합친다. 여러 번 보내도 결과가 같은 값만 쓴다(더하기 요청을 쓰지 않음).
export function write(path, body) {
  if (frozen) return Promise.resolve();
  outbox = { ...outbox, [path]: { ...(outbox[path] || {}), ...body } };
  apply(path, body); persist();
  const p = saveOutbox();
  emit('data', path.split('/')[0]); emit('outbox');
  return p;
}
export function done(path, sent) {          // 보낸 뒤 바뀐 게 없을 때만 대기열에서 뺀다
  const cur = outbox[path]; if (!cur) return;
  const left = {};
  for (const k in cur) if (JSON.stringify(cur[k]) !== JSON.stringify(sent[k])) left[k] = cur[k];
  outbox = { ...outbox };
  if (Object.keys(left).length) outbox[path] = { ...left, ...(cur.u ? { u: cur.u } : {}) }; else delete outbox[path];
  return saveOutbox();
}
// 서버에서 받은 내용 반영. merge=true 면 받은 항목만 바꾼다.
export function receive(part, data, merge) {
  const before = JSON.stringify(db[part]);
  db[part] = merge ? { ...db[part], ...(data || {}) } : (data || {});
  // 서버의 재생 횟수가 이미 같거나 크면 다시 보내지 않는다
  if (part === 'plays') for (const [p, b] of Object.entries(outbox)) {
    const [a, m, id] = p.split('/'); if (a !== 'plays') continue; const r = (db.plays[m] || {})[id] || {}, left = Object.fromEntries(Object.entries(b).filter(([d, n]) => !(r[d] >= n)));
    if (Object.keys(left).length !== Object.keys(b).length) { outbox = { ...outbox }; if (Object.keys(left).length) outbox[p] = left; else delete outbox[p]; saveOutbox(); }
  }
  // 다른 기기에서 더 나중에 바꾼 ❤·설정이 있으면 그쪽을 따른다
  for (const [p, b] of Object.entries(outbox)) {
    if (!/^(likes|settings)\//.test(p)) continue;
    const [a, id] = p.split('/'); if (a !== part) continue;
    const r = db[a][id]; if (r && r.t > b.t) { outbox = { ...outbox }; delete outbox[p]; saveOutbox(); }
  }
  overlay();
  if (JSON.stringify(db[part]) !== before) { dirty.add(part); persist(); emit('data', part); }
}

/* ---------- 자주 쓰는 읽기 ---------- */
export const songs = () => Object.entries(db.songs).filter(([, s]) => s && s.title && !s.deleted && !s.purged).map(([id, s]) => ({ id, ...s }));
export const song = id => db.songs[id] ? { id, ...db.songs[id] } : null;
export const alive = id => { const s = db.songs[id]; return !!s && !s.deleted && !s.purged; };
export const liked = id => !!(db.likes[id] && db.likes[id].v);
export const setting = (k, d) => db.settings[k] ? db.settings[k].v : d;
export const setSetting = (k, v) => write('settings/' + k, { v, t: now() });
export const setLike = (id, v) => write('likes/' + id, { v, t: now() });
export const isBadgeNew = s => !!s.isNew && now() < (s.newAt || s.added) + 14 * 864e5 && !((db.heard[s.id] || 0) > (s.newAt || s.added));
export const countIn = (m, id) => Object.values((db.plays[m] || {})[id] || {}).reduce((a, b) => a + (+b || 0), 0);
export const countAll = id => Object.keys(db.plays).reduce((a, m) => a + countIn(m, id), 0);
export function addPlay(m, id) {
  const mine = (((db.plays[m] || {})[id]) || {})[local.device] || 0;
  return write(`plays/${m}/${id}`, { [local.device]: mine + 1 });
}
export function top(m, n = 5, everything) {
  return Object.keys(db.plays[m] || {}).filter(id => everything ? db.songs[id] : alive(id)).map(id => ({ id, n: countIn(m, id) }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n || (a.id < b.id ? -1 : 1)).slice(0, n);
}
