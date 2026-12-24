import * as st from './store.js';
import * as cloud from './cloud.js';
import * as pl from './player.js';
import { sync } from './sync.js';
import { applyTheme } from './theme.js';
import { drawTop, render, soon } from './ui.js';
import { openRequests } from './mom.js';
import { U } from './upload.js';
import { on } from './util.js';

// 같은 기기에서 창이 둘 열리면 새 창만 쓴다 (기록이 서로 덮이지 않게)
if (navigator.locks) await new Promise(ok => {
  navigator.locks.request('jiomusic', { steal: true }, () => { ok(); return new Promise(() => {}); }).catch(() => {
    st.freeze(); pl.pause(); ok();
    const b = document.createElement('button'); b.className = 'big'; b.textContent = '여기서 듣기'; b.onclick = () => location.reload();
    const d = document.createElement('div'); d.className = 'empty'; d.style.cssText = 'position:fixed;inset:0;z-index:50;background:var(--bg);padding:30vh 24px'; d.append('다른 창에서 지오뮤직이 열려 있어!', document.createElement('br'), b); document.body.append(d);
  });
});
try {
  await st.load(); await cloud.init();
  for (const id of await st.keys('audio')) pl.saved.add(id);
} catch (e) { console.error('기기 저장소를 열지 못했어요', e); }
applyTheme(); drawTop(); render();
await pl.boot(); soon();                  // 입력 중이면 화면을 다시 그리지 않는다 (연결 화면에서 쓰던 글이 지워지지 않게)
sync();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
// 신청 알림을 눌러서 열었을 때
const fromPush = () => openRequests();
if (new URLSearchParams(location.search).get('go') === 'req') { history.replaceState(history.state, '', location.pathname); fromPush(); }
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'open-requests') fromPush(); });
setInterval(applyTheme, 3600000);          // 계절이 바뀌면 색도 바뀐다

// 새 버전: 앱을 켤 때, 다시 열 때(화면으로 돌아올 때)마다 확인하고, 받아 두면 안전할 때 바로 바꾼다.
// 듣는 중·노래 올리는 중·글 쓰는 중·창이 열려 있을 때는 바꾸지 않고, 멈추거나 앱에서 나갈 때 바꾼다.
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; let moved = false, reg = null, last = 0;
  const busy = () => pl.playing() || U.busy || U.jobs.some(j => j.state === 'wait' || j.state === 'run') ||
    (document.visibilityState === 'visible' && (document.body.classList.contains('sheet') || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')));
  const apply = () => { const w = reg && reg.waiting; if (w && had && !moved && !busy()) w.postMessage('update'); };
  const check = () => { if (reg && Date.now() - last > 10000) { last = Date.now(); reg.update().catch(() => {}); } };
  navigator.serviceWorker.register('sw.js').then(r => {
    reg = r; last = Date.now(); apply();
    r.addEventListener('updatefound', () => { const w = r.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed') apply(); }); });
  }).catch(e => console.warn(e));
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !moved && !busy()) { moved = true; location.reload(); } });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); apply(); });
  on('player', () => { if (!pl.playing()) apply(); });   // 듣다가 멈추면 그때 바꾼다
  on('upload', apply);
  window.addEventListener('focus', check);
  setInterval(check, 30 * 60000);          // 오래 켜 둔 기기도 30분마다 확인
}
