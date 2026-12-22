// 지오뮤직 전용 Firebase 연결 (로그인 · 기록 · 노래 파일). 기존 앱들의 Firebase 에는 연결하지 않는다.
import { get, put, del } from './store.js';
import { emit } from './util.js';
const C = window.JIOMUSIC_CONFIG || {};
const E = Object.assign({ auth: 'https://identitytoolkit.googleapis.com', token: 'https://securetoken.googleapis.com', storage: 'https://firebasestorage.googleapis.com' }, C.endpoints);
const ROOT = 'jiomusic';
export const configured = () => !!(C.apiKey && C.databaseURL && C.storageBucket);

let auth = null, idToken = '', exp = 0, refreshing = null;
export const signedIn = () => !!auth;
export let stopAt = 0;                     // 결제가 끊겨 노래 창고가 멈춘 것을 처음 본 때 (0 = 정상)
export async function init() { auth = (await get('kv', 'auth')) || null; stopAt = (await get('kv', 'stop')) || 0; }
// 결제 계정이 끊기면 Google 이 402, 또는 결제 이야기가 담긴 403 으로 답한다. 규칙에 막힌 403 과 구별한다.
const isStop = r => r.status === 402 || (r.status === 403 && /billing|spark|UserProjectAccountProblem/i.test(typeof r.body === 'string' ? r.body : ''));
async function setStop(v) { const n = v ? stopAt || Date.now() : 0; if (n === stopAt) return; stopAt = n; await put('kv', 'stop', n); emit('stop'); }

export class NetError extends Error {}
async function req(url, opt = {}, ms = 20000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(url, { ...opt, signal: c.signal, cache: 'no-store', referrerPolicy: 'strict-origin-when-cross-origin' });
    const body = opt.binary && r.ok ? await r.arrayBuffer() : await r.text();
    return { ok: r.ok, status: r.status, body, json() { try { return JSON.parse(body); } catch { return null; } } };
  } catch (e) { throw new NetError('인터넷 연결을 확인해 주세요'); } finally { clearTimeout(t); }
}

export async function signIn(email, password) {
  const r = await req(`${E.auth}/v1/accounts:signInWithPassword?key=${C.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
  const j = r.json() || {};
  if (!r.ok) {
    const m = (j.error && j.error.message) || '';
    throw new Error(/TOO_MANY/.test(m) ? '여러 번 틀려서 잠시 막혔어요. 조금 뒤에 다시 해 주세요.' : /INVALID|NOT_FOUND|MISSING/.test(m) && !/API/.test(m) ? '이메일이나 비밀번호가 맞지 않아요.' : '연결하지 못했어요. (' + (m || r.status) + ')');
  }
  auth = { refresh: j.refreshToken, uid: j.localId }; idToken = j.idToken; exp = Date.now() + (+j.expiresIn - 120) * 1000;
  await put('kv', 'auth', auth); emit('auth');
}
export async function signOut() { auth = null; idToken = ''; await del('kv', 'auth'); emit('auth'); }

async function token(force) {
  if (!auth) throw new Error('로그인이 필요해요');
  if (idToken && !force && Date.now() < exp) return idToken;
  return refreshing || (refreshing = (async () => {
    const r = await req(`${E.token}/v1/token?key=${C.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(auth.refresh) });
    const j = r.json() || {};
    if (!r.ok) {
      if (r.status === 400 && /TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(JSON.stringify(j))) await signOut();   // 저장된 노래와 기록은 그대로 둔다
      throw new Error('다시 연결해야 해요');
    }
    idToken = j.id_token; exp = Date.now() + (+j.expires_in - 120) * 1000;
    if (j.refresh_token !== auth.refresh) { auth = { ...auth, refresh: j.refresh_token }; await put('kv', 'auth', auth); }
    return idToken;
  })().finally(() => { refreshing = null; }));
}

export async function rtdb(path, { method = 'GET', body, query = '' } = {}) {
  for (let i = 0; ; i++) {
    const t = await token(i > 0);
    const r = await req(`${C.databaseURL.replace(/\/$/, '')}/${ROOT}/${path}.json?auth=${encodeURIComponent(t)}${query}`, { method, body: body === undefined ? undefined : JSON.stringify(body) });
    if (r.status === 401 && i === 0) continue;
    if (!r.ok) { const e = new Error('기록 저장소 오류 ' + r.status); e.status = r.status; if (isStop(r)) { e.stop = true; await setStop(true); } throw e; }
    return r.json();
  }
}
const obj = p => encodeURIComponent(ROOT + '/' + p);
async function file(url, opt, ms) {
  for (let i = 0; ; i++) {
    const t = await token(i > 0);
    const r = await req(url, { ...opt, headers: { ...(opt.headers || {}), Authorization: 'Firebase ' + t } }, ms);
    if (r.status === 401 && i === 0) continue;
    if (!r.ok) { const e = new Error(isStop(r) ? '노래 창고가 멈췄어요' : '파일 창고 오류 ' + r.status); e.status = r.status; if (isStop(r)) { e.stop = true; await setStop(true); } throw e; }
    if (stopAt) await setStop(false);
    return r;
  }
}
export const download = async p => (await file(`${E.storage}/v0/b/${C.storageBucket}/o/${obj(p)}?alt=media`, { binary: true }, 180000)).body;
export const upload = (p, data, type) => file(`${E.storage}/v0/b/${C.storageBucket}/o?uploadType=media&name=${obj(p)}`, { method: 'POST', headers: { 'Content-Type': type }, body: data }, 300000);
export const remove = p => file(`${E.storage}/v0/b/${C.storageBucket}/o/${obj(p)}`, { method: 'DELETE' }).catch(e => { if (e.status !== 404) throw e; });
// 엄마 모드를 열 때 노래 창고가 일하는지 살짝 물어본다. 없는 파일을 물어서 '없어요(404)'가 오면 정상이다.
export async function checkStore() {
  if (!configured() || !auth || !navigator.onLine) return !!stopAt;
  try {
    const t = await token(), r = await req(`${E.storage}/v0/b/${C.storageBucket}/o/${obj('audio/_check.mp3')}`, { headers: { Authorization: 'Firebase ' + t } }, 15000);
    if (isStop(r)) await setStop(true); else if (r.ok || r.status === 404) await setStop(false);
  } catch {}
  return !!stopAt;
}
