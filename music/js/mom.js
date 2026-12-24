// 엄마 모드
import * as st from './store.js';
import * as cloud from './cloud.js';
import { sync, S, missing, downloads, wifi } from './sync.js';
import { V, sheet, closeSheet, setMom, render, soon } from './ui.js';
import { U, T, addFiles, shrinkCover, putCover } from './upload.js';
import { coverEl } from './covers.js';
import { REQ } from './theme.js';
import { isTimed, stripLrc, shiftLrc } from './tags.js';
import { rename } from './lrclib.js';
import { hear, findAll, whoIs, autoFill, toCheck, newCover, A } from './fill.js';
import { pushCard, mayOpen } from './push.js';
import { askSheet, listenBtns, fixedSongs, fixedList, askOn, askSwitch } from './ask.js';
import * as aid from './aid.js';
import { tapSheet } from './tapsync.js';
import { loadCover, coverChoices } from './coverfind.js';
import { allMyLists, saveMyList } from './player.js';
import * as pl from './player.js';
import { h, on, emit, toast, mb, monthKey, dateText, DAY, $, fmt } from './util.js';

const FREE = 5e9;                          // 미국 지역 창고 무료 5GB
let unlocked = false, wrong = 0, blockUntil = 0;

/* ---------- 비밀번호 ---------- */
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function hash(pin, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 150000 }, k, 256));
}
async function savePin(pin) { const salt = hex(crypto.getRandomValues(new Uint8Array(16))); await st.write('mom', { pin: { salt, hash: await hash(pin, salt) } }); }
function pinSheet(title, onDone, hint) {
  let v = ''; const dots = h('div', { class: 'dots' }), msg = h('div', { class: 'hint', style: 'text-align:center;min-height:1.5em' }, hint || '');
  const draw = () => dots.replaceChildren(...[0, 1, 2, 3].map(i => h('i', { class: i < v.length ? 'on' : '' })));
  const key = async k => {
    if (k === '⌫') v = v.slice(0, -1); else if (v.length < 4) v += k; draw();
    if (v.length === 4) { const p = v; v = ''; setTimeout(draw, 180); const m = await onDone(p); if (m) msg.textContent = m; }
  };
  draw(); sheet(title, dots, msg, h('div', { class: 'pad4' }, [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? h('span') : h('button', { 'aria-label': k === '⌫' ? '지우기' : String(k), onclick: () => key(String(k)) }, String(k)))));
}
function newPin(title, done) {
  let first = '';
  pinSheet(title, async p => {
    if (!first) { first = p; return '한 번 더 눌러 주세요'; }
    if (first !== p) { first = ''; return '두 번이 달라요. 처음부터 다시 눌러 주세요'; }
    await savePin(p); closeSheet(); done();
  }, '숫자 4자리를 정해 주세요');
}
export async function openMom() {
  if (!cloud.configured() || (!cloud.signedIn() && !st.local.synced)) return;
  if (navigator.vibrate) navigator.vibrate(30);
  if (unlocked) { cloud.checkStore(); return setMom('home'); }
  const pin = st.db.mom.pin;
  if (!pin) {                               // 처음 한 번: 서버에 정말 없는지 확인한 뒤에만 새로 만든다
    if (!(await sync()) ) return toast('인터넷을 연결하고 다시 해 주세요');
    if (!st.db.mom.pin) return newPin('숫자 정하기', enter);
  }
  pinSheet('숫자 4개를 눌러 주세요', async p => {
    if (Date.now() < blockUntil) return '잠시 뒤에 다시 눌러 주세요';
    const q = st.db.mom.pin;
    if (await hash(p, q.salt) === q.hash) { wrong = 0; closeSheet(); return void enter(); }
    if (++wrong >= 5) { wrong = 0; blockUntil = Date.now() + 60000; return '1분 뒤에 다시 눌러 주세요'; }
    return '숫자가 달라요';
  });
}
const enter = () => { unlocked = true; setMom('home'); autoFill({ skip: () => U.busy }); sync(); cloud.checkStore(); };   // 빠진 가사·표지는 뒤에서 저절로 다시 찾는다
on('fill', () => { if (V.mom === 'home') soon(); });
export function openRequests() { if (!mayOpen()) return; closeSheet(); setMom('requests'); sync(); }      // 알림을 눌렀을 때: 신청 목록만 바로 연다. 다른 엄마 화면은 비밀번호를 묻는다
export function momClosed() { unlocked = false; }
let hidAt = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) hidAt = Date.now(); else if (V.mom && !U.busy && Date.now() - hidAt > 10 * 60000) setMom(null); });

/* ---------- 화면 ---------- */
const go = p => () => { if (!unlocked && p !== 'requests') return openMom(); if (p === 'stats') sync(true); V.mom = p; render(); $('#view').scrollTop = 0; };
const head = (t, back = 'home') => h('div', { class: 'hd' }, h('button', { class: 'ic', 'aria-label': '뒤로', onclick: back ? go(back) : () => setMom(null) }, '←'), h('h2', {}, t));
const used = () => Object.values(st.db.songs).filter(s => !s.gone).reduce((a, s) => a + (s.size || 0) + (s.csize || 0), 0);
const trashed = () => Object.entries(st.db.songs).filter(([, s]) => s.deleted && !s.purged && st.now() - s.deleted < 30 * DAY).map(([id, s]) => ({ id, ...s })).sort((a, b) => b.deleted - a.deleted);
const edit = (id, body) => st.write('songs/' + id, { ...body, u: T });
let find = '';

export function momView() { return ({ home, add, check, fixed, songs: manage, trash, requests, stats, space, setup }[V.mom] || home)(); }

function stopWarn() {
  if (!cloud.stopAt) return null;
  return h('div', { class: 'stop', role: 'alert' },
    h('b', {}, '⚠ 노래 창고가 멈췄어요, 결제를 다시 연결해 주세요'),
    h('p', {}, '1,000원 예산에 닿아 결제가 자동으로 끊겼을 수 있어요. Google Cloud 콘솔 → 결제 → 내 프로젝트에서 jio-music 을 결제 계정에 다시 연결해 주세요.'),
    h('p', {}, '그동안 지오는 기기에 받아 둔 노래를 계속 들을 수 있어요. 새 노래 올리기와 받기는 멈춰요. 재생 기록과 ❤는 지오 기기에 보관했다가 다시 연결되면 저절로 올라가요.'),
    h('button', { class: 'pill', onclick: async () => { toast('확인하는 중…'); const s = await cloud.checkStore(); toast(s ? '아직 멈춰 있어요' : '노래 창고가 다시 일해요 ✓'); if (!s) sync(); render(); } }, '다시 확인하기'));
}
function status() {
  const stop = stopWarn(), rest = status0();
  return stop || rest ? [stop, rest] : null;
}
function status0() {
  const wait = Object.keys(st.outbox).length;
  if (!cloud.signedIn()) return h('div', { class: 'warn' }, '가족 계정 연결이 풀렸어요. 저장된 노래는 계속 들을 수 있어요. ', h('button', { class: 'pill', onclick: () => { V.relink = true; setMom(null); } }, '다시 연결하기'));
  if (S.error) return h('div', { class: 'warn' }, `기록을 아직 못 올렸어요 (${S.error}). 이 기기에 안전하게 있고, 연결되면 저절로 올라가요.`);
  return wait ? h('div', { class: 'hint' }, `올릴 기록 ${wait}개를 보내는 중이에요`) : null;
}
function spaceWarn() { return used() >= FREE * .8 ? h('div', { class: 'warn' }, `⚠ 저장 공간을 ${Math.round(used() / FREE * 100)}% 썼어요. 무료 범위(5GB)를 넘으면 요금이 나올 수 있어요.`) : null; }
function home() {
  const n = Object.values(st.db.requests).filter(r => r.st === 'new').length, m = (e, t, p, c) => h('button', { onclick: go(p) }, h('em', {}, e), t, c ? h('span', { class: 'n' }, String(c)) : null);
  const ck = askOn() ? st.songs().filter(toCheck).length : 0, fx = fixedSongs().length;
  return h('div', {}, head('엄마 모드', null), status(), spaceWarn(),
    ck ? h('button', { class: 'ckline', onclick: go('check') }, h('b', {}, `⚠ 확인할 곡 ${ck}곡`), h('span', {}, '보러 가기 ›')) : null,
    fx ? h('button', { class: 'ckline ok', onclick: go('fixed') }, h('b', {}, `🎧 소리로 확인해 바꾼 곡 ${fx}곡`), h('span', {}, '보러 가기 ›')) : null,
    A.on ? h('p', { class: 'hint', role: 'status' }, A.kind === 'check' ? `🎧 이름과 표지가 노래와 맞는지 들어 보는 중이에요 (${A.i}/${A.n})` : `🔎 빠진 가사·표지를 찾는 중이에요 (${A.i}/${A.n})`) : null,
    h('div', { class: 'menu' }, m('➕', '노래 추가', 'add'), m('🎵', '노래 관리', 'songs', st.songs().length), m(h('span', { class: 'reqi', html: REQ }), '노래 신청', 'requests', n), m('📊', '지오 기록', 'stats'), m('🗑️', '휴지통', 'trash', trashed().length), m('💾', '저장 용량', 'space'), m('⚙️', '설정', 'setup')),
    askSwitch(), h('button', { class: 'big w', onclick: () => setMom(null) }, '지오 화면으로 돌아가기'));
}

/* 노래 추가 */
// 파일 고르는 창이 열린 동안 화면이 다시 그려져도 고른 파일을 잃지 않게 하나만 만들어 계속 쓴다
const f = h('input', { type: 'file', multiple: true, accept: '.mp3,.m4a,audio/mpeg,audio/mp4,audio/x-m4a', hidden: true, onchange: () => { if (f.files.length) addFiles([...f.files]); f.value = ''; } });
function add() {
  return h('div', {}, head('노래 추가'), status(), spaceWarn(), f,
    h('label', { class: 'ck' }, h('input', { type: 'checkbox', checked: U.isNew, onchange: e => { U.isNew = e.target.checked; } }), "'새 노래'로 표시하기"),
    h('button', { class: 'big', disabled: !navigator.onLine || !cloud.signedIn(), onclick: () => f.click() }, '📁 노래 파일 고르기 (여러 개 가능)'),
    h('p', { class: 'hint' }, 'mp3, m4a 파일을 올릴 수 있어요. 다 올릴 때까지 이 화면을 켜 두세요.'),
    h('div', { class: 'list' }, U.jobs.map(j => h('div', { class: 'row' }, h('div', { class: 'rank' }, { ok: '✅', dup: '🔁', bad: '⚠️', run: '⏳', wait: '·' }[j.state]), h('div', { class: 'tx' }, h('b', {}, j.title), h('small', { style: 'white-space:normal' }, j.text)), j.state === 'ok' && st.song(j.id) ? h('button', { class: 'pill', onclick: () => songSheet(j.id) }, '고치기') : null))));
}
on('upload', () => { if (V.mom === 'add') soon(); });

const fixed = () => h('div', {}, head('소리로 확인해 바꾼 곡'), status(), fixedList());
/* 확인할 곡: 인터넷에서 저절로 찾아 넣은 것만 모아 본다. 누르지 않아도 이미 쓰이고 있다 */
const warns = s => [s.nameAsk && s.nameAsk.t && '⚠ 비슷한 노래가 있어요 · 들어 보고 골라 주세요', s.named && '⚠ 인터넷 이름으로 바꿨어요 · 확인해 주세요', s.coverNew && '⚠ 인터넷에서 찾은 표지예요 · 확인해 주세요', s.lyrNew && (s.lyrNew.rough ? '⚠ 대충 맞춘 가사예요 · 타이밍을 확인해 주세요' : s.lyrNew.d == null ? '⚠ 인터넷에서 찾은 가사예요 · 타이밍도 확인해 주세요' : '⚠ 인터넷에서 찾은 가사예요 · 확인해 주세요')].filter(Boolean).map(t => h('small', { class: 'named' }, t));
const okAll = s => edit(s.id, { ...(s.coverNew ? { coverNew: null, coverOk: true } : {}), ...(s.named || s.nameAsk ? { named: null, nameAsk: null, nameOk: true } : {}), ...(s.lyrNew ? { lyrNew: null } : {}) });
function check() {
  const l = st.songs().filter(toCheck).sort((a, b) => b.added - a.added);
  return h('div', {}, head('확인할 곡'), status(), l.length ? h('p', { class: 'hint' }, `${l.length}곡이에요. 이미 쓰이고 있으니 천천히 봐도 돼요. 노래를 누르면 고칠 수 있어요.`) : h('p', { class: 'empty' }, '다 확인했어요 👍'),
    h('div', { class: 'list' }, l.map(s => h('div', { class: 'row' }, h('button', { class: 'go', onclick: () => songSheet(s.id) }, coverEl(s, 'thumb'), h('div', { class: 'tx' }, h('b', {}, s.title), h('small', {}, s.artist || ' '), h('small', { class: 'named' }, '⚠ ' + [(s.named || (s.nameAsk && s.nameAsk.t)) && '이름', s.coverNew && '표지', s.lyrNew && (s.lyrNew.d == null ? '가사·타이밍' : '가사')].filter(Boolean).join(', ')))),
      s.nameAsk && s.nameAsk.t ? h('button', { class: 'pill', 'aria-label': `${s.title} 들어 보기`, onclick: () => askSheet(s.id) }, '🎧 들어 보기') : h('button', { class: 'pill', 'aria-label': `${s.title} 맞아요`, onclick: () => { okAll(s); toast('확인했어요'); } }, '👍 맞아요')))));
}

/* 노래 관리 */
function manage() {
  const box = h('div', { class: 'list' });
  const draw = () => { const k = find.trim().toLowerCase(); box.replaceChildren(...st.songs().filter(s => !k || (s.title + ' ' + s.artist).toLowerCase().includes(k)).sort((a, b) => b.added - a.added).map(s =>
    h('div', { class: 'row' }, h('button', { class: 'go', onclick: () => songSheet(s.id) }, coverEl(s, 'thumb'), h('div', { class: 'tx' }, h('b', {}, s.title), h('small', {}, [s.artist, s.lyr ? (s.lyr.type === 'timed' ? '가사(타이밍)' : '가사') : '가사 없음', mb(s.size || 0)].filter(Boolean).join(' · ')), s.note && h('small', { class: 'note' }, '💬 ' + s.note), warns(s))),
      h('button', { class: 'pill' + (s.isNew ? ' on' : ''), 'aria-label': `${s.title} 새 노래 표시 ${s.isNew ? '끄기' : '켜기'}`, onclick: () => setNew(s.id, !s.isNew) }, '🆕')))); };
  draw();
  const all = st.songs(), ly = all.filter(s => s.lyr && s.lyr.text).length, c = (t, n) => h('div', {}, h('b', {}, `${n}곡`), t);   // 전체 = 휴지통을 뺀 곡
  return h('div', {}, head('노래 관리'), status(), h('div', { class: 'counts' }, c('전체', all.length), c('가사 있음', ly), c('가사 없음', all.length - ly), c('휴지통', trashed().length)), h('input', { type: 'search', placeholder: '제목이나 가수 찾기', value: find, style: 'margin-bottom:10px', oninput: e => { find = e.target.value; draw(); } }), box, st.songs().length ? null : h('p', { class: 'empty' }, '아직 노래가 없어요'));
}
const setNew = (id, v) => { edit(id, v ? { isNew: true, newAt: st.now() } : { isNew: false }); toast(v ? '새 노래로 표시했어요' : '새 노래 표시를 껐어요'); };

const nextV = s => Math.max(s.cover || 0, s.coverV || 0) + 1;   // 표지 번호는 줄어들지 않게 (다른 기기가 옛 그림을 계속 보여 주지 않도록)
let sheetId = null;
const earOf = async id => { const buf = await st.get('audio', id).catch(() => null); if (!buf) return null;
  try { const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext, a = await new AC(2, 1, 22050).decodeAudioData(buf.slice(0)); return await hear(Array.from({ length: Math.min(2, a.numberOfChannels) }, (_, i) => a.getChannelData(i).slice()), a.sampleRate); } catch (e) { console.warn(e); return null; } };
function songSheet(id) {
  const s = st.song(id); if (!s) return; sheetId = id;
  const title = h('input', { type: 'text', value: s.title }), artist = h('input', { type: 'text', value: s.artist || '' }), note = h('input', { type: 'text', value: s.note || '', maxlength: '80', placeholder: '예: 요즘 친구들이 많이 듣는 노래야' });
  const isNew = h('input', { type: 'checkbox', checked: !!s.isNew });
  const keep = () => { const b = {}; if (title.value.trim() && title.value.trim() !== s.title) b.title = title.value.trim(); if (artist.value.trim() !== (s.artist || '')) b.artist = artist.value.trim(); if (b.title || b.artist != null) Object.assign(b, { nameOk: true, named: null, nameAsk: null, nameOld: null, auto: null }); if (note.value.trim() !== (s.note || '')) b.note = note.value.trim() || null; if (isNew.checked !== !!s.isNew) Object.assign(b, isNew.checked ? { isNew: true, newAt: st.now() } : { isNew: false }); if (Object.keys(b).length) edit(id, b); };   // 직접 고친 이름은 인터넷 이름으로 안 바꾼다
  const pic = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async () => {
    const f = pic.files[0]; if (!f) return; keep(); toast('표지를 바꾸는 중…');
    try { const d = await shrinkCover(f), v = nextV(st.song(id)); await putCover(id, d, v); await edit(id, { cover: v, csize: d.length, coverNew: null, coverOk: true }); toast('표지를 바꿨어요'); songSheet(id); } catch (e) { toast('표지를 바꾸지 못했어요. ' + e.message); }
  } });
  const setLyr = async (text, undo, next) => {
    const cur = st.song(id), t = undo ? text : stripLrc(text); if (!t) return toast('붙일 가사가 없어요. 가사를 먼저 복사해 주세요');
    keep(); await edit(id, { lyr: undo ? cur.lyrOld : { type: 'plain', text: t.slice(0, 20000), src: 'mom' }, lyrOld: cur.lyr || null, lyrNew: null, lyrNone: null }); toast(undo ? '이전 가사로 돌렸어요' : '가사를 붙였어요');
    if (next && !undo) return fitSheet(); songSheet(id);
  };
  const fitSheet = () => sheet('이제 노래에 맞출까요?', h('p', {}, '가사를 붙였어요. 노래가 나올 때 가사가 따라 넘어가게 맞춰요.'),
    h('button', { class: 'big', onclick: autoFit }, '🤏 노래에 대충 맞추기'), h('p', { class: 'hint' }, '노래 파일을 듣고 목소리 나오는 곳에 줄을 나눠 놓아요. 몇 초씩 어긋날 수 있어요.'),
    h('button', { class: 'big w', onclick: tap }, '👆 톡톡 타이밍 맞추기'), h('p', { class: 'hint' }, '노래를 들으면서 줄이 바뀔 때마다 톡 눌러요. 제일 정확해요.'),
    h('button', { class: 'pill', onclick: () => songSheet(id) }, '나중에 할게요'));
  const missSheet = (nt, na) => sheet('가사 사이트에 없어요', h('p', {}, h('b', {}, `"${nt}"${na ? ' · ' + na : ''}`), ' 가사가 가사 사이트(LRCLIB)에 없어요.'),
    h('p', { class: 'hint' }, '제목·가수가 맞는지 한 번 봐 주세요. 맞는데도 없으면 멜론 같은 곳에서 가사를 복사한 뒤 아래 순서대로 해 주세요.'),
    h('button', { class: 'big', onclick: () => paste(true) }, '① 📋 가사 붙이기'), h('button', { class: 'big w', disabled: true }, '② 🤏 노래에 대충 맞추기'),
    h('p', { class: 'hint' }, '①을 누르면 ②가 바로 나와요.'), h('button', { class: 'pill', onclick: () => songSheet(id) }, '뒤로'));
  const putCv = async f => {                 // 가사 찾기 때 표지가 없으면 같이 찾은 표지를 넣는다. 엄마가 표지 찾기를 누를 때는 후보를 보여 준다
    if (!f || st.song(id).cover) return;
    let d; try { d = await shrinkCover(await loadCover(f.url)); } catch { return; }
    const v = nextV(st.song(id)); await putCover(id, d, v); await edit(id, { cover: v, csize: d.length, coverNew: newCover(f), coverOk: null, coverBack: null, coverNone: null });
    toast(f.heard ? '표지도 찾았어요' : '표지도 찾았어요. 맞는지 확인해 주세요', 4000); if (document.body.classList.contains('sheet') && sheetId === id) songSheet(id);
  };
  const pickCv = async (term = '') => {      // 🖼️ 표지 찾기: 후보 3~5개 중에 엄마가 고른다
    keep(); if (!navigator.onLine) return toast('인터넷 연결 문제예요. 인터넷을 연결하고 다시 눌러 주세요', 4000);
    toast('표지 후보 찾는 중…', 9000); const cur = st.song(id); let list;
    try { list = await coverChoices({ title: cur.title, artist: cur.artist || '', dur: cur.dur }, term); } catch { return toast('표지 사이트에 연결하지 못했어요. 잠시 뒤 다시 눌러 주세요', 4000); }
    toast(list.length ? `후보 ${list.length}개를 찾았어요` : '후보를 찾지 못했어요', 1500);
    const box = h('input', { type: 'text', value: term, placeholder: '예: Zootopia 2, 아이브 Either Way' });
    const card = f => h('button', { class: 'cvpick', onclick: () => choose(f) }, h('img', { src: f.small, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' }),
      h('span', {}, h('b', {}, f.track), h('small', {}, [f.artist, f.album].filter(Boolean).join(' · ')),
        h('small', {}, [f.sec ? fmt(f.sec) : '', f.sec && cur.dur ? (Math.abs(f.sec - cur.dur) < 1 ? '길이 같음' : `내 파일과 ${Math.round(Math.abs(f.sec - cur.dur))}초 차이`) : '', f.copy ? '다른 사람이 부르거나 연주한 판' : ''].filter(Boolean).join(' · '))));
    sheet('표지 고르기', h('p', { class: 'hint' }, list.length ? `"${cur.title}"${cur.artist ? ' · ' + cur.artist : ''} 표지 후보예요. 맞는 표지를 눌러 주세요.` : '맞는 후보를 찾지 못했어요. 아래에 다른 이름(영어 이름·영화 이름 등)으로 찾아 보세요.'),
      h('div', { class: 'cvlist' }, ...list.map(card)),
      h('label', {}, '다른 이름으로 찾기', h('div', { class: 'row2' }, box, h('button', { class: 'pill', onclick: () => box.value.trim() ? pickCv(box.value.trim()) : toast('찾을 이름을 써 주세요') }, '🔍 찾기'))),
      h('div', { class: 'two' }, h('button', { class: 'big w', onclick: () => songSheet(id) }, '뒤로'), h('button', { class: 'big w', onclick: noCover }, '🐶 없어요')));
  };
  const choose = async f => {
    toast('표지를 넣는 중…', 9000); let d;
    try { d = await shrinkCover(await loadCover(f.url)); } catch { return toast('표지를 받지 못했어요. 잠시 뒤 다시 해 주세요'); }
    const v = nextV(st.song(id)); await putCover(id, d, v); await edit(id, { cover: v, csize: d.length, coverNew: null, coverOk: true, coverBack: null, coverNone: null }); emit('cover', id);
    const cur = st.song(id);
    if (!cur.artist && f.artist) return sheet('이름도 바꿀까요?', h('p', {}, '표지를 넣었어요. 이 곡은 가수가 비어 있어요.'), h('p', {}, '고른 곡의 이름: ', h('b', {}, `${f.track} · ${f.artist}`)),
      h('div', { class: 'two' }, h('button', { class: 'big w', onclick: () => { toast('이름은 그대로 뒀어요'); songSheet(id); } }, '이름은 그대로'),
        h('button', { class: 'big', onclick: async () => { await edit(id, { title: f.track, artist: f.artist, nameOk: true, named: null, nameAsk: null, nameOld: null }); toast('표지와 이름을 바꿨어요'); songSheet(id); } }, '이름도 바꾸기')));
    toast('표지를 넣었어요'); songSheet(id);
  };
  const dropCover = async extra => { const v = st.song(id).cover || 0; await cloud.remove(`covers/${id}.jpg`).catch(() => {}); await st.del('covers', id).catch(() => {});
    await edit(id, { cover: 0, csize: 0, coverV: Math.max(v, st.song(id).coverV || 0), coverNew: null, coverOk: true, ...extra }); emit('cover', id); };
  const noCover = async () => { if (st.song(id).cover) await dropCover({ coverNone: true, coverBack: null }); else await edit(id, { coverOk: true, coverNew: null, coverNone: true, coverBack: null }); toast('강아지 기본 표지로 둘게요'); songSheet(id); };
  const coverBack = async () => { await dropCover({ coverBack: true, coverNone: null }); toast('강아지 기본 표지로 돌렸어요. "다른 표지 찾기"로 다시 고를 수 있어요', 4000); songSheet(id); };
  const saveLyr = async (lyr, msg) => { const cur = st.song(id); await edit(id, { lyr, lyrOld: cur.lyr || null, lyrNew: null, lyrNone: null }); toast(msg); songSheet(id); };
  const find = async () => {
    keep(); toast('가사 찾는 중… 노랫소리와도 비교해 봐요', 20000);
    if (!navigator.onLine) return toast('인터넷 연결 문제예요. 인터넷을 연결하고 다시 "가사 찾기"를 눌러 주세요', 5000);
    const nt = title.value.trim() || s.title, na = artist.value.trim();
    const cv = !st.song(id).cover && !st.song(id).coverOk, ear = await earOf(id), who = ear ? await whoIs({ title: nt, artist: na, dur: s.dur, askNo: s.askNo }, ear).catch(() => null) : null, a = await findAll({ title: nt, artist: na, dur: s.dur }, ear, { lyrics: true, cover: cv, who }).catch(e => { console.warn(e); return { why: 'offline' }; }); if (ear) ear.close();
    if (a.cover) putCv(a.cover);
    const why = a.why, via = a.via, r = a.lyr ? { ...a.best, lyr: a.lyr, off: a.lyr.off || 0, fit: a.fit } : null;
    if (a.other) return sheet('다른 노래일 수 있어요', h('p', {}, `다른 가수(${a.other})의 같은 제목 노래 가사를 찾았어요. 다른 노래일 수 있어요.`), h('p', { class: 'hint' }, '쓰기를 누르면 가사만 넣고, 제목·가수는 그대로 둬요.'),
      h('div', { class: 'two' }, h('button', { class: 'big w', onclick: () => { toast('넣지 않았어요'); songSheet(id); } }, '안 쓰기'), h('button', { class: 'big', onclick: () => use(a.otherBest, null) }, '쓰기')));
    if (!r) {
      if (why === 'offline') return toast('인터넷 연결 문제예요. 인터넷을 연결하고 다시 "가사 찾기"를 눌러 주세요', 5000);
      if (why === 'busy') return toast('가사 사이트가 지금 바빠요. 조금 뒤에 다시 눌러 주세요', 5000);
      toast('가사 사이트에 없어요', 1500); return missSheet(nt, na);
    }
    if (via) return use(r, null, nt, na, via);                                       // 영어 이름으로 찾음: 이름은 그대로 둔다
    use(r, st.song(id).nameOk ? null : rename(r, nt, na), nt, na);                      // 엄마가 한 번 정한 이름은 다시 바꾸지 않는다
  };
  const use = async (r, n, nt, na, via) => {
    if (n) await edit(id, { title: n.title, artist: n.artist, named: { title: nt, artist: na }, nameAsk: null });   // 찾은 곳의 이름으로 채우고 확인 표시
    const f = { ...r.lyr, off: r.off > 3 ? r.off : null }, also = (n ? ' 제목·가수도 인터넷 이름으로 바꿨어요.' : '') + (via ? ` (영어 이름 "${via.title}"로 찾았어요)` : '') + (r.fit && r.fit.sure ? ' 타이밍도 노랫소리에 맞췄어요.' : '') + (f.off ? ` 길이가 ${f.off}초 달라서 조금 어긋나면 ⏪⏩로 맞춰 주세요` : '');
    if (f.type === 'timed') return saveLyr(f, '인터넷에서 가사를 찾았어요.' + also);
    const tx = await fit(f.text); saveLyr(tx ? { type: 'timed', text: tx, src: 'auto' } : f, (tx ? '가사를 찾아 대충 맞췄어요.' : '가사를 찾았어요 (타이밍 없음).') + also);
  };
  const fit = async text => {                 // 이 기기에 받아 둔 노래 파일로 목소리 구간을 찾는다 (뒤에서 계산)
    const ear = await earOf(id); if (!ear) { toast('이 기기에 노래 파일이 있어야 맞출 수 있어요'); return ''; }
    try { return await ear.place(stripLrc(text)); } catch (e) { console.warn(e); toast('노래 파일을 열지 못했어요'); return ''; } finally { ear.close(); }
  };
  const autoFit = async () => { keep(); toast('가사를 노래에 맞추는 중…', 9000); const tx = await fit(st.song(id).lyr.text); if (tx) saveLyr({ type: 'timed', text: tx, src: 'auto' }, '대충 맞췄어요. 톡톡 맞추기로 고칠 수 있어요'); };
  const shift = async dt => { const l = st.song(id).lyr; await edit(id, { lyr: { ...l, text: shiftLrc(l.text, dt) }, lyrNew: null }); toast(dt < 0 ? '가사를 0.5초 당겼어요' : '가사를 0.5초 미뤘어요', 1500); songSheet(id); };
  const tap = () => { keep(); tapSheet(id, st.song(id).lyr.text, tx => saveLyr({ type: 'timed', text: tx, src: 'tap' }, '타이밍을 저장했어요')); };
  const paste = async next => { let t = null; try { t = await navigator.clipboard.readText(); } catch {} if (t != null && t.trim()) return setLyr(t, false, next === true); keep(); typeLyr(id, (x, u) => setLyr(x, u, next === true)); };
  const l = s.lyr;
  sheet('노래 고치기', pic, h('div', { style: 'display:flex;gap:14px;align-items:center;margin-bottom:12px' }, h('div', { style: 'width:96px' }, coverEl(s)), h('div', { style: 'display:flex;flex-direction:column;gap:8px' }, h('button', { class: 'pill', onclick: () => pic.click() }, '표지 바꾸기'), h('button', { class: 'pill', onclick: () => pickCv() }, s.coverBack ? '🔍 다른 표지 찾기' : '🖼️ 표지 찾기'))),
    s.coverNew ? h('div', { class: 'warn' }, h('b', {}, '⚠ 인터넷에서 찾은 표지예요 · 맞는지 확인해 주세요'), h('div', {}, [s.coverNew.artist, s.coverNew.album].filter(Boolean).join(' · ')), s.coverNew.pv ? listenBtns(s, s.coverNew.pv, null) : null,
      h('div', { class: 'two', style: 'margin:8px 0 0' }, h('button', { class: 'pill', 'aria-label': '표지 맞아요', onclick: async () => { await edit(id, { coverNew: null, coverOk: true }); toast('확인했어요'); songSheet(id); } }, '👍 맞아요'),
        h('button', { class: 'pill', onclick: coverBack }, '↩ 되돌리기'))) : null,
    s.named ? h('div', { class: 'warn' }, h('b', {}, '⚠ 가사를 찾은 곳의 이름으로 바꿨어요'), h('div', {}, `원래: ${s.named.title}${s.named.artist ? ' · ' + s.named.artist : ''}`),
      h('div', { class: 'two', style: 'margin:8px 0 0' }, h('button', { class: 'pill', 'aria-label': '이름 맞아요', onclick: async () => { await edit(id, { named: null, nameOk: true }); toast('확인했어요'); songSheet(id); } }, '👍 맞아요'),
        h('button', { class: 'pill', onclick: async () => { await edit(id, { title: s.named.title, artist: s.named.artist, named: null, nameOk: true }); toast('원래 이름으로 돌렸어요'); songSheet(id); } }, '↩ 되돌리기'))) : null,
    s.nameAsk && s.nameAsk.t ? h('div', { class: 'warn' }, h('b', {}, '⚠ 비슷한 노래를 찾았어요'), h('div', {}, `${s.nameAsk.t}${s.nameAsk.a ? ' · ' + s.nameAsk.a : ''}`), h('button', { class: 'pill', style: 'margin-top:8px', onclick: () => { keep(); askSheet(id, () => songSheet(id)); } }, '🎧 들어 보고 고르기')) : null,
    s.nameAsk && !s.nameAsk.t && !s.nameOk ? h('div', { class: 'lyrsrc' }, '노래 소리로는 이름을 알아내지 못했어요. 틀렸으면 아래에서 고쳐 주세요.') : null,
    s.nameOld ? h('div', { class: 'lyrsrc' }, `🎧 노래 소리로 알아낸 이름이에요 · 원래: ${s.nameOld.title}${s.nameOld.artist ? ' · ' + s.nameOld.artist : ''} `, h('button', { class: 'pill', onclick: async () => { await edit(id, { title: s.nameOld.title, artist: s.nameOld.artist || '', nameOld: null, nameOk: true }); toast('원래 이름으로 돌렸어요'); songSheet(id); } }, '↩ 원래 이름으로')) : null,
    s.lyrNew ? h('div', { class: 'warn' }, h('b', {}, s.lyrNew.rough ? '⚠ 저절로 대충 맞춘 가사예요 · 확인해 주세요' : '⚠ 인터넷에서 찾은 가사예요 · 맞는지 확인해 주세요'), h('div', {}, [s.lyrNew.t, s.lyrNew.by].filter(Boolean).join(' · ')),
      h('div', {}, s.lyrNew.rough ? '몇 초씩 어긋날 수 있어요. 👆 톡톡 타이밍 맞추기로 고칠 수 있어요.' : s.lyrNew.d != null ? '타이밍은 노랫소리에 맞춰 봤어요.' : '타이밍이 맞는지는 확실하지 않아요. 들어 보고 어긋나면 아래 ⏪⏩로 맞춰 주세요.'),
      h('div', { class: 'two', style: 'margin:8px 0 0' }, h('button', { class: 'pill', 'aria-label': '가사 맞아요', onclick: async () => { await edit(id, { lyrNew: null }); toast('확인했어요'); songSheet(id); } }, '👍 맞아요'),
        h('button', { class: 'pill', onclick: async () => { const c = st.song(id); await edit(id, { lyr: null, lyrOld: c.lyr || null, lyrNew: null, lyrNone: true }); toast('가사를 뺐어요. 저절로 다시 찾지 않아요'); songSheet(id); } }, '✕ 가사 빼기'))) : null,
    h('label', {}, '제목', title), h('label', {}, '가수', artist), h('label', {}, '한 줄 소개', note), h('label', { class: 'ck' }, isNew, '🆕 새 노래로 표시하기'),
    h('div', { class: 'card' }, h('h3', {}, '가사'), l ? h('div', { class: 'lyrsrc' + (l.src === 'auto' ? ' warn' : '') }, lyrLabel(l)) : null,
      h('div', { class: 'hint', style: 'white-space:pre-wrap;max-height:110px;overflow:auto' }, l ? stripLrc(l.text) : s.lyrNone ? '가사 없이 두기로 했어요' : '아직 없어요'),
      h('div', { class: 'two', style: 'margin:0' }, h('button', { class: 'pill', onclick: find }, '🔎 가사 찾기'), h('button', { class: 'pill', onclick: () => paste() }, '📋 가사 붙이기'), h('button', { class: 'pill', onclick: () => { keep(); typeLyr(id, setLyr); } }, '✏️ 직접 고치기'),
        l ? h('button', { class: 'pill', onclick: tap }, '👆 톡톡 타이밍 맞추기') : null, l && l.type === 'timed' ? h('button', { class: 'pill', onclick: () => shift(-.5) }, '⏪ 0.5초 당기기') : null, l && l.type === 'timed' ? h('button', { class: 'pill', onclick: () => shift(.5) }, '⏩ 0.5초 미루기') : null, l && l.type === 'plain' ? h('button', { class: 'pill', onclick: autoFit }, '🤏 노래에 대충 맞추기') : null,
        !l && !s.lyrNone ? h('button', { class: 'pill', onclick: async () => { keep(); await edit(id, { lyrNone: true }); toast('가사 없이 둘게요. 저절로 찾지 않아요'); songSheet(id); } }, '🚫 가사 없이 두기') : null,
        !l && s.lyrNone ? h('button', { class: 'pill', onclick: async () => { keep(); await edit(id, { lyrNone: null, auto: null }); toast('다시 저절로 찾을게요'); songSheet(id); } }, '🔁 저절로 찾기 켜기') : null,
        s.lyrOld ? h('button', { class: 'pill', onclick: () => setLyr(s.lyrOld.text, true) }, '↩ 이전 가사로') : null)),
    h('button', { class: 'big', style: 'margin-bottom:10px', onclick: () => { keep(); closeSheet(); toast('저장했어요'); } }, '저장'),
    h('button', { class: 'big w', onclick: () => delSheet(id) }, '🗑️ 휴지통으로 보내기'));
}
const SRC = { lrclib: '🌐 인터넷(LRCLIB)에서 찾은 가사', auto: '🤏 대충 맞춘 가사 · 몇 초씩 어긋날 수 있어요', tap: '👆 엄마가 톡톡 맞춘 가사', file: '📄 노래 파일 속 가사', mom: '✏️ 엄마가 넣은 가사' };
const lyrLabel = l => (SRC[l.src] || '가사') + ' · ' + (l.type === 'timed' ? '노래에 맞춰 바뀌어요' : '타이밍 없음(전체 보기)');
function typeLyr(id, setLyr) {
  const s = st.song(id), t = h('textarea', { rows: '10', placeholder: '여기를 길게 눌러 가사를 붙여 넣어 주세요' }); t.value = s.lyr ? stripLrc(s.lyr.text) : '';
  sheet('가사', s.lyr && isTimed(s.lyr.text) ? h('div', { class: 'warn' }, '지금은 노래에 맞춰 바뀌는 가사예요. 새로 저장하면 전체 보기 가사로 바뀌어요. (되돌릴 수 있어요)') : null, t, h('button', { class: 'big', style: 'margin-top:10px', onclick: () => setLyr(t.value) }, '가사 저장'));
}
function delSheet(id) {
  const s = st.song(id);
  sheet('휴지통으로 보낼까요?', h('p', {}, `「${s.title}」`), h('p', { class: 'hint' }, '30일 동안 되살릴 수 있어요. ❤와 재생 기록도 그대로 남아요.'),
    h('div', { class: 'two' }, h('button', { class: 'big w', onclick: () => songSheet(id) }, '아니요'), h('button', { class: 'big', onclick: () => { edit(id, { deleted: st.now() }); closeSheet(); toast('휴지통으로 보냈어요'); } }, '네, 보낼게요')));
}
async function revive(id) {
  try { const f = await cloud.rtdb('songs/' + id); if (f && f.purged) { toast('30일이 지나 파일이 지워졌어요. 파일을 다시 올려 주세요'); return sync(); } } catch { return toast('인터넷을 연결하고 다시 해 주세요'); }
  edit(id, { deleted: null }); toast('되살렸어요. ❤와 기록도 그대로예요');
}
function trash() {
  const t = trashed(), gone = allMyLists().filter(l => l.deleted && st.now() - l.deleted < 30 * DAY);
  const lists = gone.length ? h('div', { class: 'card', style: 'margin-top:14px' }, h('h3', {}, '지운 내 목록'), h('p', { class: 'hint' }, '지운 지 30일 안에는 되살릴 수 있어요. 노래는 그대로예요.'),
    h('div', { class: 'list' }, gone.map(l => h('div', { class: 'row' }, h('div', { class: 'tx' }, h('b', {}, '📁 ' + l.name), h('small', {}, `${(l.ids || []).length}곡 · ${Math.max(0, Math.ceil(30 - (st.now() - l.deleted) / DAY))}일 남음`)),
      h('button', { class: 'pill', onclick: () => { saveMyList(l.id, { ...l, id: undefined, deleted: null }); toast(`📁 ${l.name} 목록을 되살렸어요`); render(); } }, '되살리기'))))) : null;
  return h('div', {}, head('휴지통'), status(), h('p', { class: 'hint' }, '지운 지 30일이 지나면 노래 파일은 완전히 지워지고, 재생 기록은 남아요.'),
    h('div', { class: 'list' }, t.map(s => h('div', { class: 'row' }, coverEl(s, 'thumb'), h('div', { class: 'tx' }, h('b', {}, s.title), h('small', {}, `${Math.max(0, Math.ceil(30 - (st.now() - s.deleted) / DAY))}일 남음`)), h('button', { class: 'pill', onclick: () => revive(s.id) }, '되살리기')))), t.length || gone.length ? null : h('p', { class: 'empty' }, '비어 있어요'), lists);
}

/* 신청 · 기록 */
function requests() {
  const r = Object.entries(st.db.requests).sort((a, b) => ((a[1].st === 'done') - (b[1].st === 'done')) || b[1].at - a[1].at), set = (id, v) => () => st.write('requests/' + id, { st: v, stAt: st.now() });
  return h('div', {}, head('노래 신청'), status(), h('div', { class: 'list' }, r.map(([id, x]) => h('div', { class: 'row', style: 'flex-wrap:wrap' }, h('div', { class: 'tx', style: 'min-width:140px' }, h('b', {}, x.title), h('small', {}, [x.artist, dateText(x.at), { new: '새 신청', seen: '확인했어요', done: '넣었어요' }[x.st]].filter(Boolean).join(' · '))),
    x.st === 'new' && h('button', { class: 'pill', onclick: set(id, 'seen') }, '확인했어요'), x.st !== 'done' ? h('button', { class: 'pill', onclick: set(id, 'done') }, '넣었어요') : h('button', { class: 'pill', onclick: set(id, 'seen') }, '되돌리기')))), r.length ? null : h('p', { class: 'empty' }, '아직 신청한 노래가 없어요'));
}
function stats() {
  const m = monthKey(), name = id => { const s = st.song(id); return s ? s.title + (s.deleted ? ' (지운 곡)' : '') : '알 수 없는 곡'; };
  const row = (id, n, i) => h('div', { style: 'display:flex;gap:8px;padding:3px 0' }, i != null ? h('span', { style: 'width:22px' }, String(i + 1)) : null, h('span', { style: 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis' }, name(id)), n ? h('span', {}, n + '번') : null);
  const all = Object.keys(st.db.songs).map(id => [id, st.countAll(id)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 20);
  const likes = Object.keys(st.db.likes).filter(id => st.liked(id) && st.db.songs[id]).sort((a, b) => st.db.likes[b].t - st.db.likes[a].t);
  const months = Object.keys(st.db.plays).filter(k => st.top(k, 1, true).length).sort().reverse(), none = h('div', { class: 'hint' }, '아직 없어요');
  return h('div', {}, head('지오 기록'), status(),
    months.concat(months.includes(m) ? [] : []).slice(0, 13).map(k => h('div', { class: 'card' }, h('h3', {}, k === m ? '🏆 이달의 TOP 5' : `${k.replace('-', '년 ')}월 TOP 5`), st.top(k, 5, true).map((x, i) => row(x.id, x.n, i)))),
    h('div', { class: 'card' }, h('h3', {}, '🎧 많이 들은 곡 (전체 기간)'), all.length ? all.map(([id, n], i) => row(id, n, i)) : none),
    h('div', { class: 'card' }, h('h3', {}, `❤ 누른 곡 ${likes.length}개`), likes.length ? likes.map(id => row(id)) : none));
}

/* 저장 용량 · 설정 */
function space() {
  const u = used(), p = u / FREE * 100;
  return h('div', {}, head('저장 용량'), status(), h('div', { class: 'card' }, h('h3', {}, `${mb(u)} / 5GB 사용 (${p < 1 && u ? '1% 미만' : Math.round(p) + '%'})`), h('div', { class: 'gauge' }, h('i', { style: `width:${Math.min(100, p)}%` })), h('p', { class: 'hint' }, '앱으로 올린 노래와 표지의 크기를 더한 값이에요. 휴지통에 있는 곡도 들어 있어요. 정확한 요금은 Firebase 화면의 사용량에서 확인해 주세요.')), spaceWarn());
}
// 지금 이 기기가 쓰는 앱 버전 (서비스 워커에게 묻는다)
const swVersion = () => new Promise(ok => { const c = navigator.serviceWorker && navigator.serviceWorker.controller; if (!c) return ok('알 수 없음'); const ch = new MessageChannel(); ch.port1.onmessage = e => ok(e.data); c.postMessage('version', [ch.port2]); setTimeout(() => ok('알 수 없음'), 2000); });
function verCard() {
  const v = h('b', {}, '확인 중…'); swVersion().then(x => { v.textContent = x; });
  const go = async () => {
    if (!navigator.serviceWorker) return toast('이 기기는 새 버전 확인을 할 수 없어요');
    if (pl.playing()) return toast('노래를 멈추고 다시 눌러 주세요');
    toast('새 버전 확인 중…', 6000); const r = await navigator.serviceWorker.getRegistration().catch(() => null); if (!r) return toast('다시 열고 눌러 주세요');
    await r.update().catch(() => {});
    const use = w => { toast('새 버전으로 바꾸는 중…'); w.postMessage('update'); };
    if (r.waiting) return use(r.waiting);
    const w = r.installing; if (!w) return toast('이미 최신 버전이에요 (' + v.textContent + ')');
    toast('새 버전을 받는 중이에요. 다 받으면 저절로 바뀌어요', 6000); w.addEventListener('statechange', () => { if (w.state === 'installed' && r.waiting) use(r.waiting); });
  };
  return h('div', { class: 'card' }, h('h3', {}, '앱 버전'), h('p', {}, '이 기기: ', v), h('button', { class: 'pill', onclick: go }, '🔄 새 버전 확인'),
    h('p', { class: 'hint' }, '새 버전은 앱을 다시 열 때 저절로 받아요. 노래를 듣는 중이면 멈춘 뒤에 바뀌어요.'));
}
function fxCard() {                           // 재생 화면 효과 켜기·끄기 (모든 기기에 같이 적용)
  const on = st.setting('fx', true) !== false, set = v => async () => { await st.setSetting('fx', v); toast(v ? '화면 효과를 켰어요' : '화면 효과를 껐어요'); render(); };
  return h('div', { class: 'card' }, h('h3', {}, '화면 효과'), h('div', { class: 'two' }, h('button', { class: 'pill' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: set(true) }, '켜기'), h('button', { class: 'pill' + (on ? '' : ' on'), 'aria-pressed': String(!on), onclick: set(false) }, '끄기')),
    h('p', { class: 'hint' }, '지금 재생 화면의 표지 색 배경, 강아지 까딱, 소리 물결 막대예요. 끄면 모든 기기에서 꺼져요. 화면이 꺼지거나 멈췄을 때는 저절로 쉬어요.'));
}
// 노래 인식(AcoustID) 개인 열쇠: 엄마가 직접 붙여 넣는다. 가족만 보는 서버에만 두고, 화면에는 끝 네 글자만 보여 준다
const aidBox = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': '개인 열쇠', placeholder: '개인 열쇠를 여기에 붙여 넣기' });
function aidCard() {
  const k = aid.keys(), i = aidBox;
  return h('div', { class: 'card' }, h('h3', {}, '노래 인식 (AcoustID)'), h('p', { class: 'hint' }, !k.app ? '아직 쉬고 있어요. 앱 열쇠를 넣으면 켜져요. 그동안은 iTunes 에서 찾아 소리를 비교해요.' : k.user ? '켜져 있어요 ✓' : '켜져 있어요. 2027년부터는 개인 열쇠도 있어야 해요.'),
    k.user ? h('p', { class: 'hint' }, `개인 열쇠: ••••${k.user.slice(-4)}`) : null, i,
    h('div', { class: 'two', style: 'margin:8px 0 0' }, h('button', { class: 'pill', onclick: async () => { const v = i.value.trim(); if (!/^[\w-]{6,64}$/.test(v)) return toast('열쇠를 다시 확인해 주세요'); await st.setSetting('aid', v); i.value = ''; toast('개인 열쇠를 저장했어요'); render(); } }, '열쇠 저장'),
      k.user ? h('button', { class: 'pill', onclick: async () => { await st.setSetting('aid', ''); toast('개인 열쇠를 지웠어요'); render(); } }, '열쇠 지우기') : null));
}
function setup() {
  const n = missing().length, w = wifi(), any = st.local.dl === 'any', pick = v => async () => { await st.saveLocal({ dl: v }); render(); downloads(); };
  return h('div', {}, head('설정'), status(),
    h('div', { class: 'card' }, h('h3', {}, '이 기기에 노래 받기'), h('div', { class: 'two' }, h('button', { class: 'pill' + (any ? '' : ' on'), onclick: pick('wifi') }, '와이파이에서만'), h('button', { class: 'pill' + (any ? ' on' : ''), onclick: pick('any') }, '언제나 받기')),
      h('p', { class: 'hint' }, w === null ? '이 기기는 와이파이인지 알 수 없어요. 와이파이에 연결한 뒤 아래 버튼을 눌러 주세요.' : w ? '지금 와이파이에 연결돼 있어요.' : '지금은 와이파이가 아니에요. 아래 버튼을 누르면 휴대폰 데이터를 써요.'),
      h('button', { class: 'big', disabled: !n || S.busy || !cloud.signedIn(), onclick: async () => { const p = downloads(true); soon(); const ok = await p; toast(ok === false ? '몇 곡을 받지 못했어요. 인터넷을 확인해 주세요' : '다 받았어요 ✓'); } }, S.busy ? `${S.left}곡 받는 중` : n ? `지금 받기 (${n}곡)` : '전체 곡 저장 완료 ✓')),
    pushCard(), fxCard(), aidCard(), verCard(),
    h('div', { class: 'card' }, h('h3', {}, '엄마 모드 비밀번호'), h('button', { class: 'pill', onclick: () => newPin('새 비밀번호', () => { toast('비밀번호를 바꿨어요'); render(); }) }, '비밀번호 바꾸기')));
}
on('sync', () => { if (V.mom === 'setup' || V.mom === 'home') soon(); });
on('outbox', () => { if (V.mom) soon(); });
on('stop', () => { if (V.mom) soon(); });
