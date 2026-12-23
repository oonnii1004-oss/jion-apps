// 가나로 적힌 일본 이름을 한글로 읽는다: ロクデナシ → 로쿠데나시. 한글로 적은 이름과 같은지 볼 때만 쓴다
const T = 'ア아イ이ウ우エ에オ오カ카キ키ク쿠ケ케コ코ガ가ギ기グ구ゲ게ゴ고サ사シ시ス스セ세ソ소ザ자ジ지ズ즈ゼ제ゾ조タ타チ치ツ츠テ테ト토ダ다ヂ지ヅ즈デ데ド도ナ나ニ니ヌ누ネ네ノ노ハ하ヒ히フ후ヘ헤ホ호バ바ビ비ブ부ベ베ボ보パ파ピ피プ푸ペ페ポ포マ마ミ미ム무メ메モ모ヤ야ユ유ヨ요ラ라リ리ル루レ레ロ로ワ와ヲ오ヴ부';
const M = {}; for (let i = 0; i < T.length; i += 2) M[T[i]] = T[i + 1];
const SMALL = { ャ: 2, ュ: 17, ョ: 12, ァ: 0, ィ: 20, ゥ: 13, ェ: 5, ォ: 8 }, B = 0xac00;
export function kanaKo(s) {
  let o = '';
  for (let c of (s || '').normalize('NFKC')) {
    if (c >= '\u3041' && c <= '\u3096') c = String.fromCharCode(c.charCodeAt(0) + 96);
    const p = o.length ? o.charCodeAt(o.length - 1) - B : -1, ok = p >= 0 && p < 11172;
    if (M[c]) o += M[c]; else if (c === 'ー' || c === '・') { if (c === '・') o += ' '; }
    else if (c === 'ン') o = ok && p % 28 === 0 ? o.slice(0, -1) + String.fromCharCode(B + p + 4) : o + '은';
    else if (c === 'ッ') { if (ok && p % 28 === 0) o = o.slice(0, -1) + String.fromCharCode(B + p + 19); }
    else if (c in SMALL) { if (ok) o = o.slice(0, -1) + String.fromCharCode(B + Math.floor(p / 588) * 588 + SMALL[c] * 28); }
    else if (/[\u4e00-\u9fff々]/.test(c)) return ''; else o += c;                       // 한자는 읽는 법을 알 수 없다
  }
  return o.trim();
}
// 가/카, 다/타, 바/파, 자/츠 같은 적는 법 차이는 같게 본다
const G = [0, 0, 1, 2, 2, 3, 4, 5, 5, 6, 6, 7, 8, 8, 8, 0, 2, 5, 9];
const loose = s => { let o = ''; for (const c of s.normalize('NFC')) { const p = c.charCodeAt(0) - B; if (p < 0 || p >= 11172) continue; const f = p % 28; o += String.fromCharCode(97 + G[Math.floor(p / 588)]) + Math.floor(p % 588 / 28) + (f === 19 ? '' : '.' + f) + '|'; } return o; };
export function sameSound(ko, ja) {
  if (!/[\u3040-\u30ff]/.test(ja || '') || !/[가-힣]/.test(ko || '')) return false;
  const a = ko.split(/[(),&/·[\]]/).map(loose).filter(x => x.split('|').length > 2);
  return (ja || '').split(/[(),&/[\]]/).some(x => { const r = loose(kanaKo(x)); return !!r && a.includes(r); });
}