// 노래 신청 알림: 엄마 폰 한 대만 받는다. 알림 주소는 서버의 한 칸(devices/momPush)에만 두어서, 다른 폰에서 켜면 그 폰으로 옮겨 간다.
// 지오 기기에는 이 칸을 읽는 화면도 없고, 켜려면 엄마 비밀번호가 있어야 한다. 보내는 일은 서버의 알림 프로그램이 한다.
import * as st from './store.js';
import * as cloud from './cloud.js';
import { render, soon } from './ui.js';
import { h, toast, on, DAY } from './util.js';

const C = window.JIOMUSIC_CONFIG || {}, SDK = 'https://www.gstatic.com/firebasejs/12.7.0/', SLOT = 'devices/momPush';
const can = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const iphone = () => /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let slot, busy = false, api = null;        // slot: undefined = 아직 모름, null = 받는 폰 없음
const mine = () => !!(slot && slot.device === st.local.device);

// Google 알림 도구는 엄마 폰에서 켤 때만 불러온다
async function tools() {
  if (api) return api;
  const [a, m] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-messaging.js')]);
  return api = { m, box: m.getMessaging(a.initializeApp({ apiKey: C.apiKey, projectId: C.projectId, appId: C.appId, messagingSenderId: C.senderId })) };
}
async function address() { const { m, box } = await tools(); return m.getToken(box, { serviceWorkerRegistration: await navigator.serviceWorker.ready }); }
const save = async token => { const v = { token, device: st.local.device, at: st.now() }; await cloud.rtdb(SLOT, { method: 'PUT', body: v }); slot = v; await st.saveLocal({ push: true, pushAt: Date.now() }); };
const look = async () => { try { slot = (await cloud.rtdb(SLOT)) || null; } catch { return; } if (st.local.push && !mine()) await st.saveLocal({ push: false }); soon(); };

async function turnOn() {
  if (busy) return; busy = true;
  try {
    const p = await Notification.requestPermission();       // 버튼을 누른 바로 그때 물어야 아이폰도 허락 창이 뜬다
    if (p !== 'granted') return toast(p === 'denied' ? '알림이 막혀 있어요. 폰 설정에서 이 앱의 알림을 허용해 주세요' : '알림을 허용해야 켤 수 있어요', 4500);
    toast('켜는 중…', 15000); const t = await address(); if (!t) throw new Error('주소 없음');
    await save(t); toast('이 폰으로 신청 알림을 받아요 🔔');
  } catch (e) { console.warn('알림 켜기', e); toast(navigator.onLine ? '알림을 켜지 못했어요. 잠시 뒤에 다시 눌러 주세요' : '인터넷을 연결하고 다시 눌러 주세요', 4500); }
  finally { busy = false; render(); }
}
async function turnOff() {
  if (busy) return; busy = true;
  try { slot = (await cloud.rtdb(SLOT)) || null; if (mine()) { await cloud.rtdb(SLOT, { method: 'DELETE' }); slot = null; } const u = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (u) await u.unsubscribe().catch(() => {}); await st.saveLocal({ push: false }); toast('신청 알림을 껐어요'); }
  catch { toast('인터넷을 연결하고 다시 눌러 주세요'); } finally { busy = false; render(); }
}
export function pushCard() {
  const box = (...x) => h('div', { class: 'card' }, h('h3', {}, '🔔 노래 신청 알림'), ...x);
  if (!can()) return box(h('p', { class: 'hint' }, iphone() ? '아이폰은 사파리의 공유 버튼 → "홈 화면에 추가"로 넣은 지오뮤직을 열어야 켤 수 있어요. (iOS 16.4부터)' : '이 기기의 브라우저는 알림을 받을 수 없어요.'));
  if (slot === undefined) { look(); }
  const on = mine() && Notification.permission === 'granted';
  return box(h('p', {}, on ? '이 폰으로 받고 있어요 ✓' : slot && !mine() ? '지금은 다른 폰이 받고 있어요. 여기서 켜면 이 폰으로 옮겨 와요.' : '꺼져 있어요'),
    h('button', { class: on ? 'pill' : 'big', onclick: on ? turnOff : turnOn }, on ? '알림 끄기' : '이 폰으로 신청 알림 받기'),
    h('p', { class: 'hint' }, '지오가 노래를 신청하면 앱이 닫혀 있어도 알려 줘요. 엄마 폰 한 대에서만 켜 주세요. 지오 기기에서는 켜지 마세요.'));
}
// 엄마 폰에서는 알림 주소가 바뀌었는지 하루에 한 번 확인한다
let done = false;
on('synced', async () => {
  if (done || !st.local.push || !can() || Notification.permission !== 'granted' || st.frozen) return; done = true;
  try { await look(); if (!mine() || Date.now() - (st.local.pushAt || 0) < DAY) return; const t = await address(); if (t && t !== slot.token) await save(t); else await st.saveLocal({ pushAt: Date.now() }); } catch (e) { console.warn('알림 주소 확인', e); }
});
// 알림을 눌러 열었을 때: 알림을 켜 둔 엄마 폰에서만 신청 목록을 바로 연다
export const mayOpen = () => !!st.local.push && cloud.signedIn();