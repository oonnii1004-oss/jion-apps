// 노래 찾기: 제목·가수 어디에 있든, 한 글자부터, 초성으로도 (ㅇㅇㅂ → 아이브)
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const TWO = { ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ' };   // 자판이 초성 두 개를 하나로 붙인 것
const MORE = { 8: [9, 10, 11], 13: [14, 15, 16], 18: [19] };      // 쓰는 중: 고 → 과·괘·괴, 구 → 궈·궤·귀, 그 → 긔
const cut = c => { const n = c.charCodeAt(0) - 0xAC00; return n >= 0 && n < 11172 ? [Math.floor(n / 588), Math.floor(n / 28) % 21, n % 28] : null; };
export const plain = s => [...String(s || '').normalize('NFC').toLowerCase()].filter(c => /[\p{L}\p{N}]/u.test(c));
const same = (q, t) => { if (q === t) return true; const a = cut(t); return !!a && CHO[a[0]] === q; };   // 초성 하나 = 그 초성으로 시작하는 글자
function tail(q, t, next) {                  // 마지막 글자는 쓰는 중일 수 있다: 아 → 안, 아입 → 아이브
  if (same(q, t)) return true; const a = cut(q), b = cut(t); if (!a || !b || a[0] !== b[0]) return false;
  if (!a[2]) return a[1] === b[1] || (MORE[a[1]] || []).includes(b[1]);
  if (a[1] !== b[1]) return false; const j = JONG[a[2]], n = next && cut(next), first = n && CHO[n[0]];
  if (!b[2]) return j === first;
  const two = TWO[j]; return !!two && JONG[b[2]] === two[0] && first === two[1];
}
export function match(query, text) {
  const q = plain([...String(query || '')].map(c => TWO[c] || c).join('')), t = plain(text); if (!q.length) return true;
  for (let i = 0; i + q.length <= t.length; i++) { let k = 0; while (k < q.length - 1 && same(q[k], t[i + k])) k++; if (k === q.length - 1 && tail(q[k], t[i + k], t[i + k + 1])) return true; }
  return false;
}
// 낱말을 띄어 쓰면 모두 맞는 곡 (아이브 either)
export const found = (query, s) => match(query, s.title) || match(query, s.artist) || String(query).trim().split(/\s+/).every(w => match(w, s.title) || match(w, s.artist));