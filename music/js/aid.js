// 소리 지문으로 노래 알아내기: AcoustID (개인용 무료). 보내는 것은 지문(숫자)과 곡 길이뿐이고, 노래 파일은 보내지 않는다.
// 앱 열쇠(APP)는 공개돼도 되는 열쇠라 여기에 적는다. 비어 있으면 이 단계는 건너뛴다.
// 개인 열쇠는 여기에 적지 않는다: 엄마가 설정에서 넣으면 가족만 보는 서버(settings/aid)에 둔다. 2027-01-01 부터는 찾기에도 꼭 필요하다.
import * as st from './store.js';
export const APP = 'vDLHUOdMT5';
const API = 'https://api.acoustid.org/v2/lookup';
export const keys = () => ({ app: APP, user: st.setting('aid', '') || '' });

let turn = Promise.resolve(), last = 0;             // 1초에 3번까지만 물어볼 수 있어서 0.5초씩 띄운다
async function post(body) {
  await (turn = turn.then(async () => { const w = last + 500 - Date.now(); if (w > 0) await new Promise(r => setTimeout(r, w)); last = Date.now(); }));
  const r = await fetch(API, { method: 'POST', body: new URLSearchParams({ format: 'json', ...body }), signal: AbortSignal.timeout(10000), credentials: 'omit', referrerPolicy: 'no-referrer' });
  const d = await r.json(); if (d.status !== 'ok') throw Object.assign(new Error('AcoustID ' + ((d.error || {}).message || r.status)), { code: (d.error || {}).code }); return d;
}
// 비슷한 정도 0.8 넘고, 길이가 10초 안으로 맞는 것 중에 여러 사람이 올린 이름을 고른다
export function best(d, dur) {
  const l = []; for (const r of d.results || []) if (r.score >= .8) for (const x of r.recordings || []) { const a = (x.artists || []).map(a => a.name + (a.joinphrase || '')).join('').trim(); if (x.title && a && !(x.duration && Math.abs(x.duration - dur) > 10)) l.push({ title: x.title, artist: a, score: r.score, n: x.sources || 0 }); }
  return l.sort((a, b) => b.n - a.n || b.score - a.score)[0] || null;
}
export async function ask(print, dur, k = keys()) {
  if (!k.app || !print) return null;
  return best(await post({ client: k.app, ...(k.user ? { user: k.user } : {}), duration: String(Math.round(dur)), fingerprint: print, meta: 'recordings sources' }), dur);
}
