// 애매한 곡: 내 노래와 찾은 노래를 같은 부분부터 번갈아 들어 보고 고르기 · 소리로 확인해 바꾼 곡 알림
import * as st from './store.js';
import { sheet, closeSheet, render, soon } from './ui.js';
import { coverEl } from './covers.js';
import { shrinkCover, putCover, T } from './upload.js';
import { soundOf, eq } from './fill.js';
import { undo } from './recheck.js';
import { loadCover, big } from './coverfind.js';
import * as pl from './player.js';
import { h, toast, emit } from './util.js';

const edit = (id, body) => st.write('songs/' + id, { ...body, u: T });
const full = s => s.title + (s.artist ? ' · ' + s.artist : '');

/* ---------- 들어 보기 ---------- */
const au = new Audio(); let now = null, url = '', turn = 0;       // 한 번에 하나만 들린다
function hush() { turn++; au.pause(); if (now) { now.textContent = now._t; now.setAttribute('aria-pressed', 'false'); now = null; } if (url) { URL.revokeObjectURL(url); url = ''; } }
au.addEventListener('timeupdate', () => { if (now && !now.isConnected) hush(); });      // 화면을 닫으면 소리도 멈춘다
au.addEventListener('ended', hush);
function playBtn(text, src, at) {
  const b = h('button', { class: 'pill cmp', 'aria-pressed': 'false', onclick: async () => {
    if (now === b) return hush(); hush(); pl.pause(); const my = turn; now = b; b.textContent = '⏸ 멈추기'; b.setAttribute('aria-pressed', 'true');
    try { const s = await src(); if (my !== turn) return; if (!s) throw new Error('소리 없음'); let u = s; if (s instanceof Blob) u = url = URL.createObjectURL(s);
      au.src = u; if (at) au.addEventListener('loadedmetadata', () => { if (my === turn) au.currentTime = Math.min(at, Math.max(0, au.duration - 5)); }, { once: true }); await au.play(); if (!b.isConnected) hush(); }
    catch (e) { if (my !== turn) return; hush(); toast(navigator.onLine ? '소리를 틀지 못했어요. 다시 눌러 주세요' : '인터넷을 연결하고 다시 눌러 주세요'); }
  } }, text); b._t = text; return b;
}
// 두 노래 듣기 버튼. at: 미리듣기가 시작되는 곳이 내 노래의 몇 초인지
export const listenBtns = (s, pv, at) => h('div', { class: 'two', style: 'margin:8px 0' }, playBtn('▶ 내 노래 듣기', async () => { const b = await soundOf(s.id); return b && new Blob([b], { type: 'audio/mpeg' }); }, at != null ? at : (s.dur || 0) * .3), pv ? playBtn('▶ 찾은 노래 듣기', async () => pv, 0) : null);

/* ---------- 영어·일본어 이름의 뜻: 크롬에 들어 있는 번역기가 있을 때만 (이름이 밖으로 나가지 않는다) ---------- */
const known = new Map(); const tongue = t => /[가-힣]/.test(t) ? '' : /[\u3040-\u30ff\u4e00-\u9fff]/.test(t) ? 'ja' : /[a-z]/i.test(t) ? 'en' : '';
export function meaning(t) {
  const l = tongue(t || ''), box = h('small', { class: 'mean' }); if (!l || !('Translator' in self)) return box;
  const put = x => { if (x && !eq(x, t)) { known.set(t, x); box.textContent = '뜻: ' + x; } else box.textContent = ''; }; if (known.has(t)) { put(known.get(t)); return box; }
  const o = { sourceLanguage: l, targetLanguage: 'ko' }, go = async () => { const tr = await self.Translator.create(o); try { put((await tr.translate(t)).trim()); } finally { tr.destroy && tr.destroy(); } };
  Promise.resolve().then(() => self.Translator.availability(o)).then(a => { if (a === 'available') return go(); if (a === 'downloadable' || a === 'downloading') box.replaceChildren(h('button', { class: 'pill', onclick: e => { e.currentTarget.textContent = '뜻 준비 중…'; go().catch(() => { box.textContent = '이 기기에서는 뜻을 볼 수 없어요'; }); } }, '뜻 보기')); }).catch(() => {});
  return box;
}

/* ---------- 이 노래가 맞나요? ---------- */
export function askSheet(id, back = closeSheet) {
  const s = st.song(id), a = s && s.nameAsk; if (!a || !a.t) return back();
  const img = a.art ? h('img', { src: a.art, alt: '', referrerpolicy: 'no-referrer' }) : h('span', { class: 'noart' }, '🎵');
  const same = async () => {
    hush(); let c = {}; const cur = st.song(id);
    if (a.art && !cur.cover && !cur.coverNone) try { toast('표지를 넣는 중…', 6000); const pic = await shrinkCover(await loadCover(big(a.art))), v = Math.max(cur.cover || 0, cur.coverV || 0) + 1; await putCover(id, pic, v); c = { cover: v, csize: pic.length, coverNew: null, coverOk: true }; } catch { toast('표지는 받지 못했어요. 이름만 정할게요'); }
    const end = async (n, msg) => { await edit(id, { ...c, ...n, nameAsk: null, nameOld: null, nameOk: true, auto: null }); emit('cover', id); toast(msg); back(); };
    const asked = tongue(a.t) && /[가-힣]/.test(cur.title);              // 지금은 한국어 이름인데 찾은 이름은 외국말
    if (cur.nameOk || (eq(cur.title, a.t) && cur.artist)) return end({}, '확인했어요');
    if (!asked) return end({ title: a.t, artist: a.a || cur.artist || '' }, '이름을 바꿨어요');
    sheet('이름은 어떻게 할까요?', h('p', {}, '같은 노래로 확인했어요. 보여 줄 이름만 골라 주세요.'),
      h('button', { class: 'big', style: 'margin-bottom:10px', onclick: () => end({ artist: cur.artist || a.a || '' }, '지금 이름을 그대로 써요') }, `지금 이름 그대로 (${cur.title})`),
      h('button', { class: 'big w', onclick: () => end({ title: a.t, artist: a.a || cur.artist || '' }, '이름을 바꿨어요') }, `찾은 이름으로 (${a.t})`), meaning(a.t));
  };
  const other = async () => { hush(); await edit(id, { nameAsk: null, nameOk: true, ...(a.id ? { askNo: { ...(s.askNo || {}), ['i' + a.id]: true } } : {}) }); toast('지금 이름을 그대로 둘게요. 다시 묻지 않아요'); back(); };
  sheet(a.pv ? '이 노래가 맞나요?' : '이름이 이게 맞나요?',
    h('div', { class: 'card ask' }, h('div', { class: 'askrow' }, h('div', { class: 'askpic' }, coverEl(s)), h('div', {}, h('small', {}, '내 노래'), h('b', {}, s.title), h('small', {}, s.artist || '가수 모름')))),
    h('div', { class: 'card ask' }, h('div', { class: 'askrow' }, h('div', { class: 'askpic' }, img), h('div', {}, h('small', {}, '찾은 노래'), h('b', {}, a.t), meaning(a.t), h('small', {}, [a.a, a.al].filter(Boolean).join(' · '))))),
    listenBtns(s, a.pv, a.at), h('p', { class: 'hint' }, a.pv ? '두 노래를 같은 부분부터 들려줘요.' : '이 노래는 미리듣기가 없어서 내 노래만 들을 수 있어요.'),
    h('button', { class: 'big', style: 'margin-bottom:10px', onclick: same }, a.pv ? '👍 같은 노래예요' : '👍 찾은 이름이 맞아요'), h('button', { class: 'big w', onclick: other }, a.pv ? '✋ 다른 노래예요' : '✋ 지금 이름이 맞아요'));
}

/* ---------- 소리로 확인해 바꾼 곡 ---------- */
export const fixedSongs = () => st.songs().filter(s => s.fixed).sort((a, b) => b.fixed.at - a.fixed.at);
export const fixedList = () => { const l = fixedSongs(); return [h('p', { class: l.length ? 'hint' : 'empty' }, l.length ? '예전 이름이나 표지가 다른 노래의 것이어서 바꿨어요. 원래대로 돌리면 이 곡은 다시 바꾸지 않아요.' : '바꾼 곡이 없어요'),
  ...l.map(s => h('div', { class: 'card ask' }, h('div', { class: 'askrow' }, h('div', { class: 'askpic' }, coverEl(s)), h('div', {}, h('b', {}, full(s)),
    s.fixed.name ? h('small', {}, `이름: ${full(s.fixed.name)} → ${full(s)}`) : null, s.fixed.cover ? h('small', {}, `표지: ${s.fixed.cover.album} → ${s.fixed.cover.to}`) : null, s.fixed.lyr ? h('small', {}, '가사도 새 이름의 노래로 바꿨어요') : null)),
    h('div', { class: 'two', style: 'margin:8px 0 0' }, h('button', { class: 'pill', 'aria-label': `${s.title} 원래대로 돌리기`, onclick: async e => { const b = e.currentTarget; b.disabled = true; try { await undo(s.id); emit('cover', s.id); toast('원래대로 돌렸어요'); render(); } catch { b.disabled = false; toast('돌리지 못했어요. 인터넷을 연결하고 다시 눌러 주세요'); } } }, '↩ 원래대로 돌리기'),
      h('button', { class: 'pill', 'aria-label': `${s.title} 알겠어요`, onclick: async () => { await edit(s.id, { fixed: null }); render(); } }, '👍 알겠어요'))))]; };

/* 확인할 곡 안내 켜고 끄기 (모든 기기에 같이 적용) */
export const askOn = () => st.setting('ask', true) !== false;
export const askSwitch = () => h('label', { class: 'ck asksw' }, h('input', { type: 'checkbox', checked: askOn(), onchange: async e => { const v = e.currentTarget.checked; await st.setSetting('ask', v); toast(v ? '확인할 곡을 알려 줄게요' : '확인할 곡 안내를 껐어요'); soon(); } }), '확인할 곡 안내 보기');