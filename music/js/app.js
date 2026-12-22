import * as st from './store.js';
import * as cloud from './cloud.js';
import * as pl from './player.js';
import { sync } from './sync.js';
import { applyTheme } from './theme.js';
import { drawTop, render, soon } from './ui.js';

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
setInterval(applyTheme, 3600000);          // 계절이 바뀌면 색도 바뀐다

// 앱을 켤 때만 새 버전으로 바꾼다 (듣는 중에는 바꾸지 않는다)
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; let moved = false;
  navigator.serviceWorker.register('sw.js').then(r => { if (r.waiting && had && !pl.playing()) r.waiting.postMessage('update'); }).catch(e => console.warn(e));
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !moved && !pl.playing()) { moved = true; location.reload(); } });
}
