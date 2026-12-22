// 지오월드 문장 엔진 — 17시제 × 능동/수동 × 평서/의문/부정
(function () {
  const H0 = 0xAC00;
  const dec = ch => { const c = ch.charCodeAt(0) - H0; if (c < 0 || c > 11171) return null; return { cho: Math.floor(c / 588), jung: Math.floor((c % 588) / 28), jong: c % 28 }; };
  const com = (cho, jung, jong) => String.fromCharCode(H0 + cho * 588 + jung * 28 + jong);
  const last = s => s[s.length - 1];
  const setJong = (s, j) => { const d = dec(last(s)); if (!d) return s; return s.slice(0, -1) + com(d.cho, d.jung, j); };
  const J = { G: 1, N: 4, L: 8, M: 16, B: 17, S: 19, SS: 20, NG: 21 };

  // ── 한국어 활용 ──
  function K(stem, ah, fOver) {
    const d = dec(last(stem)) || { jong: 0 };
    const kn = d.jong === J.L ? stem.slice(0, -1) + com(dec(last(stem)).cho, dec(last(stem)).jung, 0) + '는' : stem + '는';
    const kf = fOver || (d.jong === 0 ? setJong(stem, J.L) : d.jong === J.L ? stem : stem + '을');
    const pst = setJong(ah, J.SS);            // 가져왔
    const ka = ah + '야';                       // 가져와야
    const ji = stem + '지';
    const myeon = fOver ? setJong(fOver, 0) + '면' : (d.jong && d.jong !== J.L) ? stem + '으면' : stem + '면';
    const kni = d.jong === J.L ? setJong(stem, 0) + '니' : stem + '니';
    return { stem, kn, kf, pst, ka, ji, myeon, kni };
  }
  const topic = w => { const d = dec(last(w)); return w + (d && d.jong ? '은' : '는'); };

  function koSentence(subj, k, form, t) {
    const S = subj + ' ';
    if (form === 's') return S + [, k.stem + '다', k.kn + ' 중이다', k.pst + '다', k.kn + ' 중이었다', '방금 막 ' + k.pst + '다', k.pst + '었다',
      k.kf + ' 것이다', k.kf + ' 예정이다', k.kf + ' 거 같기도 하다', k.kf + ' 거 같기도 하다', k.kf + ' 거 같기도 하다',
      k.kf + ' 수 있다', k.kf + ' 수 있었다', '반드시 ' + k.ka + '만 한다', '반드시 ' + k.ka + '만 한다', '굳이 ' + k.kf + ' 필요 없다', k.kn + ' 게 좋겠다'][t] + '.';
    if (form === 'q') return S + [, k.kni, k.kn + ' 중이니', k.pst + '니', k.kn + ' 중이었니', '방금 막 ' + k.pst + '니', k.pst + '었니',
      k.kf + ' 거니', k.kf + ' 예정이니', k.kf + '까', k.kf + '까', k.kf + '까',
      k.kf + ' 수 있니', k.kf + ' 수 있었니', '반드시 ' + k.ka + ' 하니', '반드시 ' + k.ka + ' 하니', '굳이 ' + k.kf + ' 필요 없니', k.kn + ' 게 좋을까'][t] + '?';
    return S + [, k.ji + ' 않는다', k.kn + ' 중이 아니다', k.ji + ' 않았다', k.kn + ' 중이 아니었다', '아직 ' + k.ji + ' 않았다', k.ji + ' 않았었다',
      k.ji + ' 않을 것이다', k.kf + ' 예정이 아니다', k.ji + ' 않을 거 같기도 하다', k.ji + ' 않을 거 같기도 하다', k.ji + ' 않을 거 같기도 하다',
      k.kf + ' 수 없다', k.kf + ' 수 없었다', '절대 ' + k.myeon + ' 안 된다', '굳이 ' + k.kf + ' 필요 없다', '굳이 ' + k.kf + ' 필요 없다', k.ji + ' 않는 게 좋겠다'][t] + '.';
  }

  // ── 영어 활용 ──
  const DOUBLE = new Set(['put', 'cut', 'chop', 'hop', 'pat', 'tug', 'wrap', 'shop', 'stop', 'sit', 'run', 'swim', 'hug', 'plan']);
  const es = b => /(s|sh|ch|x|z|o)$/.test(b) ? b + 'es' : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ies' : b + 's';
  const ing = b => b.endsWith('ie') ? b.slice(0, -2) + 'ying' : (b.endsWith('e') && !b.endsWith('ee')) ? b.slice(0, -1) + 'ing' : DOUBLE.has(b) ? b + b[b.length - 1] + 'ing' : b + 'ing';

  // ── 발음 활용 ──
  function pIng(p, en) {
    const L = last(p), R = p.slice(0, -1), d = dec(L); if (!d) return p + '잉';
    if (d.jong === 0) {
      if (d.jung === 18) return R + com(d.cho, 20, 21);
      if (d.jung === 20 && [9, 12, 14].includes(d.cho)) return R + com(d.cho, 20, 21);
      if (d.jung === 4 && /r$/.test(en)) return p + '링';
      return p + '잉';
    }
    const base = R + com(d.cho, d.jung, 0);
    return ({ 8: p + '링', 21: p + '잉', 4: base + '닝', 16: base + '밍', 19: base + '팅', 1: base + '킹', 17: base + '핑' })[d.jong] || p + '잉';
  }
  function pS(p) {
    const d = dec(last(p)); if (!d) return p + '즈';
    if (d.jong === 0 && d.jung === 18 && [15, 16, 17].includes(d.cho)) return p + '스';
    if (d.jong === 0 && d.jung === 18 && [9, 12].includes(d.cho)) return p + '이즈';
    if ([1, 17, 19].includes(d.jong)) return p + '스';
    return p + '즈';
  }

  const SUBJ = [
    { en: 'I', ko: '나는', be: 'am', bep: 'was', hv: 'have', dd: 'do', s3: false },
    { en: 'You', ko: '너는', be: 'are', bep: 'were', hv: 'have', dd: 'do', s3: false },
    { en: 'He', ko: '그는', be: 'is', bep: 'was', hv: 'has', dd: 'does', s3: true },
    { en: 'She', ko: '그녀는', be: 'is', bep: 'was', hv: 'has', dd: 'does', s3: true },
    { en: 'We', ko: '우리는', be: 'are', bep: 'were', hv: 'have', dd: 'do', s3: false },
    { en: 'They', ko: '그들은', be: 'are', bep: 'were', hv: 'have', dd: 'do', s3: false }
  ];
  const MODALS = { 9: 'would', 10: 'may', 11: 'might', 12: 'can', 13: 'could', 14: 'must', 17: 'should' };
  const MNEG = { 9: "wouldn't", 10: 'may not', 11: 'might not', 12: "can't", 13: "couldn't", 14: 'must not', 17: "shouldn't" };
  const NEGBE = { am: 'am not', is: "isn't", are: "aren't", was: "wasn't", were: "weren't" };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const low = s => s === 'I' ? s : s[0].toLowerCase() + s.slice(1);

  // 능동: 주어 + 동사
  function enActive(sb, v, form, t) {
    const S = sb.en, s = low(S), b = v.base, V3 = sb.s3 ? v.s : b, P = v.past, PP = v.pp, G = v.ing;
    const be = sb.be, bep = sb.bep, hv = sb.hv, dd = sb.dd;
    if (form === 's') return ({
      1: `${S} ${V3}.`, 2: `${S} ${be} ${G}.`, 3: `${S} ${P}.`, 4: `${S} ${bep} ${G}.`, 5: `${S} ${hv} ${PP}.`, 6: `${S} had ${PP}.`,
      7: `${S} will ${b}.`, 8: `${S} ${be} going to ${b}.`, 15: `${S} ${hv} to ${b}.`, 16: `${S} ${dd === 'does' ? "doesn't" : "don't"} have to ${b}.`
    })[t] || `${S} ${MODALS[t]} ${b}.`;
    if (form === 'q') return ({
      1: `${cap(dd)} ${s} ${b}?`, 2: `${cap(be)} ${s} ${G}?`, 3: `Did ${s} ${b}?`, 4: `${cap(bep)} ${s} ${G}?`, 5: `${cap(hv)} ${s} ${PP}?`, 6: `Had ${s} ${PP}?`,
      7: `Will ${s} ${b}?`, 8: `${cap(be)} ${s} going to ${b}?`, 15: `${cap(dd)} ${s} have to ${b}?`, 16: `${dd === 'does' ? "Doesn't" : "Don't"} ${s} have to ${b}?`
    })[t] || `${cap(MODALS[t])} ${s} ${b}?`;
    const dn = dd === 'does' ? "doesn't" : "don't";
    return ({
      1: `${S} ${dn} ${b}.`, 2: `${S} ${NEGBE[be]} ${G}.`, 3: `${S} didn't ${b}.`, 4: `${S} ${NEGBE[bep]} ${G}.`, 5: `${S} ${hv === 'has' ? "hasn't" : "haven't"} ${PP}.`, 6: `${S} hadn't ${PP}.`,
      7: `${S} won't ${b}.`, 8: `${S} ${NEGBE[be]} going to ${b}.`, 15: `${S} ${dn} have to ${b}.`, 16: `${S} ${dn} have to ${b}.`
    })[t] || `${S} ${MNEG[t]} ${b}.`;
  }

  // 수동: 주어(사물) + be + 과거분사
  function enPassive(v, form, t) {
    const N = v.N, n = low(N), pl = v.pl, PP = v.pp;
    const be = pl ? 'are' : 'is', bep = pl ? 'were' : 'was', hv = pl ? 'have' : 'has', dd = pl ? 'do' : 'does';
    if (form === 's') return ({
      1: `${N} ${be} ${PP}.`, 2: `${N} ${be} being ${PP}.`, 3: `${N} ${bep} ${PP}.`, 4: `${N} ${bep} being ${PP}.`, 5: `${N} ${hv} been ${PP}.`, 6: `${N} had been ${PP}.`,
      7: `${N} will be ${PP}.`, 8: `${N} ${be} going to be ${PP}.`, 15: `${N} ${hv} to be ${PP}.`, 16: `${N} ${pl ? "don't" : "doesn't"} have to be ${PP}.`
    })[t] || `${N} ${MODALS[t]} be ${PP}.`;
    if (form === 'q') return ({
      1: `${cap(be)} ${n} ${PP}?`, 2: `${cap(be)} ${n} being ${PP}?`, 3: `${cap(bep)} ${n} ${PP}?`, 4: `${cap(bep)} ${n} being ${PP}?`, 5: `${cap(hv)} ${n} been ${PP}?`, 6: `Had ${n} been ${PP}?`,
      7: `Will ${n} be ${PP}?`, 8: `${cap(be)} ${n} going to be ${PP}?`, 15: `${cap(dd)} ${n} have to be ${PP}?`, 16: `${pl ? "Don't" : "Doesn't"} ${n} have to be ${PP}?`
    })[t] || `${cap(MODALS[t])} ${n} be ${PP}?`;
    const dn = pl ? "don't" : "doesn't";
    return ({
      1: `${N} ${NEGBE[be]} ${PP}.`, 2: `${N} ${NEGBE[be]} being ${PP}.`, 3: `${N} ${NEGBE[bep]} ${PP}.`, 4: `${N} ${NEGBE[bep]} being ${PP}.`, 5: `${N} ${pl ? "haven't" : "hasn't"} been ${PP}.`, 6: `${N} hadn't been ${PP}.`,
      7: `${N} won't be ${PP}.`, 8: `${N} ${NEGBE[be]} going to be ${PP}.`, 15: `${N} ${dn} have to be ${PP}.`, 16: `${N} ${dn} have to be ${PP}.`
    })[t] || `${N} ${MNEG[t]} be ${PP}.`;
  }

  // ── 동사 목록 ──
  const CI = {}; window.CURR.forEach((c, i) => CI[c.id] = i);
  const VERBS = window.VERB_SRC.trim().split('\n').map((line, i) => {
    const f = line.split('|');
    const v = {
      i, book: f[0], bi: CI[f[0]], base: f[1], past: f[2], pp: f[3], kStem: f[4], kAh: f[5], kF: f[6] || null,
      pb: f[7], pp_: f[8], ppp: f[9], N: f[10] || null, Nko: f[11] || '', pl: f[12] === '1', Npron: f[13] || '', pkStem: f[14] || '', pkAh: f[15] || '', bld: f[16] || ''
    };
    v.s = es(v.base); v.ing = ing(v.base);
    v.pron = { [v.base]: v.pb, [v.s]: pS(v.pb), [v.past]: v.pp_, [v.pp]: v.ppp, [v.ing]: pIng(v.pb, v.base) };
    v.k = K(v.kStem, v.kAh, v.kF);
    if (v.N) {
      v.pk = K(v.pkStem, v.pkAh, null);
      const a = v.N.split(' '), b = v.Npron.split(' ');
      v.npron = {}; a.forEach((w, j) => v.npron[w.toLowerCase()] = b[j] || '');
    }
    v.sb = SUBJ[i % SUBJ.length];
    return v;
  });
  const VBY = {}; VERBS.forEach(v => VBY[v.base] = v);

  function pronOf(en, v) {
    return en.replace(/[.?!,]/g, '').split(' ').map(w => {
      const lw = w.toLowerCase();
      return window.PRON[lw] || v.pron[lw] || (v.npron && v.npron[lw]) || w;
    }).join(' ');
  }

  // id = 동사|a(능동)/p(수동)|s/q/n|시제
  function make(v, voice, form, t) {
    let en, ko;
    if (voice === 'a') { en = enActive(v.sb, v, form, t); ko = koSentence(v.sb.ko, v.k, form, t); }
    else { en = enPassive(v, form, t); ko = koSentence(topic(v.Nko), v.pk, form, t); }
    return { id: `${v.base}|${voice}|${form}|${t}`, v, voice, form, t, en, ko, pron: pronOf(en, v) };
  }
  function byId(id) { const [b, voice, form, t] = id.split('|'); return make(VBY[b], voice, form, +t); }

  // ── 진도에 따른 열림 규칙 (책 순서 그대로) ──
  const R = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  function passiveT(cur) {
    if (cur < CI['B-1']) return [];
    if (cur < CI['B-6']) return [1];
    if (cur < CI['B-11']) return R(1, 4);
    if (cur < CI['B-12']) return R(1, 8);
    if (cur < CI['B-13']) return R(1, 11);
    if (cur < CI['B-14']) return R(1, 14);
    return R(1, 17);
  }
  function questionT(cur) {
    if (cur < CI['C-1']) return [];
    if (cur >= CI['D-1']) return R(1, 17);
    const k = cur - CI['C-1'] + 1; // C-k
    if (k <= 9) return R(1, k);
    return { 10: R(1, 11), 11: R(1, 13), 12: R(1, 15), 13: R(1, 17) }[k];
  }
  // 이 문장이 지금 열려 있나?
  function isOpen(voice, form, t, st) {
    if (form === 'n' && t === 16) return false; // 16번 부정은 평서문과 같은 문장
    const cur = st.cur;
    if (voice === 'a') {
      if (form === 's') return true;
      if (form === 'q') return questionT(cur).includes(t);
      return !!st.opt.neg;
    }
    if (!passiveT(cur).includes(t)) return false;
    if (form === 's') return true;
    return !!st.opt.pqn;
  }
  function verbsOpen(st) { return VERBS.filter(v => v.bi <= st.cur); }
  function sentencesOf(v, st, openOnly = true) {
    const out = [];
    for (const voice of ['a', 'p']) {
      if (voice === 'p' && !v.N) continue;
      for (const form of ['s', 'q', 'n']) for (let t = 1; t <= 17; t++) {
        if (!openOnly || isOpen(voice, form, t, st)) out.push(`${v.base}|${voice}|${form}|${t}`);
      }
    }
    return out;
  }

  // ── 말하기 채점 ──
  const CONTR = { "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not', "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not', "won't": 'will not', "wouldn't": 'would not', "can't": 'can not', cannot: 'can not', "couldn't": 'could not', "shouldn't": 'should not', "i'm": 'i am', "it's": 'it is', "you're": 'you are', "we're": 'we are', "they're": 'they are', "he's": 'he is', "she's": 'she is', gonna: 'going to', "mustn't": 'must not' };
  Object.keys(CONTR).forEach(k => { if (k.includes("'")) CONTR[k.replace("'", '')] = CONTR[k]; });
  delete CONTR.its; delete CONTR.wont; CONTR.wont = 'will not';
  const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const norm = s => s.toLowerCase().replace(/[’`]/g, "'").replace(/\b(\d{1,2})\b/g, (m, n) => ' ' + (NUMW[+n] || n) + ' ').replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean).map(w => CONTR[w] || w).join(' ').split(' ').filter(Boolean);
  // 🗣 말하기 너그럽게: 이름은 인식기가 못 적으니 아무 말이나 OK(문장에 다른 단어가 있을 때만) · 아이 발음 자음(r/l · f/p · v/b · th/t · z/s)만 같게 봐요
  //    모음·어미는 그대로 비교해요 → sing/sang · play/played 같은 시제는 정확히 말해야 통과
  const NAMES = new Set(['jio', 'mia', 'sparky', 'ruby', 'tutu', 'coco', 'luna', 'leo', 'sophie', 'jenny', 'bella', 'sam', 'oliver', 'emma', 'rungji']);
  const addNames = l => (l || []).forEach(n => n && NAMES.add(String(n).toLowerCase()));
  const snd = w => w.replace(/ph/g, 'f').replace(/th/g, 't').replace(/ck|q|c(?=[aou])/g, 'k').replace(/r/g, 'l').replace(/f/g, 'p').replace(/v/g, 'b').replace(/z/g, 's').replace(/(.)\1+/g, '$1');
  let WILD = true;
  function eqW(h, t) {   // h 들린 단어 · t 원래 단어
    if (h === t) return true; if (WILD && NAMES.has(t)) return true;
    return t.length >= 3 && snd(h) === snd(t);
  }
  function score(said, target) {
    const a = norm(said), b = norm(target); WILD = b.some(w => !NAMES.has(w));
    const m = a.length, n = b.length; if (!n) return 0;
    const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (eqW(a[i - 1], b[j - 1]) ? 0 : 1));
    return 1 - d[m][n] / Math.max(m, n);
  }

  // 엄격 채점: 단어가 모두 같아야 통과. 틀린 단어 위치도 알려줌
  function strict(said, target) {
    const a = norm(said), b = norm(target); WILD = b.some(w => !NAMES.has(w));
    const ok = a.length === b.length && a.every((w, i) => eqW(w, b[i]));
    // 목표 문장 단어 중 들린 말에 순서대로 맞은 것 표시 (LCS)
    const m = a.length, n = b.length, L = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) L[i][j] = eqW(a[i], b[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const hit = Array(n).fill(false); let i = 0, j = 0;
    while (i < m && j < n) { if (eqW(a[i], b[j])) { hit[j] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    return { ok, hit, words: b };
  }
  window.ENG = { eqW, addNames, strict, norm, VERBS, VBY, make, byId, isOpen, verbsOpen, sentencesOf, passiveT, questionT, score, CI, SUBJ };
})();
