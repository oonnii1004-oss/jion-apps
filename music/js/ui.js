// 지오 화면
import * as st from './store.js';
import * as cloud from './cloud.js';
import * as pl from './player.js';
import { P, LISTS, label, myLists, myList, saveMyList } from './player.js';
import { S, missing, sync, sendNow } from './sync.js';
import { coverEl } from './covers.js';
import { THEMES, chosen, current, REQ } from './theme.js';
import * as fx from './fx.js';
import { parseLrc, stripLrc } from './tags.js';
import { $, h, on, fmt, toast, monthKey, prevMonth, rid, DAY } from './util.js';
import { found, plain } from './find.js';
import { openMom, momView, momClosed } from './mom.js';

export const V = { tab: 'list', list: 'all', mom: null, relink: false, pick: null, q: '' };   // 앱을 열면 노래 목록부터. pick: 고르는 중인 곡, q: 검색어
const I = {
  prev: '<svg viewBox="0 0 24 24"><path d="M5 4.500h3v15H5zM20 5.200v13.600c0 .8-.9 1.300-1.600.8L9 12.800a1 1 0 0 1 0-1.600l9.400-6.800c.7-.5 1.600 0 1.600.8z"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M16 4.500h3v15h-3zM4 5.200v13.600c0 .8.9 1.300 1.600.8l9.400-6.800a1 1 0 0 0 0-1.600L5.600 4.400C4.900 3.900 4 4.400 4 5.200z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.300v15.400c0 1 1.100 1.600 1.900 1.100l12-7.700c.8-.5.8-1.700 0-2.200l-12-7.700C8.100 2.700 7 3.300 7 4.300z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="5" y="4" width="5" height="16" rx="1.500"/><rect x="14" y="4" width="5" height="16" rx="1.500"/></svg>',
};
const btn = (ic, label, f, cls) => h('button', { class: cls, 'aria-label': label, html: I[ic], onclick: f });

/* ---------- 창과 뒤로 가기 ---------- */
let skip = 0;
const push = () => history.pushState({ jm: 1 }, '');
const back = () => { if (history.state && history.state.jm) { skip++; history.back(); } };
export function sheet(title, ...kids) {
  const el = $('#sheet'), fresh = el.hidden;
  el.replaceChildren(h('div', { class: 'box', role: 'dialog', 'aria-label': title }, h('h2', {}, title, h('button', { class: 'ic x', 'aria-label': '닫기', onclick: closeSheet }, '✕')), kids));
  el.hidden = false; document.body.classList.add('sheet'); drawMini();
  el.style.setProperty('--mh', $('#foot').offsetHeight + 'px');
  el.onclick = e => e.target === el && closeSheet();
  if (fresh) push();
}
function hideSheet() { $('#sheet').hidden = true; $('#sheet').replaceChildren(); document.body.classList.remove('sheet'); drawMini(); }
export function closeSheet() { if ($('#sheet').hidden) return; hideSheet(); back(); }
export function setMom(page) { const was = V.mom; V.mom = page; if (page && !was) push(); if (!page && was) { momClosed(); back(); } render(); $('#view').scrollTop = 0; }
addEventListener('popstate', () => {
  if (skip) { skip--; return; }
  if (!$('#sheet').hidden) return hideSheet();
  if (!V.mom) return;
  if (V.mom !== 'home') { V.mom = 'home'; push(); } else { V.mom = null; momClosed(); }
  render();
});

/* ---------- 머리 · 탭 · 작은 재생바 ---------- */
export function drawTop() {
  const logo = h('div', { id: 'logo' }, coverEl(null), h('span', {}, '지오뮤직')); let t;
  const stop = () => clearTimeout(t);
  logo.onpointerdown = () => { stop(); if (!V.mom) t = setTimeout(openMom, 3000); };
  logo.onpointerup = logo.onpointercancel = logo.onpointerleave = stop; logo.oncontextmenu = e => e.preventDefault();
  $('#top').replaceChildren(logo, h('div', { id: 'save' }), h('button', { class: 'ic', 'aria-label': '색깔 바꾸기', onclick: themes }, '🎨')); drawSave();
}
function drawSave() {
  const e = $('#save'); if (!e) return; const n = missing().length, all = st.songs().length;
  e.textContent = !all ? '' : !n ? '전체 곡 저장 완료 ✓' : S.busy ? `${S.left || n}곡 받는 중` : `${n}곡은 와이파이에서 받을게`;
}
function goTab(k) { if (k !== 'now') freshAt = 0; V.tab = k; V.relink = false; if (V.mom) setMom(null); else render(); $('#view').scrollTop = 0; }
function drawTabs() {
  const t = (k, l) => h('button', { class: !V.mom && V.tab === k ? 'on' : '', onclick: () => goTab(k) }, l);
  $('#tabs').replaceChildren(t('now', '🎧 지금 재생'), t('list', '🎵 노래 목록'));
}
const ready = () => cloud.configured() && !V.relink && (cloud.signedIn() || !!st.local.synced);
export function drawMini() {
  drawPick();
  const m = $('#mini'), s = st.song(P.id), open = document.body.classList.contains('sheet');
  m.hidden = !open && !V.mom && V.tab === 'now' && ready(); if (m.hidden) return;
  const r = s && P.resume && P.resume.id === s.id ? P.resume : null;   // 앱을 막 열었을 때: "이어 듣기 · 곡 이름 1:23"
  const k = (s ? s.id + s.title + s.cover : '') + pl.playing() + (r ? r.pos : ''); if (m._k === k) return; m._k = k;
  m.replaceChildren(h('button', { class: 't', 'aria-label': '지금 재생 화면으로', onclick: () => { closeSheet(); goTab('now'); } }, coverEl(s),
    h('span', {}, r ? h('small', { class: 'resume' }, `이어 듣기 · ${fmt(r.pos)}`) : null, s ? s.title : '노래를 골라 봐!')),
    btn('prev', '이전 노래', () => pl.prev(), 'c'), btn(pl.playing() ? 'pause' : 'play', pl.playing() ? '잠깐 멈추기' : '재생', () => pl.toggle(), 'c play'), btn('next', '다음 노래', () => pl.next(), 'c'));
}

/* ---------- 지금 재생 ---------- */
let N = {};
const which = () => label(P.list) + ' 재생 중';
const sig = s => s ? JSON.stringify([s.id, s.title, s.artist, s.note, s.cover, s.lyr, st.setting('lyric', 2)]) : '';
let noLyr = false;   // 표지를 눌러 가사를 숨겼는지. 앱을 새로 열면 다시 가사가 보인다
function nowView() {
  const s = st.song(P.id), ly = s && s.lyr && s.lyr.text ? s.lyr : null, el = h('div', { class: 'now' + (ly ? ' has' : '') + (ly && noLyr ? ' nolyr' : '') });
  N = { id: P.id, el, sig: sig(s) };
  N.which = h('div', { class: 'which' });
  N.seek = h('input', { type: 'range', min: '0', max: '1000', value: '0', 'aria-label': '노래 위치',
    oninput: () => { N.drag = true; N.cur.textContent = fmt(N.seek.value / 1000 * pl.time().dur); N.seek.style.setProperty('--p', N.seek.value / 10 + '%'); },
    onchange: () => { pl.seek(N.seek.value / 1000 * pl.time().dur); N.drag = false; } });
  N.cur = h('span', {}, '0:00'); N.dur = h('span', {}, '0:00'); N.opt = h('div', { class: 'opt' });
  N.play = btn('play', '재생', () => pl.toggle(), 'play');
  if (ly) {
    N.lyr = h('div', { class: `lyr ${ly.type} s${st.setting('lyric', 2)}` });
    if (ly.type === 'timed') {                // 모든 줄을 늘어놓고 지금 줄을 가운데로. 줄을 길게 누르면 거기부터 재생
      N.rows = parseLrc(ly.text); N.at = -2; N.hold = 0; N.need = true; requestAnimationFrame(() => tickNow());
      N.ps = N.rows.map(([t, x]) => { let lp = 0; const p = h('p', {}, x);
        p.addEventListener('pointerdown', () => { clearTimeout(lp); lp = setTimeout(() => { N.long = Date.now(); pl.seek(Math.max(0, t - .05)); if (!pl.playing()) pl.toggle(); N.hold = 0; N.at = -2; tickNow(true); toast('여기부터 들어요', 1200); }, 550); });
        for (const ev of ['pointerup', 'pointercancel', 'pointerleave', 'touchmove']) p.addEventListener(ev, () => clearTimeout(lp), { passive: true });
        return p; });
      N.lyr.append(h('div', { class: 'pad' }), ...N.ps, h('div', { class: 'pad' }));
      const hold = () => { N.hold = Date.now() + 3000; };   // 손으로 넘겨 보는 동안 3초는 따라가지 않는다
      for (const ev of ['wheel', 'touchmove', 'pointerdown']) N.lyr.addEventListener(ev, hold, { passive: true });
    } else N.lyr.textContent = stripLrc(ly.text);
  }                                         // 가사 없는 곡은 가사 칸 없이 표지를 크게
  const art = coverEl(s); N.wave = s && fx.fxOn() ? h('div', { class: 'wave', 'aria-hidden': 'true' }, ...Array.from({ length: fx.BARS }, () => h('i'))) : null;
  fx.attach({ id: s && s.id, bars: N.wave, dog: s && !s.cover ? art.querySelector('svg') : null });   // 표지 없는 곡은 강아지가 박자에 맞춰 까딱
  if (ly) {                                 // 표지를 누르면 가사 숨기고 큰 표지 ↔ 작은 표지 + 가사
    const name = () => art.setAttribute('aria-label', noLyr ? '가사 보이기' : '가사 숨기기'); art.setAttribute('role', 'button'); name();
    art.addEventListener('click', () => { noLyr = !noLyr; name(); el.classList.toggle('nolyr', noLyr); N.at = -2; N.need = true; N.hold = 0; requestAnimationFrame(() => tickNow(true)); });
  }
  el.append(...[N.which, h('div', { class: 'art' }, art), N.wave,
    h('div', { style: 'max-width:100%' }, h('h1', {}, s ? s.title : '노래가 아직 없어'), h('div', { class: 'by' }, s ? s.artist || '' : '새 노래가 오면 알려 줄게!'), s?.note && h('div', { class: 'memo' }, '💬 ' + s.note)), N.lyr,   // 엄마 한 줄 소개는 전체를
    h('div', { class: 'bar' }, N.cur, N.seek, N.dur),
    h('div', { class: 'ctl' }, btn('prev', '이전 노래', () => pl.prev()), N.play, btn('next', '다음 노래', () => pl.next())), N.opt].filter(Boolean));
  tickNow(true); drawCtl();
  if (N.wave) requestAnimationFrame(() => { if (el.isConnected && el.scrollHeight > el.clientHeight + 1) { N.wave.hidden = true; fx.kick(); } });   // 자리가 모자라면 물결 막대는 빼고
  return el;
}
const B = {                                  // 켜짐이 한눈에 보이는 버튼 그림 (색은 style.css 의 .st)
  rep: '<svg viewBox="0 0 24 24"><path d="M17 2.500l3.500 3.500L17 9.500M3.500 11.500V10a4 4 0 0 1 4-4h13M7 21.500L3.500 18 7 14.500M20.500 12.500V14a4 4 0 0 1-4 4h-13"/></svg>',
  mix: '<svg viewBox="0 0 24 24"><path d="M17 3.500l3.500 3.500L17 10.500M17 13.500l3.500 3.500-3.500 3.500M3.500 7h3.200c1.600 0 3 .8 3.900 2.100l2.800 5.800c.9 1.300 2.300 2.100 3.900 2.100h3M3.500 17h3.200c1.300 0 2.500-.5 3.300-1.500M14 8.500c.8-1 2-1.500 3.300-1.500h3"/></svg>',
  like: '<svg viewBox="0 0 24 24"><path d="M12 20.500C5 15.800 3 12.500 3 8.900A4.900 4.900 0 0 1 12 6.300a4.900 4.900 0 0 1 9 2.600c0 3.600-2 6.900-9 11.600z"/></svg>',
};
function drawCtl() {
  if (!N.el) return; const p = pl.playing();
  N.which.textContent = which(); N.play.innerHTML = I[p ? 'pause' : 'play']; N.play.setAttribute('aria-label', p ? '잠깐 멈추기' : '재생');
  const o = (l, t, f, c) => h('button', { 'aria-label': l, class: c, onclick: f }, t), like = P.id && st.liked(P.id), sz = st.setting('lyric', 2), sl = P.sleep;
  const st3 = (l, x, f, c) => o(l, x, f, 'st ' + c), pic = k => h('span', { html: B[k] });
  const set = d => () => { const v = Math.min(3, Math.max(1, sz + d)); st.setSetting('lyric', v); toast('가사 글자 ' + ['', '작게', '보통', '크게'][v]); };
  N.opt.replaceChildren(
    st3({ all: '전체 반복', one: '한 곡 반복', off: '반복 꺼짐' }[P.repeat], [pic('rep'), P.repeat === 'one' ? h('b', {}, '1') : ''], pl.cycleRepeat, { all: 'on', one: 'one', off: '' }[P.repeat]),
    st3(P.shuffle ? '섞기 켜짐' : '섞기 꺼짐', pic('mix'), pl.toggleShuffle, P.shuffle ? 'on' : ''),
    st3(like ? '좋아요 빼기' : '좋아요', pic('like'), () => P.id && heart(P.id), like ? 'lk' : ''),
    o('가사 글자 작게', h('span', { style: 'font-size:15px' }, '가'), set(-1), sz === 1 ? 'off' : ''),
    o('가사 글자 크게', h('span', { style: 'font-size:25px' }, '가'), set(1), sz === 3 ? 'off' : ''),
    st3('잠들기 타이머', [h('em', {}, '😴'), sl ? h('small', {}, sl.song ? '이 곡만' : Math.max(1, Math.ceil((sl.until - Date.now()) / 60000)) + '분') : ''], sleepSheet, sl ? 'zz' : ''));
}
function tickNow(force) {
  if (!N.el || (force !== true && !N.el.isConnected)) return; const { cur, dur } = pl.time();
  if (!N.drag) { const v = dur ? cur / dur * 1000 : 0; N.seek.value = v; N.seek.style.setProperty('--p', v / 10 + '%'); N.cur.textContent = fmt(cur); }
  N.dur.textContent = fmt(dur); fx.kick();
  if (N.rows) {                             // 지금 부르는 줄만 진하게, 가운데로 올린다
    let i = -1; while (i + 1 < N.rows.length && N.rows[i + 1][0] <= cur + .15) i++;
    const moved = i !== N.at; if (moved) { N.ps.forEach((p, k) => p.className = k === i ? 'on' : k < i ? 'past' : ''); N.at = i; N.lyr.dataset.at = i; }
    if ((moved || N.back || N.need) && Date.now() > N.hold) N.need = !centre(i, force === true || N.need);
    N.back = Date.now() <= N.hold;
  }
}
function centre(i, now) {
  const box = N.lyr, p = N.ps[Math.max(0, i)]; if (!box || !p || !box.isConnected || !box.clientHeight) return false;
  const y = p.offsetTop - (box.clientHeight - p.offsetHeight) / 2;
  box.scrollTo({ top: Math.max(0, y), behavior: now || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return true;
}
function heart(id) { const v = !st.liked(id); st.setLike(id, v); toast(v ? '❤ 좋아요에 넣었어!' : '좋아요에서 뺐어'); }

/* ---------- 노래 목록 ---------- */
const searching = () => plain(V.q).length > 0;
let L = null;                                // 목록 화면: 검색 칸은 그대로 두고 아래 노래만 다시 그린다 (한글을 쓰는 중에 끊기지 않게)
function listView() {
  const inp = h('input', { type: 'search', placeholder: '제목이나 가수 찾기 (ㅇㅇㅂ도 돼!)', 'aria-label': '노래 찾기', enterkeyhint: 'search', autocomplete: 'off', maxlength: '40' }); inp.value = V.q;
  const clear = h('button', { class: 'x', 'aria-label': '검색어 지우기', hidden: !V.q, onclick: () => { inp.value = V.q = ''; clear.hidden = true; drawBody(); inp.focus(); } }, '✕');
  inp.addEventListener('input', () => { V.q = inp.value; clear.hidden = !V.q; drawBody(); $('#view').scrollTop = 0; });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) inp.blur(); });
  L = { inp, body: h('div'), total: h('p', { class: 'total' }) }; const el = h('div', {}, L.total, h('div', { class: 'find' }, h('span', { 'aria-hidden': 'true' }, '🔍'), inp, clear), L.body); drawBody(); return el;
}
function drawBody() { L.total.textContent = `🎵 전체 ${st.songs().length}곡`; L.body.className = V.pick ? 'picking' : ''; L.body.replaceChildren(...[listBody()].flat(Infinity).filter(Boolean)); }
const redraw = () => { if (L && L.inp.isConnected) drawBody(); else render(); drawPick(); };
function listBody() {
  if (V.list.startsWith('my:') && !myList(V.list.slice(3))) V.list = 'all';      // 지운 목록을 보고 있었으면 전체로
  const songs = pl.listSongs(V.list), m = monthKey(), my = V.list.startsWith('my:') ? myList(V.list.slice(3)) : null;
  const none = my ? '이 목록에 노래가 없어. ✏️ 고치기로 넣어 봐!' : { new: '새 노래가 오면 여기 보일 거야!', like: '좋아하는 노래에 ❤를 눌러 봐!', top: '이번 달에 많이 들은 노래가 여기 모여!', all: '아직 노래가 없어. 조금만 기다려!' }[V.list];
  const chip = (k, l) => h('button', { class: V.list === k ? 'on' : '', onclick: () => { V.list = k; render(); $('#view').scrollTop = 0; } }, l, h('span', { class: 'cnt' }, `${pl.listSongs(k).length}곡`));   // 목록을 옮겨 다녀도 고른 곡은 그대로
  const picking = !!V.pick;
  const row = s => songRow(s, V.list === 'top' ? { rank: songs.indexOf(s) + 1, n: st.countIn(m, s.id) } : {});
  if (searching()) {                        // 찾는 중: 어느 목록에 있든 모든 노래에서 찾는다
    const r = pl.listSongs('all').filter(s => found(V.q, s));
    return [h('p', { class: 'hint', role: 'status' }, r.length ? `🔍 검색 결과 ${r.length}곡 · 네모를 누르면 골라져` : `🔍 검색 결과 0곡 · 「${V.q.trim()}」 노래를 못 찾았어. 신청해 볼까?`),
      h('div', { class: 'list' }, r.map(s => songRow(s, { list: 'all', box: true }))),
      h('button', { class: 'big w req', style: 'margin-top:14px', onclick: request }, h('span', { class: 'reqi', html: REQ }), '듣고 싶은 노래 신청')];
  }
  return [notices(),
    h('div', { class: 'chips' }, Object.entries(LISTS).map(([k, l]) => chip(k, l)), myLists().map(l => chip('my:' + l.id, '📁 ' + l.name)),
      h('button', { class: 'pickbtn' + (picking ? ' on' : ''), onclick: () => { V.pick = picking ? null : new Set(); render(); } }, picking ? '✕ 그만 고르기' : '☑ 고르기')),
    my && !picking ? h('div', { class: 'two', style: 'margin:0 0 10px' }, h('button', { class: 'pill', onclick: () => editList(my.id) }, '✏️ 목록 고치기')) : null,
    picking ? h('p', { class: 'hint' }, '듣고 싶은 노래를 톡톡 눌러서 골라 봐!') : null,
    !songs.length ? h('div', { class: 'empty' }, coverEl(null), none) : picking ? null : h('button', { class: 'big', style: 'margin-bottom:10px', onclick: () => pl.playList(V.list) }, `▶ ${label(V.list)} 모두 듣기`),
    h('div', { class: 'list' }, songs.map(row)),
    V.list === 'top' && lastTop(prevMonth(m)),
    h('button', { class: 'big w req', style: 'margin-top:14px', onclick: request }, h('span', { class: 'reqi', html: REQ }), '듣고 싶은 노래 신청')];
}
function lastTop(m) {
  const t = st.top(m, 5, true); if (!t.length) return null;
  return h('div', { class: 'card', style: 'margin-top:14px' }, h('h3', {}, `${+m.slice(5)}월의 TOP 5`), t.map((x, i) => h('div', {}, `${i + 1}. ${st.song(x.id).title}`)));
}
// 고른 곡 바: 아래쪽에 계속 떠 있다. 검색어를 바꾸거나 목록을 옮겨도 고른 곡은 그대로
const picked = () => [...(V.pick || [])].filter(st.alive);   // 고른 차례대로
function drawPick() {
  let b = $('#pickbar'); if (!b) { b = h('div', { id: 'pickbar', role: 'group', 'aria-label': '고른 곡' }); $('#mini').before(b); }
  const n = picked().length; b.hidden = !n || !!V.mom || V.tab !== 'list' || !ready() || document.body.classList.contains('sheet'); if (b.hidden || b._n === n) return; b._n = n;
  b.replaceChildren(h('div', { class: 'top' }, h('b', { role: 'status' }, `☑ 고른 곡 ${n}곡`), h('button', { class: 'pill', onclick: pickedSheet }, '👀 고른 곡 보기'), h('button', { class: 'pill', onclick: () => { V.pick = null; redraw(); toast('모두 해제했어'); } }, '✕ 모두 해제')),
    h('div', { class: 'acts' }, h('button', { class: 'big', onclick: () => { pl.playIds(picked()); V.pick = null; goTab('now'); } }, '▶ 고른 곡 듣기'), h('button', { class: 'big w', onclick: () => newList(picked()) }, '💾 내 목록으로 저장')));
}
function pickedSheet() {
  const box = h('div', { class: 'list' }), t = h('p', { class: 'hint' });
  const draw = () => { const ids = picked(); if (!ids.length) { V.pick = null; closeSheet(); return redraw(); } t.textContent = `모두 ${ids.length}곡이야. ✕를 누르면 빠져.`;
    box.replaceChildren(...ids.map(id => { const s = st.song(id); return h('div', { class: 'row' }, h('div', { class: 'go' }, coverEl(s, 'thumb'), h('div', { class: 'tx' }, h('b', {}, s.title), h('small', {}, s.artist || ' '))), h('button', { class: 'heart', 'aria-label': '빼기 ' + s.title, onclick: () => { V.pick.delete(id); draw(); if (V.pick) redraw(); } }, '✕')); })); };
  sheet('👀 고른 곡', t, box, h('button', { class: 'big w', style: 'margin-top:12px', onclick: closeSheet }, '다 봤어')); draw();
}
const MAXL = 10;
function newList(ids) {
  if (myLists().length >= MAXL) return toast(`내 목록은 ${MAXL}개까지 만들 수 있어. 안 쓰는 목록을 지워 줘!`, 3500);
  const name = h('input', { type: 'text', maxlength: '20', placeholder: '예: 드라이브', value: '' });
  sheet('💾 내 목록 만들기', h('p', { class: 'hint' }, `고른 ${ids.length}곡을 목록으로 저장할게. 이름을 붙여 줘!`), h('label', {}, '목록 이름', name),
    h('button', { class: 'big', style: 'margin-top:12px', onclick: () => {
      const id = rid('').slice(0, 10), nm = name.value.trim().slice(0, 20) || `내 목록 ${myLists().length + 1}`;
      saveMyList(id, { name: nm, ids, made: st.now() }); V.pick = null; V.q = ''; V.list = 'my:' + id; closeSheet(); render(); toast(`📁 ${nm} 목록을 만들었어!`);
    } }, '저장'));
  setTimeout(() => name.focus(), 50);
}
function editList(id) {
  const l = myList(id); if (!l) return;
  const name = h('input', { type: 'text', maxlength: '20', value: l.name }), on = new Set(l.ids || []);
  const all = st.songs().sort((a, b) => (on.has(b.id) - on.has(a.id)) || (a.title < b.title ? -1 : 1));
  const box = all.map(s => { const c = h('input', { type: 'checkbox', checked: on.has(s.id), onchange: () => c.checked ? on.add(s.id) : on.delete(s.id) }); return h('label', { class: 'ck' }, c, s.title + (s.artist ? ' · ' + s.artist : '')); });
  sheet('✏️ 목록 고치기', h('label', {}, '목록 이름', name), h('h3', {}, '넣을 노래'), h('div', { class: 'cklist' }, box),
    h('button', { class: 'big', style: 'margin-top:12px', onclick: () => {
      const keep = (l.ids || []).filter(x => on.has(x)), add = all.map(s => s.id).filter(x => on.has(x) && !keep.includes(x));   // 원래 차례는 그대로, 새로 넣은 곡은 뒤에
      saveMyList(id, { ...l, id: undefined, name: name.value.trim().slice(0, 20) || l.name, ids: [...keep, ...add] }); closeSheet(); render(); toast('목록을 고쳤어!');
    } }, '저장'),
    h('button', { class: 'big w', style: 'margin-top:10px', onclick: () => delList(id) }, '🗑️ 목록 지우기'));
}
function delList(id) {
  const l = myList(id); if (!l) return;
  sheet('정말 지울까요?', h('p', {}, `📁 「${l.name}」 목록을 지울까요?`), h('p', { class: 'hint' }, '노래는 지워지지 않아요. 지운 목록은 엄마 모드 휴지통에서 30일 동안 되살릴 수 있어요.'),
    h('div', { class: 'two' }, h('button', { class: 'big w', onclick: () => editList(id) }, '아니요'),
      h('button', { class: 'big', onclick: () => { saveMyList(id, { ...l, id: undefined, deleted: st.now() }); if (V.list === 'my:' + id) V.list = 'all'; closeSheet(); render(); toast('목록을 지웠어'); } }, '네, 지울게요')));
}
function songRow(s, { rank, n, list = V.list, box }) {
  const cur = s.id === P.id, like = st.liked(s.id), pk = V.pick, on = pk && pk.has(s.id);
  const check = () => { if (!V.pick) V.pick = new Set(); V.pick.has(s.id) ? V.pick.delete(s.id) : V.pick.add(s.id); redraw(); };
  const tap = () => {
    if (pk) return check();                 // 고르는 중에는 체크만
    if (cur && P.list === list && !P.resume) { if (!pl.playing()) pl.toggle(); } else pl.playList(list, s.id);   // 앱을 막 열었을 땐 누른 곡을 처음부터
  };
  return h('div', { class: 'row' + (cur ? ' cur' : '') + (pl.saved.has(s.id) ? '' : ' wait') + (on ? ' picked' : '') },
    pk || box ? h('button', { class: 'tick' + (on ? ' on' : ''), 'aria-label': (on ? '고른 것 빼기 ' : '고르기 ') + s.title, 'aria-pressed': String(!!on), onclick: check }, on ? '✓' : '') : rank && h('div', { class: 'rank' }, ['', '🥇', '🥈', '🥉'][rank] || rank),
    h('button', { class: 'go', 'aria-pressed': pk ? String(!!on) : null, onclick: tap }, coverEl(s, 'thumb'),
      h('div', { class: 'tx' }, h('b', {}, st.isBadgeNew(s) && h('span', { class: 'new', style: 'margin:0 6px 0 0' }, 'NEW'), s.title), h('small', { class: 'by' }, h('span', {}, [s.artist, n && `${n}번 들었어`].filter(Boolean).join(' · ') || ' '), s.note && V.list !== 'new' && h('span', { class: 'memo', title: s.note, 'aria-label': '엄마 소개 ' + s.note }, ' 💬')),
        s.note && V.list === 'new' && h('small', { class: 'note' }, '💬 ' + s.note))),   // 소개는 🆕 새 노래 탭에서만 한 줄로, 다른 탭은 💬
    h('button', { class: 'heart', 'aria-label': (like ? '좋아요 빼기 ' : '좋아요 ') + s.title, onclick: () => heart(s.id) }, like ? '❤️' : '🤍'));
}

/* ---------- 알림 (기기마다 한 번) ---------- */
let freshAt = 0;   // 지금 재생 화면에 처음 보여 준 안내 (다른 탭에 다녀오면 노래 목록에서만)
function notices(now) {
  const seen = st.local.seenReq || {}, out = [];
  const dn = Object.entries(st.db.requests).filter(([id, r]) => r.st === 'done' && !seen[id] && st.now() - (r.stAt || 0) < 30 * DAY);
  if (dn.length) out.push(h('div', { class: 'banner' }, h('span', {}, '🎉 신청한 노래가 들어왔어요!', h('small', { style: 'display:block' }, dn.map(([, r]) => r.title).join(', '))),
    h('button', { onclick: async () => { await st.saveLocal({ seenReq: { ...seen, ...Object.fromEntries(dn.map(([id]) => [id, 1])) } }); render(); } }, '좋아!')));
  const at = st.local.newSeen || 0, nw = st.songs().filter(s => st.isBadgeNew(s) && (s.newAt || s.added) > at);
  const top = nw.length ? Math.max(...nw.map(s => s.newAt || s.added)) : 0, shown = st.local.newShown || 0;
  if (now && top > shown) freshAt = top;
  if (top > shown) st.saveLocal({ newShown: top });   // 한 번 봤음
  if (nw.length && (!now || freshAt === top)) out.push(h('div', { class: 'banner newsong' }, h('span', {}, `🆕 새 노래가 ${nw.length}곡 왔어!`),
    h('button', { onclick: async () => { await st.saveLocal({ newSeen: Math.max(...nw.map(s => s.newAt || s.added)) }); V.tab = 'list'; V.list = 'new'; render(); } }, '보러 가기'),
    h('button', { class: 'nx', 'aria-label': '안내 닫기', onclick: async () => { await st.saveLocal({ newSeen: top }); render(); } }, '✕')));
  return out;
}

/* ---------- 창들 ---------- */
function themes() {
  const c = chosen(), n = THEMES[current()];
  const row = (k, t, name, sub) => h('button', { class: 'th' + (c === k ? ' on' : ''), onclick: () => { st.setSetting('theme', k); themes(); } }, h('i', { style: `background:linear-gradient(135deg,${t.a},${t.b})` }), h('div', {}, name, h('div', { class: 'hint', style: 'margin:0' }, sub)));
  sheet('🎨 색깔 고르기', h('div', { class: 'opts' }, row('auto', n, '계절 따라 자동', `지금은 ${n.season} · ${n.name}`), Object.entries(THEMES).map(([k, t]) => row(k, t, t.name, t.season))));
}
function sleepSheet() {
  const b = (v, l, m, c = 'big w') => h('button', { class: c, onclick: () => { pl.setSleep(v); closeSheet(); toast(m); } }, l);
  sheet('😴 언제 끌까?', h('div', { class: 'opts' }, b(15, '15분 뒤', '15분 뒤에 꺼질 거야'), b(30, '30분 뒤', '30분 뒤에 꺼질 거야'), b('song', '지금 곡 끝나면', '이 노래까지만 듣자'), P.sleep && b(null, '끄지 않고 계속 듣기', '계속 들을게', 'big')));
}
function request() {
  const t = h('input', { type: 'text', maxlength: '60', placeholder: '노래 제목' }), a = h('input', { type: 'text', maxlength: '40', placeholder: '몰라도 괜찮아' });
  const mine = Object.values(st.db.requests).sort((x, y) => y.at - x.at).slice(0, 5);
  sheet('듣고 싶은 노래', h('label', {}, '어떤 노래야?', t), h('label', {}, '누가 불렀어?', a),
    h('button', { class: 'big', onclick: () => { const title = t.value.trim(); if (!title) return toast('노래 제목을 적어 줘!'); const p = 'requests/' + rid('r'); st.write(p, { title, artist: a.value.trim(), at: st.now(), st: 'new' }); closeSheet(); toast('엄마한테 전하는 중… 🎵', 20000); sendNow(p).then(ok => toast(ok ? '엄마한테 전했어! 💌' : '인터넷이 되면 엄마한테 전할게!', 3500)); } }, '신청하기'),
    mine.length ? h('div', { class: 'card', style: 'margin-top:12px' }, h('h3', {}, '내가 신청한 노래'), mine.map(r => h('div', {}, `${r.title} · ${{ new: '신청했어', seen: '찾고 있어', done: '들어왔어! 🎉' }[r.st] || ''}`))) : null);
  $('#sheet h2').prepend(h('span', { class: 'reqi', html: REQ }));   // 버튼과 같은 편지 문 강아지
}

/* ---------- 처음 연결 ---------- */
let cErr = '', cMail = '';
function connect() {
  if (!cloud.configured()) return h('div', { class: 'empty' }, coverEl(null), '아직 준비 중이에요. 곧 만나요!');
  const e = h('input', { type: 'email', autocomplete: 'username', required: true, value: cMail }), p = h('input', { type: 'password', autocomplete: 'current-password', required: true }), b = h('button', { class: 'big' }, '연결하기'), er = h('div', { class: 'hint', role: 'alert' }, cErr);
  return h('form', { class: 'card conn', 'data-later': st.local.synced ? '1' : null, style: 'max-width:440px;margin:20px auto', onsubmit: async ev => {
    ev.preventDefault(); b.disabled = true; cMail = e.value.trim(); cErr = ''; er.textContent = '연결하는 중…';
    try {
      await cloud.signIn(e.value.trim(), p.value);
      if (!(await sync(true))) { await cloud.signOut(); throw new Error('로그인은 됐지만 기록을 읽지 못했어요. 안내서의 보안 규칙을 확인해 주세요. (' + S.error + ')'); }
      document.activeElement && document.activeElement.blur(); V.relink = false; if (!P.id) await pl.boot(); render(); toast('연결됐어요!');
    } catch (x) { cErr = er.textContent = x.message; toast(x.message, 7000); } b.disabled = false;
  } }, h('h3', {}, '이 기기 처음 연결하기'), h('p', { class: 'hint' }, '한 번만 하면 돼요. 어른이 해 주세요.'), h('label', {}, '가족 이메일', e), h('label', {}, '가족 비밀번호', p), b, er, st.local.synced ? h('button', { type: 'button', class: 'big w', style: 'margin-top:10px', onclick: () => goTab('now') }, '나중에 할게요') : null);
}

/* ---------- 그리기 ---------- */
export function render() {
  drawTabs(); const v = $('#view'), top = v.scrollTop, form = !V.mom && !ready() && $('#view .conn');
  if (form && !!form.dataset.later === !!st.local.synced) { drawMini(); drawSave(); return; }   // 연결 화면이 이미 떠 있으면 그대로 둔다 (쓰던 글이 지워지지 않게)
  N = {};
  v.replaceChildren(V.mom ? momView() : !ready() ? connect() : V.tab === 'now' ? h('div', { class: 'fit' }, notices(true), nowView()) : listView());
  v.scrollTop = top; drawMini(); drawSave();
  fx.setTint(!V.mom && ready() && V.tab === 'now' ? st.song(P.id) : null);   // 재생 화면만 표지 색으로 물든다
  lastFx = fx.fxOn();
}
let lastFx = true;
on('sync', () => { if (fx.fxOn() !== lastFx && !V.mom) soon(); });   // 다른 기기에서 화면 효과를 켜거나 끄면 바로 반영
// 글 쓰는 중이거나 연결 화면에 쓰던 글이 있으면(칸을 옮기는 순간 포함) 다시 그리지 않는다
let q; const typing = () => { const a = document.activeElement; if ([...document.querySelectorAll('#view .conn input')].some(i => i.value)) return true; return a && $('#view').contains(a) && /INPUT|TEXTAREA/.test(a.tagName) && a.type !== 'range' && a.type !== 'checkbox'; };
export const soon = () => { if (q) return; q = setTimeout(() => { q = 0; if (!typing()) render(); else if (L && document.activeElement === L.inp && !V.mom) drawBody(); }, 30); };
let lastId;
on('player', () => {
  if (V.mom) return drawMini();
  if (V.tab === 'now') { if (N.el && N.id === P.id && N.sig === sig(st.song(P.id))) { drawCtl(); tickNow(); } else if (!typing()) render(); }
  else if (lastId !== P.id) soon();
  lastId = P.id; drawMini();
});
on('time', tickNow);
on('player', () => fx.kick());
on('cover', id => { if (!V.mom && V.tab === 'now' && id === P.id) fx.setTint(st.song(P.id)); });
on('data', p => { if (p === 'last' || (p === 'plays' && V.tab === 'now' && !V.mom)) return; if (p === 'settings' || p === 'likes' || p === 'heard') { if (V.tab === 'now' && !V.mom && N.el && N.sig === sig(st.song(P.id))) return drawCtl(); } soon(); });
on('sync', drawSave); on('saved', () => { drawSave(); if (V.tab === 'list' && !V.mom) soon(); }); on('auth', soon);
on('synced', () => { if (!P.id && st.songs().length) pl.boot(); });
setInterval(() => { if (!document.hidden && P.sleep && N.el && N.el.isConnected) drawCtl(); }, 15000);
