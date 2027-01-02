/* 지오야 도장깨자 — 공통 로직 (지오 화면 index.html · 엄마 리모컨 remote.html 공용)
   저장 위치: Firebase 창고의 'dojang' 서랍만 사용한다. 다른 서랍(jion 등)은 절대 읽거나 쓰지 않는다. */
const DJ_DB = 'https://jio-world-4f01a-default-rtdb.asia-southeast1.firebasedatabase.app/dojang/';
const DJ_CODE_KEY = 'dojang_code';

/* ---------- 날짜 ---------- */
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const kdate = k => { const [a, b, c] = k.split('-').map(Number); return new Date(a, b - 1, c); };
const today = () => dkey(new Date());
const addD = (k, n) => { const d = kdate(k); d.setDate(d.getDate() + n); return dkey(d); };
const dow = k => kdate(k).getDay();
const isWE = k => dow(k) === 0 || dow(k) === 6;
const diffD = (a, b) => Math.round((kdate(b) - kdate(a)) / 864e5);
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const fmtMD = k => { const d = kdate(k); return `${d.getMonth() + 1}/${d.getDate()}`; };
const fmtLong = k => { const d = kdate(k); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`; };
const monOf = k => addD(k, -((dow(k) + 6) % 7));

/* ---------- 기간 ---------- */
const START = '2026-12-07';          // 도장깨자 시작 (월)
const VAC_START = '2027-01-07';      // 겨울방학 첫날 (1/6은 등교·방학식이라 학기 수요일 그대로, 2027-01-02 엄마 확인)
const VAC_END = '2027-03-01';        // 개학 전날
const MATH_DAILY = '2027-01-07';     // 단꿈e 수학 매일 시작
const HK_START = '2027-01-07';       // 한능검 큰별쌤 강의 시작 (주 4회 월·화·목·금 하루 1강 — 수요일은 숨 쉬는 날, 2027-01-02)
const CHUBI_START = '2027-02-11';    // 추비독 녹화본 시작 (첫 숙제 앞부분 2/11 목 → 첫 강의 2/13 토) — 토요일 주1회 (2026-12-26: 한능검 강의 뒤로 옮김)
const CHUBI_END = '2027-02-27';      // 방학 마지막 추비독 강의일 (토)
const isVac = k => k >= VAC_START && k <= VAC_END;
const isWD = k => !isWE(k);
/* 설 연휴: 그날 할 칸만 (2026-12-21 엄마가 정함) · 2/8부터는 계획대로 */
const HOLI = { '2027-02-06': ['tc', 'ds2', 'urk', 'ani', 'hjd'], '2027-02-07': ['tc', 'ani', 'hjd', 'urk'] };   /* 2/7 으랏차차는 2027-01-02 엄마가 더함 */
const kickDay = k => isVac(k) && [1, 3, 4, 5].includes(dow(k));   // 방학 킥복싱: 월·수·목·금 15:20

/* ---------- 방학 시간표 (2026-12-26 확정) — 전부 방학 날짜에만 걸림, 지난 날 계획은 그대로 ---------- */
const HJ_START = '2027-01-16';       // 한자 어휘 4B: 2/10까지 수·토, 2/15부터 월·수·금 (2027-01-02 엄마 확정, 1/15 점검에서 평일 황금 도장 3개 이하면 1/23로)
const GC_START = '2027-02-15';       // 한능검 강의(2/12 완강) 뒤: 시대별 기출 시작 (2027-01-02, 이전 2/8)
/* 온리원 5학년 1학기 예습 시간표(엄마가 올린 사진, 수학은 단꿈수학이 있어 뺌): 1/4~2/12 · 2/8·9·15는 자율 학습이라 없음
   2/16부터 본과정 — 시간표가 바뀌면 사진 보고 여기를 고침 (그때까지 하루 두 과목으로 잡아 둠) · 첫 과목은 영어 뒤 점심 전, 둘째 과목은 한능검 뒤 */
const OO_FROM = '2027-01-04', OO_MAIN = '2027-02-16';
const OO_SUBJ = { '2027-01-04': ['국어'], '2027-01-05': ['사회'], '2027-01-06': ['국어'], '2027-01-07': ['과학'], '2027-01-08': ['국어', '마스터'], '2027-01-11': ['영어'], '2027-01-12': ['사회'], '2027-01-13': ['국어'], '2027-01-14': ['과학'], '2027-01-15': ['국어', '영어'], '2027-01-18': ['과학'], '2027-01-19': ['사회'], '2027-01-20': ['국어'], '2027-01-21': ['과학'], '2027-01-22': ['국어', '마스터'], '2027-01-25': ['영어'], '2027-01-26': ['사회'], '2027-01-27': ['국어'], '2027-01-28': ['과학'], '2027-01-29': ['국어', '영어'], '2027-02-01': ['과학'], '2027-02-02': ['사회'], '2027-02-03': ['국어'], '2027-02-04': ['과학'], '2027-02-05': ['국어', '마스터'], '2027-02-10': ['영어'], '2027-02-11': ['사회'], '2027-02-12': ['국어', '영어'] };
const ooSub = k => k < OO_FROM || k > VAC_END ? null : k >= OO_MAIN ? (isWD(k) ? ['첫째 과목', '둘째 과목'] : []) : OO_SUBJ[k] || [];
const SCI_START = '2027-02-14';      // 단꿈과학 시작 (일) — 1월 정주연 특강 3주와 설이 지난 뒤, 길게 안 끊기게
const chubiSat = k => k >= CHUBI_START && k <= CHUBI_END && dow(k) === 6;
const chubiHw = k => chubiSat(addD(k, 1)) || chubiSat(addD(k, 2));   /* 추비독 숙제 날(목·금)은 연산·도형 쉼 */
/* 선거 준비: 2/15~2/26 월수금은 글쓰기 시간을 쓰고, 2/27~3/1은 5분 연습 (내용은 엄마가 따로 정함) */
const elWr = k => k >= '2027-02-15' && k <= '2027-02-26' && [1, 3, 5].includes(dow(k));
const elDay = k => elWr(k) || (k >= '2027-02-27' && k <= VAC_END);
/* 끄적끄적 글쓰기: 월·수에 쓸 글 (금요일은 고쳐 쓰기) */
const wrFix = k => dow(k) === 5 && !WR_TITLE[k];   /* 고쳐 쓰는 금요일 (첫 주 1/8은 새로 쓰는 날) */
/* 직접 읽은 책으로만 씀 — 단꿈독서는 강의라 글감에서 뺌, 한 책으로 세 번까지 (2027-01-02 엄마 확정) */
const WR_TITLE = { '2027-01-08': ['독후감 첫단추', '허클베리 핀의 모험'], '2027-01-11': ['독후감 첫단추', '허클베리 핀의 모험 · 다른 장면'], '2027-01-13': ['독후감 첫단추', '마당을 나온 암탉'], '2027-01-18': ['독후감 첫단추', '마당을 나온 암탉 · 다른 장면'], '2027-01-20': ['독후감 첫단추', '마당을 나온 암탉 · 또 다른 장면'], '2027-01-25': ['독후감 첫단추', '푸른 사자 와니니'], '2027-01-27': ['독후감 첫단추', '푸른 사자 와니니 · 다른 장면'], '2027-02-01': ['독후감 첫단추', '푸른 사자 와니니 · 또 다른 장면'], '2027-02-03': ['독후감 첫단추', '지오가 고른 명작'], '2027-02-08': ['독후감 첫단추', '지오가 고른 명작 · 다른 장면'], '2027-02-10': ['독후감 첫단추', '지오가 고른 명작 · 또 다른 장면'], '2027-03-01': ['독후감 첫단추', '새로 고른 명작'] };
const BK_OF = k => k <= '2027-01-19' ? '마당을 나온 암탉' : k <= '2027-01-30' ? '푸른 사자 와니니' : k <= '2027-02-09' ? '지오가 고른 명작' : '새로 고른 명작';
/* 영어 원서: 팀샬롯 Junior A-01~A-17, 한 권에 이야기 다섯 편 */
const EN_TITLE = [["Butterfly, Lulu", "Wash my Hands", "Too many ants", "A sleepy dog", "Pizza's coming"], ["A kind Tiger", "3 Cicadas", "A Shy Rabbit", "Above The Sky", "1,2,3...50 Birds"], ["Like Superman", "Long Neck Giraffe", "Snail, Slow", "Hungry Earthworm", "My birthday"], ["Alligator, Huge", "Snowman, Snowy", "Unicorn, Smile", "Go to the Library", "Under the Sea"], ["Live on Chimney", "Tadpole, Luis", "Toothache", "Wanna be Red", "My Puppy"], ["I can count 11", "Crawl Crawl", "Lots of Monkeys", "BF, Rebecca", "Love You Most"], ["Add Yellow into Red", "Rain Rain Stop!", "Summer Santa", "Chick Runs Away", "Angry Cheetah"], ["Oink, Oink, Oink", "Thirsty Hippo", "Piggy Bank", "Brush my teeth", "Long, Long, Along"], ["Angry ugly", "8 Candles", "Where, Where, Where", "The Horse Neigh", "Speak English"], ["Upside Down", "Egg Yolk, White", "Some More", "A Dragon Fly", "Corn, Corn, Corn"], ["Parrot, Talky", "Melting Melting", "Move Move Move!", "Hedgehog Family", "Playful Wind"], ["Birthday Party", "Caterpillar, Zee", "Please, Please", "Creepy house", "Hopping Bunny"], ["In The Morning", "Frog Jumps", "Forward Backward", "Jumping Rope!", "1 for 1 Dollar!"], ["Big or Small Shadow", "Super Humid!", "Hardworking Mr. Ant", "Rain All Day Long", "Evaporation"], ["A Quacking Duckling", "Catch 10 ladybugs", "Freezing cold Ice cube", "Do Myself", "Clean up! up! up!"], ["The Wavy Sea!", "The Reptile Fam!", "Sunset Time", "The hungry witch", "As fast as"], ["Hammer & nail", "Catch me if you can!", "A cave man", "The last cicada", "Fill them up!"]];
const EN_START = VAC_START, enOn = k => isVac(k) && k >= EN_START && isWD(k);
const enName = n => { const b = Math.floor((n - 1) / 5), i = (n - 1) % 5; return EN_TITLE[b] ? { no: `A-${pad(b + 1)} ${i + 1}편`, title: EN_TITLE[b][i] } : { no: '다음 책', title: '' }; };
/* 그날 영어가 읽는 날인지 쓰는 날인지: 실제로 한 기록을 따라감 — 읽기를 놓치면 다음 날이 읽는 날이 되고, 편을 건너뛰지 않음 */
function enInfo(s, k) {
  let rd = 0, wrt = 0, wkR = [];   /* 읽은 편 수 · 쓴 편 수 · 이번 주에 읽은 편 */
  for (let d = EN_START; ; d = addD(d, 1)) {
    if (dow(d) === 1) wkR = [];
    if (!enOn(d)) { if (d >= k) return null; continue; }
    const w = dow(d), mode = w === 5 ? 'chk' : [2, 4].includes(w) && wrt < rd ? 'wrt' : 'read';
    if (d === k) return { mode, n: mode === 'read' ? rd + 1 : rd, list: wkR.length ? wkR : rd ? [rd] : [1] };
    const did = d >= today() || (((s.days[d] || {}).c) || {}).en != null;
    if (did && mode === 'read') { rd++; wkR.push(rd); }
    if (did && mode === 'wrt') wrt = rd;
  }
}

/* ---------- 완결 대상 (줄 단위로 한 권씩) ---------- */
const ITEMS = {
  dg42: { id: 'dg42', name: '단꿈e 4-2', unit: '차시', total: 20, base: 3, target: '2027-01-20', note: true },
  jt: { id: 'jt', name: '정주연 방학 특강 5-1', unit: '차시', total: 12, base: 0, target: null, sub: '단원마다 개념강의 → 개념확인 2차시 · 그 단원 평일 강의 전 일요일 오전' },
  sci: { id: 'sci', name: '단꿈과학 과학 지식 편', unit: '차시', total: 10, base: 0, target: null, sub: '언어 5차시 → 구조 5차시 · 일요일 오전 (정주연 특강 없는 날)' },
  dg51: { id: 'dg51', name: '단꿈e 5-1', unit: '차시', total: 62, base: 0, target: null, note: true, sub: '단원마다 정승제 기본개념 → 정주연 심화 → 정승제 유형 Pick → 단원 평가 · 1단원은 정주연부터' },
  /* 원리셈 4-1 큰 수의 곱셈: 6주차 × 5일 = 30일 · 4주차 4일까지 함(12/13) → 12/10·12/12 기록 2일 + 그 전 17일 */
  w41: { id: 'w41', name: '원리셈 4-1 큰 수의 곱셈', unit: 'Day', total: 30, base: 16,   /* 12/13까지 4주 4일(19일째) = 16 + 12/10·12/12·12/13 (2026-12-21 바로잡음) */ target: '2026-12-30', from: '2026-12-10', sub: '4-1 뒷부분 마저 풀고 4-3 분수로' },
  w42: { id: 'w42', name: '원리셈 4-2 나눗셈', unit: 'Day', total: 28, base: 0, target: '2027-04-21' },
  /* 빨강연산 C4(초3 분수·소수 기초)는 4-3보다 앞 단계라 뺌 · from: 12/8에 푼 4-2 1 Day 기록이 그대로 남게 (2027-01-02) */
  w43: { id: 'w43', name: '원리셈 4-3 분수', unit: 'Day', total: 28, base: 0, target: '2027-02-21', from: '2027-01-02' },
  w44: { id: 'w44', name: '원리셈 4-4 소수', unit: 'Day', total: 28, base: 0, target: '2027-03-25', from: '2027-01-02' },
  rd3: { id: 'rd3', name: '빨강도형 D3', unit: '쪽', total: 95, base: 7,   /* 1호 마름모가 8쪽부터 */ target: null, step: 4, sub: 'D2 다음 책 · 하루 4쪽' },
  rd: { id: 'rd', name: '빨강도형 D2', unit: '쪽', total: 95, base: 17, target: '2027-01-26', step: 4, sub: '하루 4쪽 · 학기엔 주말, 방학엔 화·목·주말' },
  /* 1단계는 6번까지 이미 해서 7번부터 (2027-01-02 엄마) */
  mn: { id: 'mn', name: '미니논술 1단계 순한 맛', unit: '개', total: 50, base: 6, target: null, sub: '화·목 아침 독해 뒤 · 책 순서대로 주제 하나씩, 내 생각 + 이유 쓰기' },
  mn2: { id: 'mn2', name: '미니논술 2단계 달콤한 맛', unit: '개', total: 50, base: 0, target: null, sub: '51~100번 · 빙고판에서 골라 쓰고 번호 남기기' },
  /* 독해력자신감4는 사기 전이라 뺌 — 추후 결정 (2027-01-02 엄마) · 넣을 때: 여기에 36회로 되살리고 LINES dj의 items 끝에 'dj4' */
  /* 온리원 문제집 순서 (2027-01-02 엄마 확정): 4B → 한국사 독해 1 → (3월 시간표 때) 5A 주 2회 + 사회 자료 독해 5-1 주 2회
     5A 되살릴 때: wj5: { id: 'wj5', name: '완자 공부력 독해 5A', unit: '회', total: 20, base: 0, target: null } */
  wj4: { id: 'wj4', name: '완자 공부력 독해 4B', unit: '회', total: 21, base: 0, target: null, sub: '하루 1회 4쪽 · 20회 + 실력 확인' },
  hs1: { id: 'hs1', name: '완자 한국사 독해 시대편 1', unit: '회', total: 20, base: 0, target: null, sub: '하루 1회 4쪽 · 선사 시대부터 남북국까지' },
  dj3: { id: 'dj3', name: '독해력자신감3', unit: '회', total: 36, base: 2, target: '2027-01-16', sub: '독해기술 6회 + 독해적용 30회 · 기술 3회부터' },
  hk: { id: 'hk', name: '한능검 큰별쌤 22강', unit: '강', total: 22, base: 0, target: '2027-02-12', sub: '월·화·목·금 · 강의 듣고 → 당일 확인학습 · 채점·고치기' },
  ch2: { id: 'ch2', name: '추비독 2권', unit: '회차', total: 13, base: 5, target: null, sub: '6회차부터 · 강의 전 이틀에 숙제 나눠 풀기' },
  hj4b: { id: 'hj4b', name: '한자 어휘 4B', unit: '번', total: 25, base: 0, target: '2027-03-26', sub: '완자 공부력 · 하루 4쪽 (5일마다 정리 2쪽)' },
  dn2: { id: 'dn2', name: '단꿈논술 비밀 독후 노트', unit: '차시', total: 48, base: 28, target: null, sub: '단꿈독서 단원을 다 들은 다음 화요일 · 1차시 생각 펼치기 → 다음 화요일 2차시 독후감' },
  ds2: { id: 'ds2', name: '단꿈독서 고전명작 2', unit: '차시', total: 48, base: 21, target: null, sub: '24단원 × 2차시 · 토요일 1차시씩' },
  urk: { id: 'urk', name: '으랏차차 한국사', unit: '권', total: 67, base: 2, target: null, sub: '하루 1권 · 1~2월 매일(계획보다 밀렸을 때만 일요일도), 3월 금·토 · 남으면 5/28부터 이어서' },
  urw: { id: 'urw', name: '으랏차차 세계사', unit: '권', total: 50, base: 0, target: null, sub: '5/28부터 금·토 하루 1권' },
  ch3: { id: 'ch3', name: '추비독 3권', unit: '회차', total: null, base: 0, target: null, sub: '방학 동안 갈 수 있는 만큼 (무리하지 않기)' },
};
/* 단꿈독서 고전명작 2: 단원마다 1차시 설쌤의 강독(강의 2개) · 2차시 설쌤의 메시지(강의 1개+문제) */
const DS_TITLE = { 11: '80일간의 세계 일주', 12: '아라비안나이트', 13: '엄마 찾아 삼만 리', 14: '플랜더스의 개', 15: '사람은 무엇으로 사는가', 16: '왕자와 거지', 17: '소공녀', 18: '올리버 트위스트', 19: '15소년 표류기', 20: '지킬 박사와 하이드', 21: '오페라의 유령', 22: '몬테크리스토 백작', 23: '셜록 홈스 Ⅱ', 24: '아르센 뤼팽 Ⅱ' };
/* 큰별쌤 초등 한능검 강의 제목 */
const HK_TITLE = ['', '선사 시대의 생활 모습', '최초의 국가 고조선', '여러 나라의 성장', '삼국 시대 1', '삼국 시대 2', '남북국 시대', '고려의 탄생', '고려의 대외 항쟁', '고려의 경제·사회·문화', '조선의 탄생', '조선 전기의 사회와 문화', '임진왜란과 병자호란', '전란 이후의 정치', '전란 이후의 경제와 사회', '조선 후기 문화의 변화', '흥선 대원군의 정책과 개항', '임오군란~대한 제국', '국권 피탈과 국권 수호 운동', '일제의 식민 지배 정책', '일제 강점기 항일 운동', '광복~6·25 전쟁', '민주주의 발전과 통일 노력'];
/* 한자 어휘 4B: 25번 = 20일차 + 정리 4번 + 급수 시험 맛보기 */
/* 완자 공부력 독해 4B 차례 (엄마가 올린 사진, 2027-01-02) · 1회 8쪽, 4쪽씩 */
const WJ4_TITLE = ['', '즉석식, 어떻게 선택해야 할까?', '세계를 위해 일하는 NGO', '이런 명언 들어 봤니?', '빛의 마법', '정홍순 딸의 혼례 이야기', '고인돌을 아시나요?', '진짜? 가짜?', '나무의 꿈, 종이의 꿈', '뱅글뱅글, 어떤 팽이를 돌려 볼까?', '바보 의사 장기려', '공룡을 만나요', '공기의 몸속 여행', '우리말, 어떻게 쓰고 있을까?', '창경궁과 만나다', '대동여지도 속 우리나라', '다양한 대체 에너지', '태양계로 떠나자', '개미는 길을 어떻게 찾을까?', '올림픽은 어디에서 열릴까?', '좋은 숫자, 나쁜 숫자', '실력 확인'];
/* 완자 한국사 독해 시대편 1: 엄마가 올린 표의 주제 20개 · 1회 8쪽부터(엄마 확인), 하루 4쪽 */
const HS1_TITLE = ['', '구석기, 신석기, 청동기, 철기 시대', '우리 역사 최초의 국가, 고조선', '고조선의 발전과 사회 모습', '철기 시대의 여러 나라', '백제의 성립과 발전', '고구려의 성립과 발전', '신라의 성립과 발전', '가야 연맹의 성립과 발전', '삼국 사람들의 생활 모습', '삼국의 종교와 학문', '삼국의 과학과 기술', '삼국의 고분 문화', '삼국과 가야의 대외 교류', '수·당의 고구려 침입과 격퇴', '신라의 삼국 통일', '통일 신라의 통치 체제 정비', '통일 신라의 불교문화', '발해의 건국과 발전', '발해의 문화', '신라 말의 혼란과 후삼국의 성립'];
/* 완자 공부력 독해 5A 차례 (엄마가 올린 사진, 2027-01-02) */
const WJ5_TITLE = ['', '5월의 기념일', '몸과 마음이 자라는 사춘기', '스스로를 사랑해요', '상상력 다이어트', '화장의 역사', '소금과 설탕이 궁금해', '신기한 입체 그림', '옷차림 속 직업 이야기', '화산이 분출한다', '코르니유 영감의 비밀', '나라를 구한 백성들', '동물들이 집단을 이루는 이유', '욕심을 이용하면 사냥도 쉽다', '임금님은 일식이 걱정이야', '어린이 게임 중독, 문제야', '잘 쓰자! 신조어', '빛의 세계', '밤하늘의 보석, 별자리', '황금 씨앗을 지켜라', '왜 멸종했을까'];
const HJ_TITLE = ['', '01 改 고칠 개', '02 選 가릴 선', '03 着 붙을 착', '04 位 자리 위', '05 要 중요할 요', '01~05 독해·놀이 정리', '06 雨 비 우', '07 魚 물고기 어', '08 洗 씻을 세', '09 談 말씀 담', '10 電 번개 전', '06~10 독해·놀이 정리', '11 加 더할 가', '12 觀 볼 관', '13 比 견줄 비', '14 建 세울 건', '15 止 그칠 지', '11~15 독해·놀이 정리', '16 能 능할 능', '17 效 본받을 효', '18 必 반드시 필', '19 許 허락할 허', '20 完 완전할 완', '16~20 독해·놀이 정리', '급수 시험 맛보기'];
/* 단꿈e 5-1 순서 (2026-12-21 엄마가 보낸 목록) — [단원, 선생님, 그 커리큘럼의 차시, 내용, 교재쪽]
   단원마다 정승제 기본개념 → 정주연 심화 4차시 → 정승제 유형 Pick → 단원 평가 · 1단원은 정승제 기본개념을 이미 들어서 정주연부터 */
const DG51 = (() => {
  const J = (u, a) => [[u, '정주연', 1, 'Start 개념', a[0]], [u, '정주연', 2, 'Jump 유형(1)~(3)', a[1]], [u, '정주연', 3, 'Jump 유형(4)~(6)', a[2]], [u, '정주연', 4, 'Master 상위권', a[3]]];
  const B = (u, ts) => ts.map((t, i) => [u, '정승제', i + 1, t, '']);
  const P = (u, n0, k) => [...Array.from({ length: k }, (_, i) => [u, '정승제', n0 + i, `승제쌤's 유형 Pick (${i + 1})`, '']), [u, '정승제', n0 + k, '단원 평가', '']];
  return [null,
    ...J(1, ['6~9', '10~12', '13~15', '16~18']), ...P(1, 4, 2),
    ...B(2, ['약수와 배수', '공약수와 최대공약수', '공배수와 최소공배수']), ...J(2, ['20~23', '24~26', '27~29', '30~32']), ...P(2, 4, 2),
    ...B(3, ['두 양 사이의 관계', '대응 관계를 식으로 나타내기']), ...J(3, ['34~37', '38~40', '41~43', '44~46']), ...P(3, 3, 2),
    [0, '정승제', 0, '단꿈e 학업성취도 평가 (1~3단원)', ''],
    ...B(4, ['크기가 같은 분수', '약분과 통분', '분수의 크기 비교, 분수와 소수의 크기 비교']), ...J(4, ['48~51', '52~54', '55~57', '58~60']), ...P(4, 4, 2),
    ...B(5, ['진분수의 덧셈', '대분수의 덧셈', '진분수의 뺄셈, 대분수의 뺄셈 (1)', '대분수의 뺄셈 (2)']), ...J(5, ['62~65', '66~68', '69~71', '72~74']), ...P(5, 5, 2),
    ...B(6, ['다각형의 둘레', '직사각형의 넓이, 넓이의 단위', '평행사변형의 넓이, 삼각형의 넓이', '마름모의 넓이, 사다리꼴의 넓이']), ...J(6, ['76~79', '80~82', '83~85', '86~88']), ...P(6, 5, 3),
    [0, '정승제', 0, '단꿈e 학업성취도 평가 (4~6단원)', ''], [0, '정승제', 0, '단꿈e 총괄평가', '']];
})();
/* 차시 이름: 5-1은 '1단원 · 정주연 2차시', 나머지는 'n차시' */
const dg51What = n => { const e = DG51[n]; if (!e) return `${n}차시`; return e[0] ? `${e[0]}단원 · ${e[1]} ${e[2]}차시` : e[3].replace('단꿈e ', ''); };
const dg51Sub = n => { const e = DG51[n]; if (!e) return ''; return (e[0] ? e[3] : '') + (e[4] ? ` · 교재 p.${e[4]}` : ''); };
/* 단원평가·성취도 평가 차시: 단꿈노트 1회독 칸을 만들지 않음 · 4-2는 앱 차시 번호 기준 (8 = 12/21 2학기 성취도 평가 1~3단원) */
const DG42_TEST = { 8: '2학기 성취도 평가 (1~3단원)' };
/* 4-2 남은 강의 (2026-12-21 엄마가 보낸 목록) — 앱 차시 9~20 = [단원, 단원 이름, 그 단원의 차시, 내용, 강의 수, 문제 수]
   5단원 사각형은 다시 듣지 않음 (분수의 덧셈과 뺄셈·삼각형·사각형 빼고 다시 듣기로 정함) */
const DG42 = { 9: [6, '꺾은선그래프', 1, '꺾은선그래프 알아보기', 1, 9], 10: [6, '꺾은선그래프', 2, '꺾은선그래프 나타내기', 1, 9],
  11: [6, '꺾은선그래프', 3, "승제쌤's 유형 Pick (1)", 4, 10], 12: [6, '꺾은선그래프', 4, "승제쌤's 유형 Pick (2)", 4, 10], 13: [6, '꺾은선그래프', 5, '단원 평가', 0, 3],
  14: [7, '다각형', 1, '다각형, 정다각형', 1, 9], 15: [7, '다각형', 2, '대각선, 모양 만들기와 채우기', 2, 9],
  16: [7, '다각형', 3, "승제쌤's 유형 Pick (1)", 4, 10], 17: [7, '다각형', 4, "승제쌤's 유형 Pick (2)", 4, 10], 18: [7, '다각형', 5, '단원 평가', 0, 3],
  19: [0, '', 1, '2학기 성취도 평가 (4~6단원)', 0, 1], 20: [0, '', 1, '2학기 총괄평가', 0, 1] };
const dg42What = n => { const e = DG42[n]; if (!e) return DG42_TEST[n] || `${n}차시`; return e[0] ? `${e[0]}단원 ${e[1]} · ${e[2]}차시` : e[3]; };
const dg42Sub = n => { const e = DG42[n]; if (!e) return ''; return (e[0] ? e[3] + ' · ' : '') + (e[4] ? `강의 ${e[4]}개, ` : '') + `문제 ${e[5]}개`; };
/* 단꿈노트 번호판 기본 문항 수 (모르면 20) */
const chQ = (id, ch) => id === 'dg42' && DG42[ch] ? DG42[ch][5] : 20;
const isTestCh = (id, ch) => (id === 'dg51' && /평가/.test((DG51[ch] || [])[3] || '')) || (id === 'dg42' && (!!DG42_TEST[ch] || /평가/.test((DG42[ch] || [])[3] || '')));
const chName = (id, ch) => id === 'dg51' ? dg51What(ch) : id === 'dg42' && (DG42[ch] || DG42_TEST[ch]) ? dg42What(ch) : `${ch}차시`;
const LINES = [
  /* 정주연 방학 특강: 단원마다 평일 단꿈수학 시작 전 일요일 오전에 2차시 (2026-12-31 엄마가 정함 · 방학 주말 단꿈e 쉼의 예외)
     3단원은 설(2/7)을 피해 1/31 · 5·6단원은 학기 시간표(1/25)를 짜면서 다시 맞춤 */
  { id: 'jtk', name: '수학 · 정주연 방학 특강', tag: '수학', items: ['jt'],
    amt: k => ({ '2027-01-17': 2, '2027-01-24': 2, '2027-01-31': 2, '2027-02-21': 2, '2027-03-07': 2, '2027-03-28': 2 })[k] || 0 },
  /* 단꿈과학(안현정 「과학책이 보인다」, OT는 이미 들음): 2/14부터 일요일 1차시 — 정주연 특강이 있는 일요일은 쉬고 뒤로 밀림(하루 강의 1개)
     못 들은 날도 다음 과학 일요일에 이어서, 몰지 않음 · 안 해도 −500 없음 (2027-01-01 엄마가 정함) */
  { id: 'sci', name: '과학 · 단꿈과학', tag: '과학', items: ['sci'], open: SCI_START,
    amt: k => k >= SCI_START && dow(k) === 0 && !HOLI[k] && !LINES.find(l => l.id === 'jtk').amt(k) ? 1 : 0 },
  { id: 'math', name: '수학 강의 · 단꿈e', tag: '수학', items: ['dg42', 'dg51'],
    amt: k => k < START ? 0 : k < MATH_DAILY ? ([1, 5].includes(dow(k)) ? 1 : 0) : (isWE(k) ? 0 : 1) },
  { id: 'calc', name: '연산 · 한 권씩 격파', tag: '연산', items: ['w41', 'w43', 'w44', 'w42'],
    amt: (k, it) => { if (k < START) return 0; if (!isVac(k) && k >= '2026-12-15' && k < MATH_DAILY && [1, 5].includes(dow(k))) return 0;   /* 학기 중 단꿈수학 날(월·금)은 원리셈 쉼 (2026-12-15) */ if (isVac(k) && ((k >= HK_START && [2, 4].includes(dow(k))) || chubiHw(k) || chubiSat(k))) return 0;   /* 방학 평일은 월·수·금 (화·목은 도형), 추비독 숙제·강의 날은 쉼 (2026-12-26) */ const n = 1; return it.unit === '쪽' ? n * 3 : n; } },
  { id: 'geo', name: '도형 · 빨강도형', tag: '도형', items: ['rd', 'rd3'],
    amt: k => k < START ? 0 : isWE(k) ? (chubiSat(k) ? 0 : 4) : isVac(k) && k >= HK_START && [2, 4].includes(dow(k)) && !chubiHw(k) ? 4 : 0 },   /* 방학 평일은 화·목 (2026-12-26) */
  { id: 'dj', name: '독해 · 문제집', tag: '독해', items: ['dj3', 'wj4', 'hs1'],
    amt: k => k < START ? 0 : (dow(k) !== 0 ? 1 : 0) },   /* 학기·방학 모두 월~토 하루 1지문 (2026-12-21 엄마가 정함 — 방학 2지문 안 함) */   /* 학기: 월~토 아침 (단꿈독해 쉬는 동안 수요일도 — 3월에 다시 정함) */
  /* 미니논술: 화·목 아침 독해 뒤 10분 (2026-12-26 — 월·수·금은 끄적끄적 글쓰기) */
  { id: 'mini', name: '글쓰기 · 미니논술', tag: '글쓰기', items: ['mn', 'mn2'], open: VAC_START,
    amt: k => k >= VAC_START && [2, 4].includes(dow(k)) ? 1 : 0 },
  { id: 'hk', name: '한국사 · 한능검 강의', tag: '한국사', items: ['hk'], open: VAC_START, win: k => k >= HK_START,
    amt: k => k >= HK_START && [1, 2, 4, 5].includes(dow(k)) ? 1 : 0 },
  { id: 'hanja', name: '한자 · 한자 어휘', tag: '한자', items: ['hj4b'], open: HJ_START,
    amt: k => k < HJ_START ? 0 : k < GC_START ? ([3, 6].includes(dow(k)) && !chubiSat(k) ? 1 : 0) : [1, 3, 5].includes(dow(k)) ? 1 : 0 },   /* 수·토 → 2/15부터 월·수·금 */
  { id: 'chubi', name: '독해 · 추비독 (방학 녹화본)', tag: '독해', items: ['ch2', 'ch3'], open: CHUBI_START, win: k => k >= CHUBI_START && k <= CHUBI_END, only: 'vac',
    amt: k => k >= CHUBI_START && k <= CHUBI_END && dow(k) === 6 && !HOLI[k] ? 1 : 0 },   /* 토요일만 · 설 연휴 2/6은 쉼 → 그 주 숙제 A·B도 없음 */
  /* 으랏차차 하루 1권: 12월 금·토 → 1~2월 일요일 빼고 매일 → 3월 금·토 → 4~5월 쉼(한능검) → 5/28부터 세계사 금·토
     2027-01-01부터(2027-01-02 엄마 확인): 스티커북(urcc)과 같은 기준 — 방학 일요일은 처음 계획보다 밀렸을 때만 1권, 하루 1권 넘게 몰지 않음 (urrSunday)
     그 전 12월은 예전대로 밀린 날을 그 주 일요일에 채움 (catchup) */
  { id: 'urr', name: '독서 · 으랏차차', tag: '독서', items: ['urk', 'urw'], catchup: '2026-12-14',   /* 도장깨자에 넣은 12/13 이전 날은 일요일 채우기에서 뺌 */
    amt: (k, it) => { if (k < '2026-12-14' || (it && it.id === 'urw' && k < '2027-05-28') || (k > '2027-03-31' && k < '2027-05-28')) return 0; const m = k.slice(0, 7), fs = [5, 6].includes(dow(k));
      if (m === '2026-12' || m === '2027-03') return fs ? 1 : 0;
      if (m === '2027-01' || m === '2027-02') return dow(k) !== 0 ? 1 : 0;
      if (k >= '2027-05-28') return fs ? 1 : 0;
      return 0; } },
  /* 단꿈독서: 토요일 1차시 — 진도만 따라가고 완결 지도·흐름엔 아직 안 넣음(지오와 상의 후 정함) */
  /* 단꿈논술(비밀 독후 노트): 단꿈독서 단원과 짝 — 15단원부터, 화요일 1차시씩 (2/9 시작, 2026-12-21 엄마가 정함)
     단꿈독서를 들어야 열리므로, 못 열려 못 한 날은 다음 화요일로 넘어감 */
  { id: 'dsn', name: '단꿈논술', tag: '글쓰기', items: ['dn2'], hide: true,
    amt: k => 0 },   /* 2026-12-26: 끄적끄적 글쓰기와 겹쳐서 방학엔 쉬고 3월에 다시 정함 */
  { id: 'dsr', name: '단꿈독서', tag: '독해', items: ['ds2'], hide: true,
    amt: k => k >= START && dow(k) === 6 ? 1 : 0 },
];
/* 완결 지도·완결 목표에 보이는 줄: 아직 열리지 않은 줄(방학에 시작하는 책)은 숨김 */
const openLines = k => LINES.filter(l => !l.hide && (!l.open || k >= l.open));
const openItemIds = k => openLines(k).flatMap(l => l.items);

/* 추비독 숙제: 강의 직전 이틀에 나눠서 — 이틀 전 앞부분(A), 하루 전 뒷부분(B) · 강의 요일을 바꾸면 따라감 (기본 강의 수·토 → 월·목 A, 화·금 B) */
function chubiPart(s, k) {
  const L = LINES.find(l => l.id === 'chubi'), it = ITEMS.ch2, on = d => lineAmt(s, L, d, it) > 0;
  if (on(k)) return null;
  if (on(addD(k, 1))) return 'B';
  if (on(addD(k, 2))) return 'A';
  return null;
}

/* ---------- 엄마 리모컨 '요일 설정' ----------
   cfg.wd[과목][바꾼 날] = { sem: '1111100', vac: '…' } (월화수목금토일 7자리, 1=함)
   바꾼 날부터 앞으로만 적용 — 지난 날 계획·기록은 그대로 */
const modeOf = k => isVac(k) ? 'vac' : 'sem';
const wdIdx = k => (dow(k) + 6) % 7;
function wdOverride(s, key, k) {
  const v = ((s.cfg || {}).wd || {})[key]; if (!v) return null;
  const m = modeOf(k); let best = null;
  Object.keys(v).sort().forEach(f => { if (f <= k && v[f] && v[f][m]) best = v[f][m]; });
  return best;
}
function lineAmt(s, line, k, it) {
  const a = line.amt(k, it), o = wdOverride(s, line.id, k);
  if (!o || k < START || (line.open && k < line.open) || (line.win && !line.win(k)) || (line.only && modeOf(k) !== line.only)) return a;
  if (o[wdIdx(k)] !== '1') return 0;
  if (a > 0) return a;
  /* 새로 넣은 요일: 같은 학기/방학의 가까운 날 양을 그대로 */
  for (let i = 1; i <= 14; i++) for (const d of [addD(k, -i), addD(k, i)]) if (modeOf(d) === modeOf(k)) { const b = line.amt(d, it); if (b > 0) return b; }
  return it.unit === '쪽' ? (it.step || 3) : 1;
}
/* 학교 가는 날 (학기 평일, 공휴일 빼고) */
const NO_SCHOOL = { '2026-12-25': 1, '2027-01-01': 1 };
const isSchool = k => isWD(k) && !isVac(k) && !NO_SCHOOL[k];
const prevSchool = k => { for (let i = 1; i <= 6; i++) { const d = addD(k, -i); if (isSchool(d)) return d; } return null; };
const WD_FIXED = ['oo', 'tc', 'anr', 'ani', 'hjd', 'dkr', 'hw'];   /* 단꿈노트·추비독 숙제는 강의를 따라가서 직접 안 고름 */
function fixedOn(s, f, k, ctx) {
  if (!WD_FIXED.includes(f.id)) return f.on(k, ctx);
  const o = wdOverride(s, f.id, k);
  if (!o || k < (f.start || START) || (f.win && !f.win(k))) return f.on(k, ctx);
  return o[wdIdx(k)] === '1';
}
const FIXED = [
  /* 🏫 하교 후 첫 칸: 알림장·가정통신문 엄마한테 보여주고 사인받기 → 바로 알림장 숙제 (2026-12-22 엄마가 정함) */
  { id: 'sch', name: '알림장·가정통신문', tag: '학교', on: k => k >= '2026-12-23' && isSchool(k) },
  { id: 'bag', name: '가정통신문 가방에 넣기', tag: '학교', on: (k, ctx) => !!ctx.bag },   /* 전 등교일에 '가정통신문 있어'면 다음 등교일 아침 */
  { id: 'note', name: '단꿈노트', tag: '수학', on: (k, ctx) => !!ctx.note },
  { id: 'chA', name: '추비독 숙제', tag: '독해', on: (k, ctx) => !!ctx.hwA },
  { id: 'chB', name: '추비독 숙제', tag: '독해', on: (k, ctx) => !!ctx.hwB },
  { id: 'oo', name: '온리원 학습기', tag: '매일', on: k => k >= START && isWD(k) && (!ooSub(k) || ooSub(k).length > 0), win: k => !ooSub(k) },   /* 방학에도 안 쉼 — 시간표(OO_SUBJ)대로 (2027-01-02) */
  { id: 'oo2', name: '온리원 둘째 과목', tag: '매일', on: k => !!ooSub(k) && ooSub(k).length > 1 },
  { id: 'tc', name: '팀샬롯', tag: '영어', start: '2026-12-09', on: k => k >= '2026-12-09' },   /* 매일 (2026-12-09부터) */
  { id: 'dkr', name: '단꿈독해', tag: '독해', on: k => false },   /* 2026-12 학기부터 쉼 (프리패스, 단꿈노트 습관이 먼저) — 3월에 다시 정함 */
  { id: 'hjd', name: '한자도감', tag: '한자', on: k => k >= START && (isWE(k) || (dow(k) === 3 && k <= '2027-01-06')) },   /* 토·일 (한자 문제집 없는 날) + 1/6까지 수요일 */
  { id: 'anr', name: '동물도감 반복', tag: '매일', start: '2026-12-14', on: k => k >= '2026-12-14' && isWD(k) },   /* 하교 후 반복 한 판 3분 (목은 저녁 미션 앞) · 토는 보스데이에 포함 */
  { id: 'wr', name: '끄적끄적 글쓰기', tag: '글쓰기', on: k => isVac(k) && [1, 3, 5].includes(dow(k)) && !elWr(k) },   /* 월 30분 · 수 20분 · 금 고쳐 쓰기 20분 */
  { id: 'el', name: '선거 준비', tag: '학교', on: k => elDay(k) },
  { id: 'en', name: '영어 원서', tag: '영어', on: k => enOn(k) },   /* 월·수 30분 · 화·목·금 40분 */
  { id: 'gc', name: '한능검 시대별 기출', tag: '한국사', on: (k, ctx) => isVac(k) && k >= GC_START && isWD(k) && !ctx.hk },   /* 강의가 밀려 남은 날엔 강의만 */
  { id: 'bk', name: '독후감 책 읽기', tag: '독서', on: k => isVac(k) && [2, 6].includes(dow(k)) },
  { id: 'hw', name: '학교 숙제', tag: '숙제', start: '2026-12-16', on: k => k >= '2026-12-16' && isSchool(k) },   /* 스쿨리뷰 등 학교 숙제 (학기 평일, 2026-12-16부터) */
  { id: 'ani', name: '동물도감', tag: '매일', on: k => k >= START && (isWD(k) || dow(k) === 6 || !!(HOLI[k] && HOLI[k].includes('ani'))) },   /* 월~금 저녁 + 토요일 보스데이 (주6일) */
];

/* ---------- 상태 ---------- */
/* 한 번만 고치는 기록 (엄마 확인 후) — 12/10·12/12에 '원리셈 4-2'로 눌린 건 실제로 4-1을 한 날 */
function migrate(S) {
  const st = S.state; if ((st.cfg || {}).mig41) return;
  ['2026-12-10', '2026-12-12'].forEach(k => { const c = ((st.days[k] || {}).c) || {}; if (c.w42 != null) { S.set(`days/${k}/c/w41`, c.w42); S.set(`days/${k}/c/w42`, null); } });
  S.set('cfg/mig41', Date.now());
}
/* ---------- 👛 용돈 지갑 ----------
   한 달 30,000원(저축 15,000 + 쓰는 돈 15,000), 2027-03-01부터 40,000원 · 할 일 있는 날 동그라미가 다 안 차면 −500원(쓰는 돈에서)
   🌈 사정 있는 날은 빼지 않음 · 엄마가 리모컨에서 재량껏 돌려줌(cfg.refund[날짜]) · 매달 1일 다시 꽉 참 */
const WALLET = { start: '2026-12-15', fine: 500 };
/* 용돈 금액: '받는 달' 기준으로 그 달부터 쭉 (3월 1일부터 4만 원 — 2027-01-02 엄마) · 엄마가 리모컨에서 바꾸면 cfg.allow[받는 달] = { base, save }가 우선 */
const ALLOW0 = { '2027-01': { base: 30000, save: 15000 }, '2027-03': { base: 40000, save: 15000 } };
const allowAll = s => Object.assign({}, ALLOW0, (s.cfg || {}).allow || {});
const allowOf = (s, pay) => { const A = allowAll(s), k = Object.keys(A).filter(x => x <= pay).sort().pop() || '2027-01'; return { from: k, base: Number(A[k].base) || 0, save: Number(A[k].save) || 0 }; };
const monAdd = (m, n) => { const d = new Date(Number(m.slice(0, 4)), Number(m.slice(5)) - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const NO_FINE = ['sci'];   /* 이 칸이 비어도 −500 없음 (지오 화면에는 따로 말하지 않음) */
function walletDay(s, k, comp) {   /* 'kept' | 'fine' | 'ex' | null(할 일 없음·시작 전·아직 오늘) */
  if (k < WALLET.start) return null;
  const ts = tasksFor(s, k, comp); if (!ts.length) return null;
  if (excused(s, k)) return 'ex';
  if (sickWait(s, k)) return 'wait';   /* 🤒 지오가 알렸고 엄마 확인 전: −500을 정하지 않고 기다림 */
  const must = ts.filter(t => !NO_FINE.includes(t.id));
  if (must.every(t => t.checked)) return 'kept';
  if (pzDay(s, k, ts)) { if ((((s.cfg || {}).pzEx) || {})[k]) return 'pzx'; return pzWeek(s, k, comp).filter(d => d <= k).length <= PZ_FREE ? 'pz' : 'fine'; }
  return 'fine';
}
/* ---------- ⏸ 잠깐 멈춤 · ▶ 여기까지만 ----------
   days[k].pz[id] = { st: 'pause'|'stop', at: '66쪽 3번까지', t }  — 진도 있는 책만 (단꿈강의·원리셈·온리원·으랏차차)
   남은 칸이 전부 ⏸/▶이면 '▶ 날' — 황금 도장은 없지만, 한 주에 2번까지는 −500 없음 (3번째부터 −500)
   그날 안 이어서 끝낸 ⏸도 ▶로 셈 · 엄마가 리모컨에서 뺀 날(cfg.pzEx)은 횟수에서 빠짐 */
const PZ_IDS = ['dg42', 'dg51', 'w41', 'w42', 'c4', 'w43', 'w44', 'oo', 'oo2', 'urk', 'urw'];
const PZ_FREE = 2;
function pzDay(s, k, ts) {
  const pz = ((s.days[k] || {}).pz) || {}, left = ts.filter(t => !t.checked && !NO_FINE.includes(t.id));
  return left.length > 0 && left.every(t => pz[t.id] && PZ_IDS.includes(t.id));
}
function pzWeek(s, k, comp) {   /* 그 주(월~일) ▶ 날 목록 — 엄마가 뺀 날 제외 */
  const m = monOf(k), out = [];
  for (let i = 0; i < 7; i++) { const d = addD(m, i); if (d < WALLET.start || d >= today()) continue;
    if ((((s.cfg || {}).pzEx) || {})[d] || excused(s, d) || sickWait(s, d)) continue;
    const ts = tasksFor(s, d, comp); if (ts.length && !ts.every(t => t.checked) && pzDay(s, d, ts)) out.push(d); }
  return out;
}
function pzToday(s, k) { return Object.keys(((s.days[k] || {}).pz) || {}).filter(id => (((s.days[k] || {}).c) || {})[id] == null); }
/* 온리원은 날마다 과목이 달라서: 바로 앞 온리원 날에 못 끝낸 과목을 첫 칸에 알려 줌 */
function ooLeft(s, k) {
  if (!ooSub(k)) return '';
  for (let i = 1; i <= 7; i++) { const d = addD(k, -i), sb = ooSub(d); if (!sb) return ''; if (!sb.length) continue;
    const x = s.days[d] || {}; return ['oo', 'oo2'].filter(q => (x.pz || {})[q] && (x.c || {})[q] == null).map(q => x.pz[q].at).join(', '); }
  return '';
}
function pzPrev(s, k, id) {   /* 최근 7일 안에 ⏸/▶하고 못 끝낸 기록 → 오늘 칸에 '어제 여기까지' */
  if ((id === 'oo' || id === 'oo2') && ooSub(k)) { const at = id === 'oo' ? ooLeft(s, k) : ''; return at ? { d: addD(k, -1), at, oo: true } : null; }
  for (let i = 1; i <= 7; i++) { const d = addD(k, -i), x = (s.days[d] || {}); const z = (x.pz || {})[id];
    if ((x.c || {})[id] != null) return null; if (z) return { d, at: z.at }; }
  return null;
}
/* 하루 시각표 (학기): 구간 시작 시각 = 태블릿 시계 알람과 같게 */
function blockStart(k, label) {
  if (isVac(k)) {   /* 방학: 6:30 기상 → 6:35 아침(밥+팀샬롯+독해 1지문) → 8:30 오전 → 13:00 오후 → 18:40 저녁 · 주말 10:00/14:00 */
    const we = isWE(k);
    if (label === '아침') return we ? 8 * 60 + 30 : 6 * 60 + 35;
    if (label === '오전') return we ? 10 * 60 : 8 * 60 + 30;
    if (label === '오후') return we ? 14 * 60 : 13 * 60;
    if (label === '저녁') return 18 * 60 + 40;
    return null;
  }
  if (label === '아침') return 7 * 60 + 30;
  if (label === '하교 후') return dow(k) === 4 ? 15 * 60 + 2 : [1, 5].includes(dow(k)) ? 14 * 60 + 10 : 14 * 60 + 15;   /* 목은 15:00 도착 */
  if (label === '저녁') return 18 * 60 + 40;
  if (label === '오전') return 10 * 60;
  if (label === '오후') return 14 * 60;
  return null;
}
const BLOCK_ICON = { '아침': '☀️', '하교 후': '🎒', '저녁': '📚', '오전': '☀️', '오후': '🌤️' };
/* 칸 하나 걸리는 시간(분) — 방학 원리셈 2Day 30분 · 방학 단꿈노트 30분(①+☆②⑦) */
const durOf = (k, t) => t.id === 'en' ? ([1, 3].includes(dow(k)) ? 30 : 40) : t.id === 'wr' ? (dow(k) === 1 ? 30 : 20) : t.id === 'el' ? (!elWr(k) ? 5 : dow(k) === 1 ? 30 : 20) : ['w41', 'w42', 'w43', 'w44', 'c4'].includes(t.id) && t.amt >= 2 ? 30 : t.id === 'note' && isVac(k) ? 30 : (DUR[t.id] || 20) * (['dj3', 'dj4', 'wj4', 'hs1', 'wj5'].includes(t.id) && t.amt > 1 ? t.amt : 1);
const REST_MIN = 5;   /* 20분 넘는 큰 칸이 끝나면 5분 쉬기 (작은 칸은 바로 다음) */
function dayPlan(s, k, comp) {   /* [{ label, start, rows: [{ t, at } | { rest, at, after }] }] — 학기·방학 모두 (방학은 2026-12-21부터) */
  const L = dayLayout(s, k, comp), blocks = [];
  L.forEach(r => { if (!r.t) return; const lb = r.time || (isWE(k) ? (dow(k) === 6 && ['ds2', 'urk', 'urw'].includes(r.t.id) ? '오후' : '오전') : '저녁');
    let b = blocks.find(x => x.label === lb); if (!b) blocks.push(b = { label: lb, start: blockStart(k, lb), rows: [] }); b.rows.push({ t: r.t }); });
  const ord = ['아침', '하교 후', '오전', '오후', '저녁']; blocks.sort((a, b) => ord.indexOf(a.label) - ord.indexOf(b.label));
  blocks.forEach(b => { let m = b.start; const out = [];
    b.rows.forEach((r, i) => { const d = durOf(k, r.t);
      if (r.t.id === 'en' && i > 0) {   /* 영어는 정해진 시각에: 11:00 · 추비독 숙제 날은 10분 쉬고 */
        if (out.length && out[out.length - 1].rest) m = out.pop().at;
        const to = Math.max(660, m + 10); out.push({ gap: `☕ ${Math.floor(to / 60)}:${pad(to % 60)}까지 쉬기`, at: m, dur: to - m, hold: true }); m = to; }
      if (!isVac(k) && b.label === '아침' && r.t.id !== 'tc' && m < 7 * 60 + 55) { if (i > 0) out.push({ gap: '🪥 세수·치카', at: m }); m = 7 * 60 + 55; }   /* 밥+팀샬롯 → 세수·치카 → 7:55 반복·독해 */
      out.push({ t: r.t, at: m, dur: d }); m += d;
      if (b.label !== '아침' && d >= 20 && i < b.rows.length - 1) { out.push({ rest: true, at: m, dur: REST_MIN, after: r.t.id }); m += REST_MIN; } });
    b.rows = out; b.end = m; });
  return blocks;
}
/* mon = 공부한 달(기본 이번 달) → 다음 달 1일에 받는 용돈 */
function wallet(s, T, comp, mon) {
  const m = mon || T.slice(0, 7), first = m + '-01', rf = (s.cfg || {}).refund || {}, rows = [];
  for (let k = first < WALLET.start ? WALLET.start : first; k < T && k.slice(0, 7) === m; k = addD(k, 1)) {
    const st = walletDay(s, k, comp); if (st === 'fine') rows.push({ k, back: Number(rf[k]) || 0 });
  }
  const pay = monAdd(m, 1), al = allowOf(s, pay), lost = rows.reduce((a, r) => a + WALLET.fine - Math.min(WALLET.fine, r.back), 0);
  return { rows, lost, pay, base: al.base, save: al.save, total: al.base - lost, spend: al.base - al.save - lost, payday: `${Number(pay.slice(5))}월 1일` };
}
const freshState = () => ({ days: {}, rv: {}, rvn: {}, rvq: {}, rvd: {}, wish: {}, cfg: {} });
function normalize(s) { s = Object.assign(freshState(), s || {}); s.days = s.days || {}; s.rv = s.rv || {}; s.rvn = s.rvn || {}; s.rvq = s.rvq || {}; s.rvd = s.rvd || {}; s.wish = s.wish || {}; s.cfg = s.cfg || {}; s.wrv = s.wrv || {}; return s; }

/* 경로 쓰기: 상태 객체에 op 적용 (낙관적 반영) */
function applyOp(s, op) {
  const parts = op.p.split('/'); let o = s;
  for (let i = 0; i < parts.length - 1; i++) { if (o[parts[i]] == null || typeof o[parts[i]] !== 'object') o[parts[i]] = {}; o = o[parts[i]]; }
  const last = parts[parts.length - 1];
  if (op.v === null) delete o[last]; else o[last] = op.v;
}

/* ---------- 동기화 (보낼 것 줄 세우기 → 끊겨도 잃지 않음) ---------- */
const Sync = {
  code: '', state: freshState(), outKey: 'dojang_outbox', cacheKey: 'dojang_cache', ok: null, last: 0, onChange: null,
  init() {
    const h = (location.hash || '').slice(1);
    if (h.length >= 20) { localStorage.setItem(DJ_CODE_KEY, h); history.replaceState(null, '', location.pathname); }
    this.code = localStorage.getItem(DJ_CODE_KEY) || '';
    try { const c = localStorage.getItem(this.cacheKey); if (c) this.state = normalize(JSON.parse(c)); } catch (e) { }
    this.out().forEach(op => applyOp(this.state, op));
  },
  out() { try { return JSON.parse(localStorage.getItem(this.outKey) || '[]'); } catch (e) { return []; } },
  saveOut(a) { try { localStorage.setItem(this.outKey, JSON.stringify(a)); } catch (e) { } },
  cache() { try { localStorage.setItem(this.cacheKey, JSON.stringify(this.state)); } catch (e) { } },
  url(p) { return DJ_DB + this.code + (p ? '/' + p : '') + '.json'; },
  phURL(p) { return DJ_DB + this.code + '_ph' + (p ? '/' + p : '') + '.json'; },   /* 단꿈노트 사진: 기록과 다른 칸(같은 dojang 서랍) — 앱은 평소 사진을 안 불러옴 */
  set(p, v) { const op = { p, v, t: Date.now() }; applyOp(this.state, op); const a = this.out(); a.push(op); this.saveOut(a); this.cache(); this.onChange && this.onChange(); this.flush(); },
  async flush() {
    if (!this.code || this._fl) return; this._fl = true;
    try {
      let a = this.out();
      while (a.length) {
        const op = a[0];
        const r = await fetch(this.url(op.p), op.v === null ? { method: 'DELETE' } : { method: 'PUT', body: JSON.stringify(op.v) });
        if (!r.ok) throw new Error('w' + r.status);
        a = this.out(); a.shift(); this.saveOut(a);
      }
      this.ok = true;
    } catch (e) { this.ok = false; }
    this._fl = false;
  },
  async pull() {
    if (!this.code) return;
    await this.flush();
    try {
      const r = await fetch(this.url(''));
      if (!r.ok) throw new Error('r' + r.status);
      const s = normalize(await r.json());
      this.out().forEach(op => applyOp(s, op));
      this.state = s; this.cache(); this.ok = true; this.last = Date.now();
      migrate(this);
    } catch (e) { this.ok = false; }
    this.onChange && this.onChange();
  },
  start(ms) { this.pull(); setInterval(() => this.pull(), ms || 25000); document.addEventListener('visibilitychange', () => { if (!document.hidden) this.pull(); }); window.addEventListener('online', () => this.pull()); },
};

/* ---------- 계산 ---------- */
const itemTotal = (s, it) => it.total;
const itemBase = (s, it) => it.base + Number((s.cfg.adj || {})[it.id] || 0);

/* 으랏차차 방학 일요일: 그날까지 읽은 권이 처음 계획보다 적으면 읽는 날 (스티커북 PLAN0와 같은 계획)
   처음 계획 = 12월까지 10권 → 1~2월 일요일 빼고 하루 1권(59권까지) */
const URR_NEW = '2027-01-01';
function urrSunday(k, read) {
  if (k < '2027-01-01' || k > '2027-02-28') return false;
  let due = 10; for (let d = '2027-01-01'; d <= k && due < 59; d = addD(d, 1)) if (dow(d) !== 0) due++;
  return read < due;
}
/* opt.assumeAfter: 이 날짜 뒤로는 (오늘 포함하려면 어제 날짜를 넘김) '계획대로 했다'고 가정해 미래를 미리 계산 (완결 예상일·이번 주 표)
   opt.rate: { lineId: n } 속도 바꿔 보기 — 그 줄의 공부하는 날마다 n(쪽은 n×3)씩 */
function compute(s, upto, opt) {
  upto = upto || today(); opt = opt || {};
  const prog = {}, done = {}, plan = {};
  Object.values(ITEMS).forEach(it => { prog[it.id] = itemBase(s, it); if (it.total && prog[it.id] >= it.total) done[it.id] = '시작 전'; });
  const curOf = (line, k) => line.items.find(id => !done[id] && !(k && ITEMS[id].from && k < ITEMS[id].from)) || null;   /* from: 그 날부터 끼워 넣은 책 */
  /* 단꿈노트 1-2-7 — '실제로 한 날' 기준 (2026-12-08 결정)
     1회독: 강의 뒤 첫 노트 날(학기 화·토 / 방학 다음 평일)부터, 할 때까지 다음 노트 날로 넘어감 · 하루 1개, 강의 순서대로
     2회독: 1회독을 실제로 한 다음 날 · 3회독: 1회독을 실제로 한 날 + 7일 · 못 하면 다음 노트 날로 넘어감
     노트 날: 학기 = 목·일 빼고(목은 하교 후 바로 운동, 일요일은 쉼) / 방학 = 평일 */
  const noteDay = k => isVac(k) ? isWD(k) : ![0, 4].includes(dow(k));
  const firstN1 = L => { let d = addD(L, 1); while (!noteDay(d)) d = addD(d, 1); return d; };   /* 강의 다음 노트 날 (기본: 월→화, 금→토) — 강의 요일을 바꾸면 따라감 */
  const Q = [], P2 = [], P3 = [];
  for (let k = START; k <= upto; k = addD(k, 1)) {
    const day = s.days[k] || {}, c = day.c || {};
    const p = { line: {}, fixed: [] };
    LINES.forEach(line => {
      const id = curOf(line, k); if (!id) return;
      const it = ITEMS[id]; let a = lineAmt(s, line, k, it);
      if (line.id === 'urr' && dow(k) === 0 && k >= URR_NEW) a = id === 'urk' && urrSunday(k, prog.urk) ? 1 : 0;
      else if (line.catchup && dow(k) === 0 && !(opt.assumeAfter && k > opt.assumeAfter)) {   /* 그 주 밀린 날만큼 일요일에 */
        for (let i = 1; i <= 6; i++) { const d = addD(k, -i); if (d >= START && d >= line.catchup && !(d >= SICK_FROM && (excused(s, d) || sickWait(s, d))) && lineAmt(s, line, d, it) > 0 && !line.items.some(x => (((s.days[d] || {}).c) || {})[x] != null)) a += 1; }
      }
      if (HOLI[k] && !HOLI[k].includes(id)) a = 0;   /* 설 연휴: 정한 칸만 (일요일 채우기도 안 함) */
      const future = opt.assumeAfter && k > opt.assumeAfter;
      if (future && opt.rate && opt.rate[line.id] && a > 0) a = opt.rate[line.id] * (it.unit === '쪽' ? (it.step || 3) : 1);
      if (it.total) a = Math.min(a, it.total - prog[id]);
      const pl = a;   /* 원래 계획한 양 (방학 독해력자신감 2지문을 아침·오전으로 나눠 보여 줄 때 씀) */
      if (c[id] != null) a = Number(c[id]);   /* 이미 한 날은 실제 기록대로 */
      if (line.id === 'dj' && isVac(k) && (c.dj3 != null || c.dj3b != null)) a = (Number(c.dj3) || 0) + (Number(c.dj3b) || 0);
      if (a > 0 || (line.id === 'dj' && pl > 0 && isVac(k))) p.line[line.id] = { id, from: prog[id] + 1, to: prog[id] + Math.max(a, 0), amt: a, pl };
    });
    const mt = p.line.math;
    const futureK = opt.assumeAfter && k > opt.assumeAfter;
    /* 다시 볼 ☆이 하나도 없는 2·3회독은 할 게 없으니 지나간 날엔 저절로 끝 */
    if (!futureK) [P2, P3].forEach(P => { for (let i = P.length - 1; i >= 0; i--) if (P[i].due <= k && rvSkip(s, P[i])) P.splice(i, 1); });
    else [P2, P3].forEach(P => { for (let i = P.length - 1; i >= 0; i--) if (P[i].due <= k && P[i].r1 && P[i].r1 < RV_CUT && rvSkip(s, P[i])) P.splice(i, 1); });   /* 앞날 미리보기에서도 기록 없는 예전 노트는 빼기 */
    let n1 = null, n2 = null, n3 = null;
    if (noteDay(k)) {
      if (Q[0] && Q[0].from <= k) n1 = { ...Q[0], late: Q[0].from < k };
      n2 = P2.find(x => x.due <= k) || null;
      n3 = P3.find(x => x.due <= k) || null;
    }
    if (n1 || n2 || n3) p.note = { n1, n2, n3 };
    const part = chubiPart(s, k), chId = curOf(LINES.find(l => l.id === "chubi"), k);
    if (part && chId) p.hw = { id: chId, n: prog[chId] + 1, part };
    const pk = isSchool(k) ? prevSchool(k) : null;
    const ctx = { hk: !!p.line.hk, note: p.note, hwA: p.hw && part === 'A', hwB: p.hw && part === 'B', bag: !!(pk && ((s.days || {})[pk] || {}).sn === 1) };
    p.fixed = FIXED.filter(f => fixedOn(s, f, k, ctx)).map(f => f.id);
    plan[k] = p;
    const future = opt.assumeAfter && k > opt.assumeAfter;
    const nr = day.nr || {}, nAll = future || c.note != null;   /* 회독별 기록: 지오가 ①②⑦을 하나씩 체크 (2026-12-21) */
    if (p.note) {
      const { n1, n2, n3 } = p.note, d1 = n1 && (nAll || nr.n1), d2 = n2 && (nAll || nr.n2), d3 = n3 && (nAll || nr.n3);
      if (d1) { Q.shift(); P2.push({ id: n1.id, ch: n1.ch, due: addD(k, 1), r1: k }); P3.push({ id: n1.id, ch: n1.ch, due: addD(k, 7), r1: k }); }
      if (d2) P2.splice(P2.indexOf(n2), 1);
      if (d3) P3.splice(P3.indexOf(n3), 1);
    }
    if (mt && ITEMS[mt.id].note && !isTestCh(mt.id, mt.from) && !(mt.id === 'dg51' && (DG51[mt.from] || [])[1] === '정주연') && (future || c[mt.id] != null)) Q.push({ id: mt.id, ch: mt.from, from: firstN1(k), lec: k });
    Object.values(p.line).forEach(x => {
      const add = future ? x.amt : x.id === 'dj3' && isVac(k) ? (Number(c.dj3) || 0) + (Number(c.dj3b) || 0) : (c[x.id] != null ? Number(c[x.id]) : 0);   /* 방학 독해 2지문은 둘 다 진도에 */
      if (!add) return; prog[x.id] += add; const it = ITEMS[x.id];
      if (it.total && prog[x.id] >= it.total && !done[x.id]) done[x.id] = k;
    });
  }
  return { prog, done, plan, noteLate: Q.filter(x => x.from < upto).length };
}

/* 원리셈 4-1: n번째 Day → 'n주차 m일 · 쪽' (4주차 53쪽, 5주차 69쪽, 6주차 85쪽 · 하루 3쪽) */
const W41_WEEK = [9, 25, 41, 53, 69, 85];
const w41Day = n => { const w = Math.ceil(n / 5), d = (n - 1) % 5 + 1; return `${w}주차 ${d}일 · ${W41_WEEK[w - 1] + 1 + (d - 1) * 3}쪽`; };
const w41Label = (a, b) => a === b ? w41Day(a) : `${w41Day(a)} ~ ${w41Day(b).split(' · ')[0]}`;
const SHORT_ITEM = { dg42: '4-2', dg51: '5-1', ch2: '2권', ch3: '3권', urk: '한국사', urw: '세계사' };
function tasksFor(s, k, comp) {
  const p = comp.plan[k]; if (!p) return [];
  const c = ((s.days[k] || {}).c) || {}, out = [];
  LINES.forEach(line => {
    const x = p.line[line.id]; if (!x) return; const it = ITEMS[x.id];
    const rng = x.amt > 1 ? `${x.from}~${x.to}` : `${x.from}`;
    let what = it.id === 'w41' ? w41Label(x.from, x.to) : it.unit === 'Day' ? `Day ${rng}` : it.unit === '쪽' ? `${x.amt}쪽 (${x.from}~${x.to})` : `${rng}${it.unit}`;
    let sub = '';
    if (line.id === 'hk') { sub = HK_TITLE[x.from] || ''; what = `${x.from}강`; }
    if (line.id === 'chubi') { what = `${SHORT_ITEM[x.id]} ${x.from}회차`; sub = '40분 수업 → 쉬고 → 이어서'; }
    if (line.id === 'math') sub = '강의 듣고 앱 문제까지';
    if (x.id === 'dg42' && (DG42_TEST[x.from] || DG42[x.from])) { const t = isTestCh('dg42', x.from); what = dg42What(x.from); sub = [dg42Sub(x.from), t ? '혼자 풀고 틀린 건 ☆' : '강의 듣고 문제까지'].filter(Boolean).join(' · '); }
    if (x.id === 'dg51') { const e = DG51[x.from] || [], test = /평가/.test(e[3] || ''); what = dg51What(x.from); sub = [dg51Sub(x.from), test ? '혼자 풀고 틀린 건 ☆' : '강의 듣고 문제까지'].filter(Boolean).join(' · '); }
    if (x.id === 'wj4') { what = x.from > 20 ? WJ4_TITLE[x.from] : `${x.from}회 · ${WJ4_TITLE[x.from] || ''}`; sub = `${4 + x.from * 4}쪽부터`; }
    else if (x.id === 'hs1') { what = `${x.from}회 · ${HS1_TITLE[x.from] || ''}`; sub = `${4 + x.from * 4}쪽부터`; }
    else if (x.id === 'wj5') what = `${x.from}회 · ${WJ5_TITLE[x.from] || ''}`;
    else if (line.id === 'dj') { const L = n => n <= 6 ? ['기술', n] : ['적용', n - 6], a = L(x.from), b = L(x.to);
      what = x.from === x.to ? `${a[0]} ${a[1]}회` : a[0] === b[0] ? `${a[0]} ${a[1]}~${b[1]}회` : `${a[0]} ${a[1]}회 · ${b[0]} ${b[1]}회`; }
    if (line.id === 'dsr') { const u = Math.ceil(x.from / 2); what = `${u} ${DS_TITLE[u] || ''}`; sub = x.from % 2 ? '1차시 · 설쌤의 강독' : '2차시 · 설쌤의 메시지'; }
    if (line.id === 'dsn') { const u = Math.ceil(x.from / 2); what = `${u} ${DS_TITLE[u] || ''}`; sub = x.from % 2 ? '1차시 · 생각 펼치기 (워크시트 내려받아서)' : '2차시 · 독후감 완성하기 · 비밀노트에 사진까지'; }
    if (line.id === 'jtk') { const u = Math.ceil(x.from / 2); what = `${u}단원 특강 1·2차시`; sub = '개념강의(25분) → 개념확인 · 평일에 들을 단원 미리보기'; }
    if (line.id === 'sci') { what = x.from <= 5 ? `언어 ${x.from}차시` : `구조 ${x.from - 5}차시`; sub = (x.from > 1 ? '지난 용어 2개 말해 보기 → ' : '') + '강의 + 워크북 → 덮고 내 말로 설명하기'; }
    if (line.id === 'mini') { what = `1단계 ${x.from}번`; sub = '책 순서대로 · "내 생각은 ___. 왜냐하면 ___."'; }
    if (x.id === 'mn2') { const n = (s.days[k] || {}).mnn; what = n ? `2단계 ${n}번` : `2단계 ${x.from}번째 글`; sub = n ? '빙고판에서 고른 주제' : '빙고판에서 하나 골라 쓰기 · 다 쓰면 번호 적기'; }
    if (line.id === 'hanja') { what = HJ_TITLE[x.from] || `${x.from}번`; sub = /정리/.test(what) ? '정리 2쪽' : /맛보기/.test(what) ? '한 권 마지막!' : '하루 4쪽'; }
    if (line.id === 'dj' && isVac(k) && (x.pl || 0) >= 2) {   /* 방학 평일 독해력자신감 2지문: 아침 1지문(dj3) + 오전 1지문(dj3b) */
      const L = n => n <= 6 ? `기술 ${n}회` : `적용 ${n - 6}회`;
      out.push({ id: 'dj3', name: it.name, what: L(x.from), sub: '아침 먹고 1지문', tag: line.tag, amt: 1, checked: c.dj3 != null });
      out.push({ id: 'dj3b', name: it.name, what: L(x.from + 1), sub: '두 번째 지문', tag: line.tag, amt: 1, checked: c.dj3b != null });
      return; }
    if (!x.amt) return;
    out.push({ id: x.id, name: it.name, what, sub, tag: it.tag || line.tag, amt: x.amt, from: x.from, checked: c[x.id] != null });
  });
  p.fixed.forEach(fid => {
    if (HOLI[k] && !HOLI[k].includes(fid)) return;
    const f = FIXED.find(z => z.id === fid); let what = '', sub = '', parts = null;
    if (fid === 'note' && p.note) {
      const { n1, n2, n3 } = p.note, md = d => `${Number(d.slice(5, 7))}/${Number(d.slice(8))}`, nm = x => `단꿈수학 ${SHORT_ITEM[x.id]} ${chName(x.id, x.ch)}` + (x.lec ? ` (${md(x.lec)} ${x.id === 'dg51' && /평가/.test((DG51[x.ch] || [])[3] || '') ? '푼 평가' : '강의'})` : x.r1 ? ` (${md(x.r1)}에 처음 쓴 노트)` : ''), cnt = x => starCount(s, x.id, x.ch);
      const star = x => k <= today() ? ` ☆${cnt(x)}개` : ' ☆';
      const pre = [n3 && `3회독: ${nm(n3)}${star(n3)}`, n2 && `2회독: ${nm(n2)}${star(n2)}`].filter(Boolean);
      if (n1) { what = `1회독: ${nm(n1)}`; sub = (n1.late ? '지난번 거부터 하자 · ' : '') + (pre.length ? '먼저 ' + pre.join(' → ') : '모르면 ☆'); }
      else { what = pre.join(' · '); sub = n3 ? '알면 ○, 또 틀리면 ☆ 하나 더' : '알면 ☆에 ○, 또 틀리면 ☆☆'; }
      const nr = (s.days[k] || {}).nr || {}, MK = { n1: '①', n2: '②', n3: '⑦' };
      parts = [['n3', n3, '3회독', '☆ 문제만'], ['n2', n2, '2회독', '☆ 문제만'], ['n1', n1, '1회독', '처음부터 다']].filter(z => z[1]).map(([key, x, nm2, how]) => ({ key, mark: MK[key], label: `${nm2}: ${nm(x)}`, how, id: x.id, ch: x.ch, done: !!nr[key] || c.note != null }));
      const all = [n3, n2].filter(Boolean);
      if (!n1 && k <= today() && all.every(x => rvSkip(s, x))) return;   /* 다시 볼 ☆이 하나도 없으면 칸 생략 */
    }
    if ((fid === 'chA' || fid === 'chB') && p.hw) { what = `${SHORT_ITEM[p.hw.id]} ${p.hw.n}회차 ${fid === 'chA' ? '앞부분' : '뒷부분'}`; sub = '풀기 → 채점 → 고치기'; }
    if (fid === 'ani' && dow(k) === 6) what = '보스데이';
    if (fid === 'sch') { what = '가방 열고 엄마한테 보여주기'; sub = '알림장 + 가정통신문(있으면) → 사인받기 → 바로 알림장 숙제'; }
    if (fid === 'bag') { what = '사인받은 가정통신문'; sub = '가방에 넣고 학교에 내기'; }
    if (fid === 'hw' && isSchool(k)) sub = '알림장에 적힌 오늘 숙제';
    let short = '';
    if ((fid === 'oo' || fid === 'oo2') && ooSub(k)) { what = ooSub(k)[fid === 'oo' ? 0 : 1] || ''; sub = k < OO_MAIN ? '강의 → 문제 → 틀린 문제 고치기' : '온리원 시간표 보고 · 강의 → 문제 → 틀린 문제 고치기'; short = what; }
    if (fid === 'wr') { const w = WR_TITLE[k]; if (wrFix(k)) { what = '고쳐 쓰기'; sub = '이번 주 글 하나를 골라 파란 펜으로 더 멋지게'; short = '고쳐 쓰기'; } else { what = w ? `${w[0]} · ${w[1]}` : '독후감 첫단추'; sub = w && w[0] === '편지' ? '주인공에게 편지 · 끝말은 끝까지 "~어, ~야"' : '기억나는 장면 하나 + 내 마음과 이유 · 끝말은 끝까지 "~다"'; short = w ? w[1].split(' · ')[0] : ''; } }
    if (fid === 'el') { what = elWr(k) ? '정한 내용으로 준비하기' : '소리 내어 5분 연습'; short = '준비'; }
    if (fid === 'en') { const e = enInfo(s, k); if (e) { const x = enName(e.n);
      if (e.mode === 'read') { what = `읽는 날 · ${x.no} ${x.title}`; sub = '눈 감고 듣기 → 보면서 듣기 → 뜻 → 한 문장씩 세 번 따라 하기 → 같이 → 혼자 → 17시제 말하기'; short = `읽기 ${x.no}`; }
      if (e.mode === 'wrt') { what = `쓰는 날 · ${x.no} ${x.title}`; sub = '듣고 읽기 → 한 편 보고 쓰기 → 17시제 세 문장 → 확인'; short = `쓰기 ${x.no}`; }
      if (e.mode === 'chk') { what = `확인하는 날 · ${e.list.map(n => enName(n).no).join(', ')}`; sub = '따라 하기 → 음원과 같이 끝내기 → 책 덮고 따라가기 → 파란 펜 문장 다시 쓰기 → 17시제'; short = '확인'; } } }
    if (fid === 'gc') { what = '시대별 기출문제집'; sub = '문제 풀기 → 채점 → 해설에서 단서 찾기'; }
    if (fid === 'bk') { what = BK_OF(k); sub = '마음에 남는 장면이 나오면 그 쪽에 쪽지 붙이기'; }
    out.push(Object.assign({ id: fid, name: f.name, what, sub, tag: f.tag, amt: 1, checked: c[fid] != null }, parts ? { parts } : {}, short ? { short } : {}));
  });
  return out;
}

/* ---------- 방학 하루 시간 배치 (오전 9:00 · 오후 13:00 · 저녁 18:30) ---------- */
const DUR = { jt: 55, sci: 40, sch: 5, bag: 1, note: 20, dg42: 70, dg51: 70, w41: 25, w42: 25, w43: 25, w44: 25, c4: 25, rd: 20, rd3: 20, dj3: 25, dj4: 25, wj4: 25, hs1: 30, wj5: 30, mn: 10, mn2: 10, wr: 20, el: 20, en: 40, gc: 50, bk: 30, dn2: 30, dj3b: 25, hk: 80, chA: 40, chB: 40, ch2: 100, ch3: 100, oo: 30, oo2: 30, hw: 10, tc: 20, hj4b: 15, hjd: 15, ani: 10, anr: 3, ds2: 30, dkr: 40, urk: 30, urw: 30 };
const SLOT = { note: 0, dg42: 0, dg51: 0, w41: 0, w42: 0, w43: 0, w44: 0, c4: 0, rd: 0, rd3: 0, dj3: 1, dj4: 1, wj4: 1, hs1: 1, wj5: 1, mn: 1, mn2: 1, dn2: 1, hk: 0, chA: 1, chB: 1, ch2: 1, ch3: 1, oo: 1, tc: 1, ds2: 1, dkr: 1, hj4b: 2, hjd: 0, ani: 2, anr: 1, urk: 2, urw: 2 };
const ORDER = ['sci', 'sch', 'anr', 'note', 'dg42', 'dg51', 'hw', 'w41', 'w42', 'c4', 'w43', 'w44', 'rd', 'rd3', 'dj3b', 'hk', 'gc', 'ch2', 'ch3', 'chA', 'chB', 'en', 'dj3', 'dj4', 'wj4', 'hs1', 'wj5', 'mn', 'mn2', 'wr', 'oo', 'oo2', 'tc', 'dkr', 'ds2', 'dn2', 'urk', 'urw', 'ani', 'hj4b', 'hjd', 'bk', 'el'];   /* 하교 후 순서: 단꿈 → 숙제 → 원리셈 → 온리원 → 동물도감 → 한자 (2026-12-15) */
const hhmm = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
/* 반환: [{ t: 할 일 }, { info: '점심' }, ...] — 방학이 아니면 시간 없이 순서만 */
function dayLayout(s, k, comp) {
  const tasks = tasksFor(s, k, comp).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  if (!isVac(k)) {
    /* 학기 평일: 아침(7:20) = 독해력자신감, 수요일만 원리셈 / 단꿈수학 강의 = 방과후 / 나머지는 저녁 */
    if (isWE(k)) { const late = t => dow(k) === 0 && ['urk', 'urw'].includes(t.id) ? 1 : 0; return tasks.sort((a, b) => late(a) - late(b)).map(t => ({ t })); }   /* 일요일 으랏차차는 맨 끝 */
    const am = t => t.id === 'dj3' || t.id === 'dj4' || t.id === 'wj4' || t.id === 'hs1' || t.id === 'wj5' || t.id === 'mn' || t.id === 'mn2' || t.id === 'tc' || t.id === 'anr' || t.id === 'bag';   /* 동물도감 반복 3분도 아침 (세수 후 독해 전, 2026-12-15) */   /* 아침: 밥 먹으며 팀샬롯 → 독해력자신감 (2026-12-15) */
    const CALC = ['w41', 'w42', 'c4', 'w43', 'w44'];
    /* 하교 후(잠깐 쉬고 바로): 월·금 단꿈수학 강의, 화요일 단꿈노트 */
    const pm = t => !am(t) && (['sch', 'hw', 'dg42', 'dg51'].includes(t.id) || ([2, 3].includes(dow(k)) && t.id === 'note') || (t.id === 'anr' && dow(k) !== 4) || dow(k) === 2 || (dow(k) === 3 && CALC.includes(t.id)));   /* 화: 하교 후 다 끝내면 자유 · 수: 원리셈은 하교 후 */   /* 동물도감 반복: 간식 먹으며 강의 전에 (목은 바로 운동이라 저녁) */
    return tasks.filter(am).sort((a, b) => ['tc', 'anr', 'dj3', 'dj4', 'wj4', 'hs1', 'wj5', 'mn', 'mn2', 'bag'].indexOf(a.id) - ['tc', 'anr', 'dj3', 'dj4', 'wj4', 'hs1', 'wj5', 'mn', 'mn2', 'bag'].indexOf(b.id)).map(t => ({ t, time: '아침' })).concat(tasks.filter(pm).sort((a, b) => { const r = t => t.id === 'sch' ? 0 : t.id === 'hw' ? 1 : t.id === 'anr' ? 2 : 3; return r(a) - r(b); }).map(t => ({ t, time: '하교 후' })), tasks.filter(t => !am(t) && !pm(t)).sort((a, b) => a.id === 'anr' ? (b.id === 'ani' ? -1 : 1) : b.id === 'anr' ? (a.id === 'ani' ? 1 : -1) : 0).map(t => ({ t, time: '저녁' })));   /* 목요일 반복 한 판은 저녁 미션(동물도감) 바로 앞 */
  }
  /* 방학 (2026-12-21 확정): 평일 아침(밥+팀샬롯 → 독해 1지문) · 오전 8:30 단꿈(노트→강의) → 원리셈 → 빨강 → 독해 2번째 → 추비독 숙제(목·금)
     · 오후 13:00 반복 → 한능검 (화요일은 나머지까지 다 끝내면 자유) · 온리원은 영어 뒤 점심 전(둘째 과목은 한능검 뒤) · 저녁 18:40 (킥복싱 날) 으랏차차 → 동물도감 (한자는 낮, 2027-01-02)
     · 토 오전 10:00 원리셈 → 빨강 → 독해 → 추비독 강의 / 오후 14:00 단꿈독서 → 으랏차차 → 동물도감 → 한자도감 · 일 오전만 */
  const d = dow(k), lab = id => {
    if (id === 'tc') return '아침';
    if (isWE(k)) return d === 6 && ['ds2', 'urk', 'urw', 'bk', 'ani', 'hjd', 'el'].includes(id) ? '오후' : '오전';
    if (id === 'dj3' || id === 'dj4' || id === 'wj4' || id === 'hs1' || id === 'wj5' || id === 'mn' || id === 'mn2' || id === 'wr' || (id === 'el' && elWr(k))) return '아침';
    if (['note', 'dg42', 'dg51', 'w41', 'w42', 'c4', 'w43', 'w44', 'rd', 'rd3', 'dj3b', 'chA', 'chB', 'en', 'oo'].includes(id)) return '오전';
    if (['anr', 'hk', 'gc', 'oo2', 'hj4b'].includes(id) || d === 2) return '오후';   /* 한자는 킥복싱 가기 전 낮에 (2027-01-02) */
    return '저녁';
  };
  const WEO = ['jt', 'sci', 'w41', 'w42', 'c4', 'w43', 'w44', 'rd', 'rd3', 'dj3', 'dj4', 'wj4', 'hs1', 'wj5', 'ch2', 'ch3', 'ani', 'hjd', 'el'];   /* 주말 오전 순서 (추비독 강의는 문제집 뒤) */
  const key = r => r.time === '아침' ? (r.t.id === 'tc' ? 0 : ['mn', 'mn2', 'wr', 'el'].includes(r.t.id) ? 2 : 1) : isWE(k) && r.time === '오전' ? (WEO.indexOf(r.t.id) + 1 || 99) : isWE(k) && r.t.id === 'bk' ? ORDER.indexOf('urw') + 0.5 : ORDER.indexOf(r.t.id);
  const ordL = ['아침', '오전', '오후', '저녁'];
  return tasks.map(t => ({ t, time: lab(t.id) })).sort((a, b) => ordL.indexOf(a.time) - ordL.indexOf(b.time) || key(a) - key(b));   /* 아침은 밥 먹으며 팀샬롯 → 독해 1지문 */
}

/* ---------- 회독 표시 (단꿈노트) ----------
   한 문제에 표시가 쌓인다: ☆(1) → ☆○(2) → ☆☆(3) → ☆☆○(4) → ☆☆☆(5) → ☆☆☆○(6)
   별 개수 = 틀린 횟수, ○ = 결국 맞힘. 새 기록은 rvn에, 예전 rv(1 ☆ / 2 ☆☆ / 3 ✓)는 읽을 때만 바꿔 본다. */
const MARK = ['', '☆', '☆○', '☆☆', '☆☆○', '☆☆☆', '☆☆☆○'];
const OLD2NEW = { 1: 1, 2: 3, 3: 2 };
function markOf(s, id, ch, q) {
  const n = (((s.rvn || {})[id] || {})[ch] || {})[q];
  if (n != null) return Number(n) || 0;
  const o = (((s.rv || {})[id] || {})[ch] || {})[q];
  return o ? (OLD2NEW[o] || 0) : 0;
}
function marksOf(s, id, ch) {
  const out = {}, a = ((s.rv || {})[id] || {})[ch] || {}, b = ((s.rvn || {})[id] || {})[ch] || {};
  Object.keys(a).concat(Object.keys(b)).forEach(q => { const v = markOf(s, id, ch, q); if (v) out[q] = v; });
  return out;
}
/* 문제집 채점·오답 (2027-01-02 엄마): days[날짜].gr[칸] = { w: 틀린 문제 있었는지 0|1, fix: 'done' 고침 | 'mom' 엄마 확인 받고 남겨 둠, at } · 남겨 둔 오답을 나중에 고치면 fix:'later' */
const GR_IDS = ['w41', 'w42', 'c4', 'w43', 'w44', 'rd', 'rd3', 'dj3', 'dj4', 'wj4', 'hs1', 'wj5', 'hj4b'];
/* 독해 끝에 모르는 낱말 2개 — days[날짜].wd = [{ w: 낱말, m: 뜻 }] · 없으면 0 (2027-01-02 엄마) */
const WD_IDS = ['dj3', 'dj4', 'wj4', 'hs1', 'wj5'];
const wdList = (s, k) => { const x = (s.days[k] || {}).wd; return x && typeof x === 'object' ? Object.values(x).filter(y => y && y.w) : []; };
const wdWeek = (s, T) => { const out = []; for (let i = 6; i >= 0; i--) out.push(...wdList(s, addD(T, -i))); return out; };
const grHeld = (s, T, id) => Object.keys(s.days || {}).filter(k => k < T && ((((s.days[k] || {}).gr || {})[id]) || {}).fix === 'mom').sort();   /* 아직 안 고친 날들 */
/* 미니논술 2단계(51~100번): 빙고판에서 골라 쓴 주제 번호 — days[날짜].mnn (2027-01-02 엄마) */
const MN2_FROM = 51, MN2_TO = 100;
const mn2Used = (s, skip) => Object.entries(s.days || {}).filter(([k, d]) => k !== skip && d && d.mnn && (d.c || {}).mn2 != null).map(([, d]) => Number(d.mnn)).sort((a, b) => a - b);
const starCount = (s, id, ch) => Object.keys(marksOf(s, id, ch)).length;
/* 1회독 ☆ 기록을 했는지 (rvd/<책>/<차시> = 기록한 시각) — '기록 안 함'과 '다 맞음(☆ 0개)'을 구분 (2026-12-21) */
const rvRecorded = (s, id, ch) => !!(((s.rvd || {})[id] || {})[ch]);
const RV_CUT = '2026-12-22';   /* 2026-12-21 엄마: 그동안 ☆ 기록이 없어 2·3회독을 할 수 없음 → 12/21 강의(4-2 8차시)의 1회독부터 새로 시작. 그 전 노트는 기록 없으면 2·3회독 안 함 */   /* 이날부터 1회독한 노트는 ☆ 기록이 없으면 2·3회독을 지우지 않고 기록부터 하게 함 (그 전 노트는 예전 규칙) */
const rvSkip = (s, x) => starCount(s, x.id, x.ch) === 0 && (rvRecorded(s, x.id, x.ch) || !x.r1 || x.r1 < RV_CUT);
function allMarks(s) {
  const L = [], ids = new Set(Object.keys(s.rv || {}).concat(Object.keys(s.rvn || {})));
  ids.forEach(id => { const chs = new Set(Object.keys((s.rv || {})[id] || {}).concat(Object.keys((s.rvn || {})[id] || {})));
    chs.forEach(ch => Object.entries(marksOf(s, id, ch)).forEach(([q, v]) => L.push({ id, ch: Number(ch), q: Number(q), v }))); });
  return L;
}

/* ---------- 걸린 시간 (시행착오 기간) : days/<날짜>/t/<칸> = { s: 시작, e: 끝 } ---------- */
/* 영어 쓰는 법: 보고 → 가리고 → 듣고. 고친 문장(+작은 점) 2개 이하인 날이 3번 이어지면 다음 단계, 6개 이상이면 한 단계 아래. 엄마가 리모컨에서 바꾸면(cfg.enwm = {m, at}) 그날부터 그 단계에서 다시 셈 */
const EN_WM = ['보고', '가리고', '듣고'];
function enWm(s, T) { let lv = 0, c = 0; const o = (s.cfg || {}).enwm; let used = !o;
  Object.keys(s.days || {}).sort().forEach(k => { if (k >= T) return; if (!used && k >= o.at) { lv = Number(o.m) || 0; c = 0; used = true; }
    const g = ((s.days[k] || {}).gs || {}).en, v = (g || {}).v || {}; if (!g || !g.done || String(v.bf ?? '') === '' || v.wm !== EN_WM[lv]) return;
    const n = Number(v.bf); if (n <= 2) c++; else c = 0; if (n >= 6 && lv > 0) { lv--; c = 0; } else if (c >= 3 && lv < 2) { lv++; c = 0; } });
  if (!used && T >= o.at) lv = Number(o.m) || 0;
  return EN_WM[lv]; }
/* 걸린 시간이 너무 짧은지 (엄마 리모컨 주황 표시, 2026-12-26): 독해 15분 미만 · 영어 원서 월·수 20분, 화·목·금 25분 미만 */
const takeMin = x => x && x.s && x.e && x.e > x.s ? Math.max(1, Math.round((x.e - x.s - (x.pm || 0)) / 60000)) : null;
/* 2027-01-02 엄마: 독해 10분 미만 · 문제집과 단꿈노트 ①은 잡아 둔 시간의 3분의 1도 안 되면 (빨강도형 7분, 원리셈 9분) */
const takeLow = (k, id) => WD_IDS.includes(id) || id === 'dj3b' ? 10 : id === 'en' ? ([1, 3].includes(dow(k)) ? 20 : 25) : GR_IDS.includes(id) || id === 'note' ? Math.ceil(DUR[id] / 3) : 0;
const takeBad = (s, k, id) => { const d = s.days[k] || {}, x = (d.t || {})[id], m = takeMin(x); if (m == null || (d.c || {})[id] == null || m >= takeLow(k, id)) return false;
  if (id === 'note') return !!(d.nr || {}).n1 && !x.late;   /* ☆만 보는 ②⑦ 날은 짧은 게 당연 */
  return WD_IDS.includes(id) || id === 'en' || !x.late; };
function timeStats(s, since) {
  const out = {};
  Object.entries(s.days || {}).forEach(([k, d]) => {
    if (since && k < since) return;
    Object.entries((d && d.t) || {}).forEach(([id, x]) => {
      if (!x || !x.s || !x.e || x.e <= x.s || x.late || x.auto) return;   /* 늦게 시작한 칸은 실제 시간이 짧게 잡혔을 수 있어 평균에서 뺌 */
      const m = Math.round((x.e - x.s - (x.pm || 0)) / 60000); if (m < 1 || m > 240) return;
      (out[id] = out[id] || []).push(m);
    });
  });
  return out;
}

/* 황금 도장: 지오가 '다 했어요'를 누른 날 (엄마가 리모컨에서 취소하면 done이 지워지고 cx에 취소 기록만 남음) */
const gold = (s, k) => !!((s.days[k] || {}).done);
const excused = (s, k) => !!((s.days[k] || {}).ex);
/* ---------- 🤒 아픈 날 (2026-12-26 엄마와 정함) ----------
   days[k].sk = { at: 지오가 누른 때, st: 'wait'|'ok'|'no', ans: 엄마가 답한 때, well: '이제 괜찮아' 누른 때, mom: 엄마가 먼저 누름 }
   지오가 알리면 바로 알람 꺼짐 → 엄마가 리모컨에서 확인하면 ex=true(사정 있는 날과 같은 규칙: −500 없음 · 1/4 주부터 메달은 주말에 채우기) · '아니에요'면 10분 뒤 알람 다시
   쉬는 날에 다 해서 황금 도장을 받으면 도장만 세고 메달 기준은 안 줄어듦 · 12월 으랏차차 일요일 채우기에서도 쉰 날은 뺌 (SICK_FROM부터) */
const SICK_FROM = '2026-12-26', SICK_HOLD = 10 * 60000;
const sickOf = (s, k) => (s.days[k] || {}).sk || null;
const sickWait = (s, k) => { const x = sickOf(s, k); return !!x && x.st === 'wait'; };
const sickRest = (s, k) => { const x = sickOf(s, k); return !!x && x.st !== 'no' && !x.well; };   /* 지금 쉬는 중 */
const sickList = (s, T, n) => { const out = []; for (let i = 0; i < (n || 31); i++) { const k = addD(T, -i); if (sickWait(s, k)) out.push(k); } return out; };

/* ---------- 🏅 성실 메달 (2027-01-01 엄마가 정함) ----------
   1/4(월) 주부터: 월~금 황금 도장 다섯 칸을 이으면 1개. 그냥 빠진 평일은 주말로 못 채움
   아픈 날·사정 있는 날(ex)은 −500 없음 + 토·일 황금 도장 하나로 쉰 평일 하루를 채움 (기준은 늘 5칸)
   그 전 주는 예전 기준(7일 중 5개, 쉰 날만큼 줄어듦) 그대로 — 이미 받은 메달은 지우지 않음 */
const MEDAL2 = '2027-01-04';
function medalWeek(s, m, upto) {   /* cells: g 도장 · f 쉰 날을 주말로 채움 · s 쉰 날(아직) · x 빠짐 · - 아직 */
  const T = today(), D = i => addD(m, i), on = k => k <= upto && gold(s, k);
  const cells = [0, 1, 2, 3, 4].map(i => { const k = D(i); return on(k) ? 'g' : excused(s, k) || sickWait(s, k) ? 's' : k < T && k <= upto ? 'x' : '-'; });
  const we = [5, 6].map(D), wg = we.filter(on).length, open = we.filter(k => !on(k) && (k === T ? !sickRest(s, k) : k > T && !excused(s, k) && !sickWait(s, k))).length;   /* 오늘 '이제 괜찮아'를 누른 주말은 다시 채울 수 있음 */
  const rest = cells.filter(c => c === 's').length; let f = wg;
  cells.forEach((c, i) => { if (c === 's' && f > 0 && excused(s, D(i))) { cells[i] = 'f'; f--; } });
  const g = cells.filter(c => c === 'g' || c === 'f').length;
  return { mon: m, v2: true, cells, g, need: 5, rest: cells.filter(c => c === 's').length, spare: f, medal: g >= 5, dead: cells.includes('x') || rest > wg + open };
}
/* 지오에게 보여 줄 한 줄 (새 기준 주) */
function medalSay(w) {
  if (w.medal) return '다섯 칸을 모두 이었어! 이번 주 성실 메달 획득 🏅';
  if (w.dead) return '모은 메달은 그대로 있어. 오늘 할 일 끝까지 하고, 다음 주 월요일에 메달 도전 다시 출발!';
  const left = [0, 1, 2, 3, 4].filter(i => w.cells[i] === '-').map(i => WD[i + 1]);
  if (left.length === 5) return '월요일부터 한 칸씩! 다섯 칸을 이으면 성실 메달이야';
  if (!left.length && w.spare >= w.rest) return '황금 도장은 다 모았어! 쉰 날 확인만 끝나면 성실 메달이야';
  if (!left.length) return `쉰 날 ${w.rest}칸을 토요일이나 일요일 황금 도장으로 채우면 성실 메달이야`;
  return `${w.g ? w.g + '칸 성공! ' : ''}${left.join('·')}요일을 이어 가${w.rest ? `고, 쉰 날 ${w.rest}칸은 토·일 황금 도장으로 채우` : ''}면 성실 메달이야`;
}
/* 오늘 황금 도장이 이번 주 메달 칸이 되는지 (평일이면 이어지는 중일 때, 주말이면 채울 쉰 날이 있을 때) */
function medalToday(s, T) { const m = monOf(T); if (m < MEDAL2) return false; const w = medalWeek(s, m, T); return !w.dead && !w.medal && (isWD(T) || w.rest > w.spare); }
/* 오늘 황금 도장이 없으면 이번 주 메달이 끝나는지 (쉬는 날은 주말에, 토요일은 일요일에 채울 수 있으면 아님) */
function medalBreak(s, T) { if (!medalToday(s, T)) return false; if (isWD(T)) return !excused(s, T) && !sickWait(s, T);
  const w = medalWeek(s, monOf(T), T), n = addD(T, 1); return w.rest - w.spare > (dow(T) === 6 && !excused(s, n) && !sickWait(s, n) ? 1 : 0); }
function weeks(s, upto) {
  upto = upto || today(); const out = [];
  for (let m = monOf(START); m <= upto; m = addD(m, 7)) {
    if (m >= MEDAL2) { out.push(medalWeek(s, m, upto)); continue; }
    let g = 0, ex = 0;
    for (let i = 0; i < 7; i++) { const k = addD(m, i); if (k < START || k > upto) continue; if (gold(s, k)) g++; if (excused(s, k) && !(k >= SICK_FROM && gold(s, k))) ex++; }
    const need = Math.max(1, 5 - ex);
    out.push({ mon: m, g, ex, need, medal: g >= need });
  }
  return out;
}

/* 소원권: 성실 메달 3개마다 1장 (기본) + 완결 증서 N장마다 깜짝 보너스 1장 (N은 엄마 리모컨, 기본 5 · 지오에겐 기준 안 보임) */
const bonusEvery = s => Math.max(1, Number((s.cfg || {}).bonusEvery) || 5);
function rewards(s, comp) {
  const W = weeks(s);
  const M = W.filter(w => w.medal).length;
  const C = Object.keys(comp.done).filter(id => comp.done[id] !== '시작 전').length;
  /* 2026-12-15부터 성실 메달 소원권 대신 '🎯 큰 소원 목표' — 소원권은 완결 보너스만 */
  const reg = 0, bonus = Math.floor(C / bonusEvery(s));
  const used = Object.values(s.wish).filter(w => !w.kind || w.kind === 'bonus').length;
  const avail = Math.max(0, reg + bonus - used);
  return { M, C, reg, bonus, used, avail, medalNow: M % 3, weeks: W };
}

/* ---------- 멘트 ---------- */
const MENT = [
  '오늘의 지오, 시작이 반이야! 첫 칸부터 쾅 찍어 보자',
  '한 권 끝내는 사람이 진짜 고수야 🥋',
  '어제의 지오보다 한 칸 더! 그거면 충분해',
  '꾸준함은 지오의 새 필살기야',
  '완결 도장은 아무나 못 받아. 지오는 받을 거야',
  '천천히 가도 멈추지만 않으면 이기는 거야',
  '오늘도 한 줄 격파하러 가 볼까?',
  '지오 수첩에 빨간 도장이 쌓이고 있어. 멋지다!',
  '틀린 문제는 보물 지도야. 별표가 길을 알려 줘',
  '오늘 하루도 지오답게, 끝까지!',
  '작은 도장이 모여서 큰 완결이 돼',
  '머리도 쑥쑥, 실력도 쑥쑥 자라는 중!',
  '오늘 할 일, 지오라면 거뜬하지',
  '도장 수첩이 지오를 기다리고 있어',
  '끝까지 하는 사람이 제일 멋져. 바로 지오처럼!',
  '하나씩, 차근차근. 그게 지오의 방식이야',
  '어려운 문제도 두 번 보면 친구가 돼',
  '오늘 찍는 도장 하나가 내일의 자신감이야',
  '지오의 꾸준함, 오늘도 출발!',
  '연필 잡은 지오는 무적이야',
  '노력은 절대 사라지지 않아. 수첩에 다 남아 있어',
  '한 칸 한 칸, 지오만의 길을 만드는 중',
  '오늘은 어떤 도장이 찍힐까? 기대된다!',
  '시작했으면 끝까지! 지오는 할 수 있어',
  '반짝이는 황금 도장, 오늘도 받아 보자',
];
function mention(s, comp, rw, k) {
  if (sickRest(s, k)) return '오늘은 몸이 먼저야. 푹 쉬고 다시 만나자';
  const seed = Number(k.replace(/-/g, '')) % 997;
  const pick = (arr) => arr[seed % arr.length];
  const tasks = tasksFor(s, k, comp);
  if (gold(s, k)) return pick(['오늘 황금 도장 쾅! 지오 정말 멋져 🌟', '오늘 할 일 완료! 내일의 지오도 기대할게', '황금 도장 받은 날! 오늘의 지오 최고야', '끝까지 해낸 지오, 박수 짝짝짝!']);
  const soon = Object.values(ITEMS).filter(it => it.total && !comp.done[it.id] && it.target && comp.prog[it.id] > 0)
    .map(it => ({ it, left: it.total - comp.prog[it.id] })).sort((a, b) => a.left - b.left)[0];
  const wk = rw.weeks[rw.weeks.length - 1];
  const opts = [];
  if (soon && soon.left <= (soon.it.unit === '쪽' ? 9 : 3)) opts.push(`${soon.it.name}, 완결까지 딱 ${soon.left}${soon.it.unit === 'Day' ? ' Day' : soon.it.unit}! 거의 다 왔어`);
  if (wk && !wk.medal && !wk.dead && wk.need - wk.g === 1 && (!wk.v2 || medalToday(s, k))) opts.push('성실 메달까지 황금 도장 하나만 더!');
  if (rw.avail > 0) opts.push('소원권이 도착했어! 지니가 기다리고 있대 ✨');
  if (tasks.length && tasks.every(t => t.checked)) opts.push('다 했다! 이제 "다 했어요"를 꾹 눌러 봐');
  const pool = MENT.concat((s.cfg.ment && Object.values(s.cfg.ment)) || []);
  return opts.length ? pick(opts) : pick(pool);
}

/* ---------- 엄마의 응원 (미리 쌓아 둔 글, 하루 하나 · 엄마가 그날 직접 쓰면 그 글) ---------- */
const CHEER = [
  /* 엄마가 직접 준 말 */
  '지오야 넌 할수있어!',
  '우리지오 정말 대견해! 벌써 {n}일차야♥️',
  '끝!까!지! 끝!까!지!',
  '우리딸 오늘도 화이팅^^',
  '지오야 할만해?????',
  '이 학습법을 익히는거야 어떤패턴인지 보일꺼야! 언제냐구? 언젠간 ㅎㅎ',
  '지오도 참~~~ 지오도 차~~암',
  '마이엔젤 사랑해♥️',
  '엄마는 언제나 지오편 : )',
  '지오는 한다면 해버린닷!!!!!!',
  /* 같은 말투로 (약속·지어낸 일 없이) */
  '오늘도 한 칸씩 쾅쾅! 우리 지오 최고♥️',
  '지오야~ 오늘 동그라미 몇 개 그릴 거야? ㅎㅎ',
  '천천히 해도 괜찮아. 멈추지만 마!',
  '틀리면 별표! 별표는 보물 지도야 ⭐',
  '시작이 반! 지오는 벌써 반 했지롱',
  '어려워도 괜찮아~ 다시 보면 보여!',
  '지오 최고! 지오 짱! 지오 만세!!!',
  '꾸준한 지오가 제일 강해💪',
  '사랑하는 우리 딸, 오늘도 반짝반짝✨',
  '하기 싫은 날도 해내는 지오, 진짜 대단해!',
  '한 문제 한 문제가 지오 실력이 되는 중~',
  '지오야 숨 한 번 크게! 자 출발~',
  '오늘의 지오도 응원해♥️ 내일의 지오도 응원해♥️',
  '지오야, 너 생각보다 엄청 많이 컸어!',
  '도장 수첩이 점점 빨개지는 중~~',
  '실수는 괜찮아! 다시 하면 되는 거야^^',
  '우리 지오는 끝까지 하는 사람!',
  '오늘도 지오답게 쭉쭉~',
  '엄마 딸 화이팅!!! 화이팅!!! 화이팅!!!',
  '지오야 사랑해♥️ 많이 많이♥️',
  '한 걸음씩, 한 칸씩, 한 도장씩!',
  '똑똑해지는 소리 들린다~ 똑똑똑 ㅎㅎ',
  '별표 친 문제는 다음엔 동그라미 받을 거야~',
  '어제보다 딱 한 칸만 더!',
  '지오의 꾸준함 = 지오의 필살기',
  '오늘도 도장깨기 출~발!',
  '힘들면 잠깐 쉬고 다시! 그것도 실력이야',
  '지오야 오늘도 멋지게 가 보자고~',
  '엄마는 지오가 너무 자랑스러워♥️',
  '완결까지 고고고!!!',
  '지오 머릿속에 지식 쌓이는 중... 띵동!',
  '오늘 할 일, 지오라면 거뜬하지^^',
  '우리 지오 꾸준함 실화냐?!',
  '공부하는 지오 = 세상에서 제일 멋진 지오',
  '하나만 끝내도 대단한 거야. 오늘도 시작!',
  '지오야~ 오늘도 한 번 해 보자고~ ㅎㅎ',
  '우리 딸 머리 쓰담쓰담♥️',
  '끝까지 가는 사람이 이기는 거야! 지오처럼!',
  '오늘도 지오는 지오를 이긴다!',
  /* 엄마가 준 말 (같이 공부하는 사이) */
  '엄마도 힘을낼께! 지오도 힘내!',
  '우리 같이 공부 뽀개버리즈아!!!!!',
  '포기란 배추썰때나 하는거쥐 ㅎㅎ',
  '엄마가 더 열심히 할께 우리 지오도 힘내 : )',
  /* 같은 결로 (동병상련·웃음) */
  '엄마랑 지오는 공부 동지! 동지여 힘내라 ㅋㅋ',
  '공부는 힘들지만~ 우리 둘이면 거뜬~',
  '지오야 우리 둘 다 도장 깨러 간다~ 출동!',
  '공부야 기다려라~ 지오가 간다!!',
  '졸리면 기지개 쭉~ 하품은 3초만 ㅎㅎ',
  '머리야 힘내라~ 지오 머리 파이팅! ㅋㅋ',
];
/* 날마다 순서를 섞어 하나씩 — 한 바퀴 다 돌기 전에는 겹치지 않음 */
const CHEER_ORDER = (() => { const a = CHEER.map((_, i) => i); let x = 20261207; for (let i = a.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) % 2147483648; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
function cheerOf(s, k) {
  const own = ((s.cfg || {}).cheer || {})[k];
  if (own) return { text: own, mom: true };
  const n = Math.max(0, diffD(START, k));
  return { text: CHEER[CHEER_ORDER[n % CHEER.length]].replace('{n}', n + 1), mom: false };
}

/* ---------- 🎯 큰 소원 목표 ----------
   지오가 큰 소원 하나를 먼저 정함 → 성실 메달 3개를 모으면 이룸 (2027-01-01 전에 정한 소원만 황금 도장 15칸)
   가는 길 메달 1개·2개(예전 소원은 5칸·10칸)에 깜짝 선물(부스터): 지니가 예시 3개를 보여 주고 지오가 고름 → 엄마 승인
   작은 소원을 따로 빌 수는 없음 · 칸은 줄지 않음(빠진 날은 용돈 지갑이 맡음) */
const GOAL_N = 15, GOAL_STOPS = { 5: 'mini', 10: 'date' };
/* 2027-01-01부터 정하는 큰 소원은 '성실 메달 3개' (1개 🍬 · 2개 🎁 · 3개 🌟). 그 전에 정한 소원은 약속대로 황금 도장 15칸
   깜짝 선물을 받았다는 표시는 둘 다 s5(🍬)·s10(🎁)을 씀 */
const GOAL_MEDAL_AT = Date.parse('2027-01-01T00:00:00+09:00');
const goalMedal = g => !!g && (g.at || 0) >= GOAL_MEDAL_AT;
const goalN = g => goalMedal(g) ? 3 : GOAL_N;
const goalStep = (g, n) => goalMedal(g) ? n / 5 : n;   /* 선물 5·10이 열리는 칸 수 */
const goalCnt = (s, g, upto) => goalMedal(g) ? `🏅 ${goalProg(s, g, upto)}/3` : `${goalProg(s, g, upto)}/${GOAL_N}`;
/* 메달 소원이 세는 주: 정한 주의 월요일부터 · 앞 소원을 이루는 데 쓴 메달은 다시 안 셈 */
function goalMedalWeeks(s, g, upto) {
  let from = monOf(g.from); if (from < MEDAL2) from = MEDAL2;
  const prev = Object.values(s.wish || {}).filter(w => w.kind === 'goal' && w.reachedAt && goalMedal(w) && (w.at || 0) < (g.at || 0)).sort((a, b) => b.at - a.at)[0];
  if (prev) { const u = goalMedalWeeks(s, prev, prev.reachedDay || upto), last = u[Math.min(3, u.length) - 1]; if (last && last >= from) from = addD(last, 7); }
  return weeks(s, upto).filter(w => w.mon >= from && w.medal).map(w => w.mon);
}
const GIFTS0 = {   /* 조건은 하나만 — '친구랑 ○○'처럼 두 가지가 걸리지 않게 (누구랑 쓰든 그 권리가 생기는 것) */
  mini: ['🎮 게임 15분 더', '🍬 편의점 간식 1개', '🎲 보드게임 한 판', '🛌 토요일 30분 늦잠'],
  date: ['🎬 영화관', '🍔 햄버거 세트', '🍢 떡볶이', '📸 인생네컷', '🎤 코인노래방', '🧁 베이킹'],
  big: ['🍲 마라탕', '🧸 키즈카페', '🎢 놀이동산', '🐶 애견카페', '🤸 트램폴린 파크', '🎳 볼링'],
};
const giftList = (s, kind) => { const g = ((s.cfg || {}).gifts || {})[kind]; return Array.isArray(g) && g.length ? g : GIFTS0[kind]; };
/* 엄마가 리모컨에서 '보이기'로 고른 선물만 (cfg.giftsOn[kind] — 없으면 전부) · 2026-12-21 */
const giftShown = (s, kind) => { const all = giftList(s, kind), on = ((s.cfg || {}).giftsOn || {})[kind]; if (!Array.isArray(on)) return all; const a = all.filter(x => on.includes(x)); return a.length ? a : all; };
const giftPick = (s, kind, seed) => { const a = giftShown(s, kind).slice(); let x = 0; for (const ch of String(seed)) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
  for (let i = a.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) >>> 0; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, 3); };
function goalNow(s) {   /* 지금 달려가는 큰 소원 (이룬 것 빼고 가장 최근) */
  const gs = Object.entries(s.wish || {}).filter(([, w]) => w.kind === 'goal').map(([id, w]) => Object.assign({ id }, w)).sort((a, b) => (a.at || 0) - (b.at || 0));
  const g = gs[gs.length - 1]; return g && !g.reachedAt ? g : null;
}
function goalProg(s, g, upto) {
  if (goalMedal(g)) return Math.min(3, goalMedalWeeks(s, g, upto || today()).length);
  let n = 0; for (let k = g.from; k <= (upto || today()); k = addD(k, 1)) if (gold(s, k)) n++;
  return Math.min(GOAL_N, n);
}

/* ---------- 소원 ---------- */
const REDO = {
  big: '이 소원은 마법 가루가 너무 많이 필요해! 조금 작은 소원을 빌어볼래?',
  body: '이 소원은 몸을 튼튼하게 하는 마법이 아니야. 다른 소원을 빌어볼래?',
  clear: '소원이 조금 흐릿하게 보여. 더 자세히 적어 줄래?',
  later: '이 소원은 지금은 마법이 닿지 않아. 다른 소원을 빌어볼래?',
};
const REDO_LABEL = { big: '너무 큰 소원', body: '몸에 좋지 않은 소원', clear: '더 자세히', later: '지금은 어려움' };

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rid = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); };
