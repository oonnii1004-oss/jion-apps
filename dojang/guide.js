/* 도장깨자 공부 방법 안내 (2026-12-26 엄마와 정함) — index.html에서만 씀
   1) 네 걸음: 만나기 → 해 보기 → 맞춰 보기 → 다시 만나기 (모든 과목이 같은 틀)
   2) 단계별 화면: 독해 · 끄적끄적 글쓰기 (사진까지 올려야 끝) · 영어 원서는 english.js
   방학 첫날(1/7)부터 켜짐. 과목마다 처음 2주는 다 보여 주고, 다음 3주는 이름만, 그다음은 스스로 떠올리기 */
const GS_START = VAC_START;

/* ---------- 문구 ---------- */
const FS=["만나기", "해 보기", "맞춰 보기", "다시 만나기"],FD=['듣거나 읽으면서 처음 만나','답을 안 보고 내 힘으로 해','맞았는지 보고 표시해','잊을 만할 때 한 번 더 봐'],FM=[["단꿈수학", "평일 오전", "새로운 개념을 처음 만나는 시간이야.", ["강의를 들어. 선생님이 멈추면 나도 멈추고 생각해 봐.", "앱 문제를 혼자 풀어. 강의를 다시 틀지 말고 먼저 떠올려 봐.", "채점하고, 틀린 문제에 ☆를 해.", "내일부터 단꿈노트 ①②⑦에서 세 번 더 만나."], [["강의가 이해가 안 돼", "그 부분만 한 번 더 들어. 그래도 모르면 ☆ 하고 다음으로 가."], ["문제가 너무 어려워", "그림이나 식을 하나라도 써 봐. 5분 생각해도 모르면 ☆!"]]],
["단꿈노트", "수학 강의 다음 날부터", "잊을 만할 때 다시 풀면 오래 기억나.", ["앱에서 오늘 할 번호를 봐. ⑦ → ② → ① 순서로 해.", "①은 처음부터 다 풀고, ②와 ⑦은 ☆ 문제만 풀어. 답은 가리고!", "틀리면 ☆. 다시 풀어서 맞으면 ☆에 ○, 또 틀리면 ☆ 하나 더. 다 하면 사진 찰칵.", "①을 한 다음 날 ②, 일주일 뒤 ⑦. 날짜는 앱이 알려 줘."], [["☆가 하나도 없어", "그럼 ②와 ⑦은 할 게 없어. 다 맞힌 거야!"], ["또 틀렸어", "괜찮아. ☆가 많은 문제가 제일 많이 늘 문제야."]]],
["연산", "월·수·금·주말", "손이 저절로 움직이면 어려운 문제에 힘을 쓸 수 있어.", ["맨 위 보기 문제를 눈으로 한 번 따라가.", "한 줄씩 차례로 풀어. 빨리보다 정확하게!", "채점하고 틀린 문제에 ☆.", "덮기 전에 ☆ 문제만 한 번 더 풀어."], [["자꾸 실수해", "받아올림한 숫자를 작게 적어 둬. 실수가 확 줄어."]]],
["도형", "화·목·주말", "머릿속으로 모양을 돌리고 뒤집는 힘이 자라.", ["그림을 보고, 풀기 전에 어떤 모양이 될지 먼저 떠올려.", "직접 그리거나 표시하면서 풀어.", "채점하고, 틀린 그림은 어디가 다른지 짚어 봐. ☆도!", "덮기 전에 ☆ 문제만 한 번 더."], [["머릿속에 안 그려져", "종이를 잘라서 진짜로 돌려 봐."]]],
["독해", "월~토 아침", "글에서 중요한 말을 찾는 눈이 생겨.", ["문단마다 키워드에 ○, 중심문장에 밑줄, 옆에 내 말로 한 줄.", "글 전체 중심문장을 한 문장으로 쓰고, 그다음 문제를 풀어.", "채점하고, 틀린 문제는 지문에서 답이 있는 곳에 밑줄.", "문단 옆에 쓴 한 줄만 이어서 읽어 봐. 글 전체가 다시 떠올라!"], [["요약을 뭐라고 쓰지?", "그 문단에 제일 많이 나온 낱말을 찾고, 그게 어쨌는지 써."]]],
["끄적끄적 글쓰기", "월·수 쓰기, 금 고쳐 쓰기", "내 마음을 남이 알아듣게 쓰는 연습이야.", ["책에서 기억나는 장면 하나를 떠올려.", "누가·어디서·뭘 했는지, 내 마음과 이유를 공책에 써.", "소리 내어 읽고 사진을 올려.", "금요일에 다시 만나서 파란 펜으로 더 멋지게!"], [["쓸 게 없어", "책을 넘기다가 손이 멈춘 쪽! 거기가 네 장면이야."]]],
["미니논술", "화·목 아침", "내 생각에 이유를 붙이는 연습이야.", ["책에서 다음 차례 주제를 펴.", "\"내 생각은 ___. 왜냐하면 ___.\" 두 문장을 써.", "\"왜냐하면\" 뒤가 진짜 이유인지 읽어 봐.", "다음번엔 반대편이 되어 이유를 하나 떠올려 봐."], [["둘 다 좋아", "조금이라도 더 좋은 쪽을 골라. 정답은 없어!"]]],
["영어 원서", "월·수 읽기, 화·목 쓰기, 금 확인", "소리가 먼저, 글자는 그다음이야.", ["월·수: 눈 감고 듣고, 들린 소리 그대로 따라 해.", "화·목: 어제 읽은 이야기를 소리 내어 읽으면서 써.", "금: 음원과 같이 출발해서 같이 도착하는지 봐.", "다음 읽는 날, 맨 처음에 지난 이야기를 한 번 더 읽어."], [["발음이 이상해", "발음은 천천히 좋아져. 이어지는 느낌만 똑같이!"], ["틀리게 썼어", "지우지 말고 바로 밑에 파란 펜으로 다시 써."]]],
["한능검 강의", "2/12까지 월·화·목·금 오후", "역사 이야기를 순서대로 쭉 만나는 시간이야.", ["큰별쌤 강의를 들어. 다 들으면 10분 쉬기.", "바로 확인학습 문제를 풀어.", "채점하고, 틀린 문제는 해설의 ❶❷❸ 단서를 찾아 읽어.", "2월 15일부터 기출문제에서 다시 만나."], [["이름이 너무 많아", "다 외우지 말고, 누가 무슨 일을 했는지만 잡아."]]],
["시대별 기출", "2/15부터 오후", "시험에 나온 문제로 역사를 다시 만나.", ["이 시대에 무슨 일이 있었는지 하나만 떠올려.", "문제를 풀어. 몰라도 네 생각으로 답을 하나 골라.", "채점하고, 해설에서 단서를 찾아 본문에 동그라미.", "단꿈노트처럼 ①②⑦! 날짜는 앱이 알려 줘."], [["모르는 문제가 많아", "처음엔 다 그래. 두 번째, 세 번째에 맞히는 게 진짜야."]]],
["추비독", "숙제 목·금, 강의 토", "내가 먼저 풀고, 선생님 생각과 맞춰 보는 공부야.", ["목·금: 지문을 읽어.", "문제를 풀고 채점까지 해. 목은 앞부분, 금은 뒷부분.", "토: 강의를 들으면서 선생님은 답을 어떻게 찾는지 봐.", "틀린 문제를 고치고, 왜 틀렸는지 한마디 적어."], [["강의가 길어", "수업이 두 개로 나뉘어 있어. 사이에 꼭 쉬어!"]]],
["한자 4B", "2/15부터 월·수·금", "한자를 알면 처음 보는 낱말도 뜻을 맞힐 수 있어.", ["한자를 보고 뜻과 소리를 말해. \"고칠 개!\"", "순서대로 쓰면서 한 번 더 말해.", "그 한자가 들어간 낱말의 뜻을 맞혀 봐.", "다섯 글자마다 정리 두 쪽에서 다시 만나."], [["자꾸 까먹어", "그 한자가 든 낱말 하나만 기억해. 글자가 따라와."]]],
["으랏차차", "방학엔 매일 1권, 3월엔 금·토", "한능검에 나올 사람들을 이야기로 미리 만나.", ["제목과 표지를 보고 무슨 이야기일지 맞혀 봐.", "끝까지 읽어. 외우지 말고 재미있게!", "누가 무슨 일을 했는지 한마디로 말하고 스티커를 붙여.", "한능검 강의에서 같은 사람이 나오면 \"어, 나 알아!\""], [["모르는 말이 나와", "그림을 보고 짐작하고 계속 읽어."]]],
["단꿈독서 · 독후감 책", "단꿈독서 토, 책 화·토", "단꿈독서는 편하게 듣고, 책에서는 글쓰기에 쓸 장면을 모아.", ["이야기를 듣거나 책을 읽어.", "책을 읽다가 마음에 남는 장면이 나오면 그 쪽에 쪽지를 붙여.", "왜 거기서 멈췄는지 한마디로 말해 봐.", "글쓰기 날에 그 장면을 꺼내서 써."], [["다 재미있어", "그중에 제일 먼저 떠오르는 하나만!"]]],
["팀샬롯 강의", "매일 아침", "밥 먹으면서 영어 소리에 귀를 여는 시간이야.", ["먹으면서 편하게 들어.", "들리는 말 하나를 소리 내어 따라 해.", "오늘 배운 말 하나를 우리말로 떠올려 봐.", "오전 영어 시간에 17시제로 다시 만나."], [["잘 안 들려", "괜찮아. 아는 말 하나만 잡으면 돼."]]],
["온리원", "평일마다 (방학엔 영어 다음, 점심 전)", "5학년에서 배울 걸 미리 만나 두는 시간이야.", ["오늘 과목 강의를 봐.", "이어서 나오는 문제를 풀어.", "틀린 문제는 설명을 읽고 바로 고쳐.", "학교에서 배울 때 \"아, 이거!\" 하고 다시 만나."], [["오늘 두 과목이야", "하나는 점심 전에, 하나는 한능검 다음에 해. 칸이 따로 있어."]]],
["동물도감 · 한자도감", "동물 월~토, 한자 토·일", "짧게 자주 만나면 저절로 외워져.", ["새로 나온 것을 봐.", "반복 한 판을 해.", "틀린 것만 다시 봐.", "내일 또 나와. 매일 조금씩이 비결이야!"], [["틀린 게 또 나와", "앱이 일부러 다시 보여 주는 거야. 곧 친구가 돼."]]],
["단꿈과학", "2/14부터 일요일 오전", "과학에서 쓰는 말의 뜻을 알면 과학책이 술술 읽혀.", ["지난번에 배운 용어 2개를 안 보고 말해 봐. 그다음 강의를 들어.", "선생님과 함께 워크북을 채워.", "워크북을 덮고 오늘 배운 용어 2개를 내 말로 설명해. 그다음 펴서 맞는지 봐.", "다음 과학 날, 맨 처음에 그 용어를 또 말해 봐."], [["설명하다가 막혔어", "워크북에서 그 용어만 다시 보고, 덮고 한 번 더 말해 봐."], ["내 말이 맞는지 모르겠어", "워크북에 있는 뜻과 비교해 봐. 빠진 말이 있으면 그걸 넣어서 다시!"]]],
["미니논술 2단계", "1단계를 다 쓴 다음, 화·목 아침", "쓰고 싶은 주제를 내가 고르면 할 말이 더 많아져.", ["빙고판에서 아직 안 쓴 주제 하나를 골라.", "\"내 생각은 ___. 왜냐하면 ___.\" 두 문장을 써.", "\"왜냐하면\" 뒤가 진짜 이유인지 읽어 봐. 그리고 앱에 주제 번호 적기!", "다음번엔 반대편이 되어 이유를 하나 떠올려 봐."], [["뭘 고를지 모르겠어", "눈에 제일 먼저 들어온 주제로 골라. 나머지는 다음에 쓰면 돼!"]]]];

const DAYF=[['아침','읽고 쓰기','독해 · 글쓰기','조용한 아침에 글로 머리를 깨워.'],['오전','제일 힘든 것','단꿈노트 · 단꿈수학 · 연산/도형 · 영어 · 온리원','힘이 가장 많을 때 어려운 걸 먼저!'],['오후','이야기 공부','한능검','점심 먹고 나른할 땐 이야기로 듣는 공부.'],['운동','몸 쓰기','킥복싱','몸을 움직이면 머리도 쉬어.'],['저녁','가볍게 다시','으랏차차 · 도감','오늘 본 걸 가볍게 다시 만나고 마무리.']];
const WKF=[['단꿈수학',['강의','노트 ①','노트 ②','','','','','⑦'],'월요일 강의 하나를 따라가 보면'],['영어 원서',['읽기','쓰기','읽기','쓰기','확인'],'읽은 다음 날 쓰고, 금요일에 확인'],['글쓰기',['쓰기','','쓰기','','고쳐 쓰기'],'쓴 글을 금요일에 다시 만나'],['추비독 (2월)',['','','','숙제','숙제','강의로 맞추기'],'내가 먼저 풀고, 토요일에 맞춰 보기']];
const WC={'강의':0,'읽기':0,'쓰기':1,'숙제':1,'확인':2,'강의로 맞추기':2,'노트 ①':3,'노트 ②':3,'⑦':3,'고쳐 쓰기':3};
const FEEL=['두근두근','속상','답답','통쾌','조마조마','뭉클'];
let GV = {}, GT = '', GKEY = '';
const GNO='아무리 봐도 없어';
const SC={h:'눈을 감고 떠올려 봐. 사진처럼 남은 장면은?',r:'오늘까지 읽은 데서 딱 한 장면만 고르기. 책 전체를 쓰는 게 아니야!',q:[['책을 아직 다 안 읽었어','괜찮아! 오늘까지 읽은 데서 고르면 돼.'],['같은 책으로 또 써도 돼?','응! 같은 책에서 다른 장면을 쓰면 돼. 한 책으로 세 번까지만.'],['거의 못 읽었어','지금 5분만 읽고, 그 안에서 한 장면을 골라 봐.'],['기억나는 장면이 없어','책을 휘리릭 넘기다가 손이 멈춘 그림이나 쪽을 골라. 그게 네 장면이야.'],['두 장면이 다 좋아','하나만! 남은 장면은 다음번에 쓰자.']],k:'text',id:'scene',ph:'예) 주인공이 용기를 낸 장면',sh:'장면 고르기'};
const WH={h:'그 장면에서 누가, 어디서, 뭘 했어?',p:'낱말만 적어도 돼.',q:[['사람이 여러 명이야','제일 마음이 가는 한 명만 적어.'],['어디인지 책에 안 나와','집, 학교, 길처럼 네가 떠올린 곳을 적어.']],k:'three',id:'who',sh:'누가·어디서·뭘 했나'};
const FE={h:'그때 네 마음은 어땠어?',r:'마음에는 꼭 이유가 따라와. 짧은 말로 적어 두자.',q:[['잘 모르겠어','주인공이 네 친구라고 생각해 봐. 옆에서 보면 어떤 마음이 들까?'],['마음이 두 개야','더 큰 마음 하나를 골라. 나머지는 공책에 덧붙여도 돼.'],['이유가 생각 안 나','그 장면에서 누가 한 말이나 행동을 하나 적으면 그게 이유야.']],k:'feel',id:'feel',sh:'내 마음과 이유'};
const ME={h:'너라면 어떻게 했을까?',p:'솔직하게! 문장 말고 짧은 말로만 적어.',q:[['나도 똑같이 했을 거야','좋아! 그럼 왜 똑같이 했을지 이유를 써 봐.']],k:'text',id:'me',ph:'예) 무서워서 도망가기',sh:'나라면'};
const DO={h:'그래서 해 보고 싶은 건?',p:'이 장면을 보고 새로 알게 된 것이나 해 볼 일 하나.',q:[['거창한 게 안 떠올라','작은 게 더 좋아. "내일 짝한테 먼저 인사하기"처럼!']],k:'text',id:'todo',ph:'예) 먼저 인사하기',sh:'해 보고 싶은 것'};
const WR=n=>({h:'이제 공책에 쓰자!',r:()=>(GV.tone==='편지'?'편지는 친구에게 말하듯이! 끝까지 "~어, ~야"로.':GV.tone==='독후감'?'독후감은 끝까지 "~다"로! 줄거리는 네 문장만.':'독후감 첫단추는 끝까지 "~다"로!')+' 그리고 한 줄 쓰고 한 줄 비우기.',p:()=>GV.tone==='독후감'?'이야기를 네 칸으로 나눠 한 문장씩 쓰고, 그 뒤에 첫단추에서 연습한 내 생각을 붙여.':`왼쪽 재료를 오른쪽 문장에 넣어서, 위에서 아래로 한 문장씩 공책에 써. ${n}문장이면 완성!`,q:[['빈칸에 그대로 넣으니 이상해','읽을 때 자연스럽게 바꿔 줘. "걸어감"은 "걸어갔다", "편들어 주기"는 "편들어 줄 것이다"처럼!'],['맞춤법을 모르겠어','소리 나는 대로 쓰고 계속 가. 오늘은 끝까지 쓰는 게 먼저야.'],['쓰다가 막혔어','위에 있는 메모의 다음 줄로 넘어가.'],['마음에 안 들어서 지우고 싶어','지우지 말고 그대로 둬. 금요일에 더 멋지게 바꿀 거야.']],k:'memo',nb2:{t:'공책은 이렇게! 한 줄 쓰고 한 줄 비우기',l:['나는 거북이가 토끼 옆을','-(비우기)','지나가는 장면이 기억에 남는다.','-(비우기)','거북이가 멋졌다.','-(비우기)']},sh:'메모 보고 공책에 쓰기'});
const FX={h:'소리 내어 읽고 사진 찍기',r:()=>dow(today())===5?'오늘은 안 고쳐! 더 멋지게 바꾸기는 다음 주 금요일에.':'오늘은 안 고쳐! 더 멋지게 바꾸기는 금요일에.',p:'장면, 마음, 이유가 다 있는지, 끝말이 똑같은지만 보고 찍으면 끝!',q:[['하나가 빠졌어','맨 밑에 한 문장만 더 쓰면 돼.'],['고치고 싶은 데가 보여','옆에 작은 점만 찍어 둬. 금요일에 그걸 고치자.']],k:'photo',id:'wp',sh:'읽어 보고 사진'};
const gm=(s,m)=>Object.assign({},s,{m});
const GTASK={
 dj:{tab:'독해',name:'독해력자신감',min:30,st:[   /* 2026-12-31 엄마: 문단마다 키워드·중심문장·한 줄 요약 → 글 전체 중심문장 → 문제 (태블릿은 단계 사이에만, 문단마다 안 봄) */
  {h:'문단마다 ○ · 밑줄 · 한 줄',p:'한 문단을 읽으면 ① 자주 나오는 낱말(키워드)에 ○ ② 그 문단에서 제일 하고 싶은 말(중심문장)에 밑줄 ③ 문단 옆에 내 말로 한 줄. 다음 문단도 똑같이!',r:'순서는 📑 책갈피에 있어. 태블릿은 엎어 두고 문제집만!',q:[['중심문장이 안 보여','딱 맞는 문장이 없으면 내 말로 만들어 써도 돼.'],['시야','시는 연마다(연 = 한 줄 띄어진 덩어리). 반복되는 말 ○, 말하는 이의 마음 밑줄, 연마다 한 줄.'],['이야기야','이야기는 장면마다. 인물 ○, 중요한 사건 밑줄, 장면마다 한 줄.']],k:'go',m:15,sh:'문단마다 ○·밑줄·한 줄'},
  {h:'글 전체 중심문장 쓰기',p:'글쓴이가 이 글에서 가장 하고 싶은 말을 문제집 아래 빈칸에 한 문장으로 써 봐. 쓰고 나서 그 쪽을 사진으로!',r:'시는 "분위기와 하고 싶은 말", 이야기는 "전하는 말"을 한 문장으로.',q:[['뭘 써야 할지 모르겠어','문단마다 쓴 한 줄을 이어서 읽어 봐. 그걸 한 문장으로 줄이면 돼.']],k:'photo',id:'dp',m:5,sh:'글 전체 중심문장'},
  {h:'문제 풀기',p:'이제 문제를 풀어. 헷갈리면 밑줄 친 중심문장부터 다시 봐.',k:'go',m:7,sh:'문제 풀기'},
  {h:'채점하기',p:'틀린 문제는 지문에서 답이 있는 곳을 찾아 밑줄 긋기.',k:'num',id:'dn',ph:'틀린 문제 수',u:'개 틀렸어',m:5,sh:'채점하고 밑줄'}]},
 w1:{tab:'글쓰기 월',wr:1,name:'끄적끄적 글쓰기',min:30,st:[gm(SC,3),gm(WH,3),gm(FE,3),gm(ME,3),gm(DO,3),gm(WR(6),12),gm(FX,3)]},
 w2:{tab:'글쓰기 수',wr:1,name:'끄적끄적 글쓰기',min:20,st:[gm(SC,2),gm(WH,2),gm(FE,2),gm(ME,2),gm(WR(5),9),gm(FX,3)]},
 w3:{tab:'글쓰기 금',wr:1,name:'끄적끄적 글쓰기',min:20,st:[
  {h:'이번 주 글 중 하나를 골라 봐',r:'새로 쓰는 날이 아니야. 한두 문장만 더 멋지게 바꾸는 날!',k:'pick',id:'pw',o:()=>gsWk(GT).map(x=>x.l),q:[['둘 다 고치고 싶어','하나만 제대로! 그게 더 많이 늘어.'],['이번 주에 하나밖에 안 썼어','그 글로 하면 돼.']],m:2,sh:'글 하나 고르기'},
  {h:'소리 내어 읽고 고칠 곳 찾기',p:'이 세 가지를 찾아서 밑줄을 그어. 두 문장까지만!',ol:['"멋졌다, 좋았다, 재밌었다" 같은 말','마음만 있고 이유가 없는 문장','끝말이 "~다"가 아닌 문장'],k:'pick',id:'fx',o:['고칠 문장 찾았어',GNO],q:[['고칠 게 너무 많아','제일 마음에 걸리는 하나만 골라.'],['고칠 게 없어','세 가지를 다 찾아봤는데 없으면 "아무리 봐도 없어"를 눌러. 다른 걸 알려 줄게!']],m:3,sh:'읽고 고칠 곳 찾기'},
  {h:'이번 주 미션: "어떤 점이?" 붙이기',r:'지우지 말고, 바로 아래 빈 줄에 파란 펜으로 쓰기.',p:'밑줄 문장에게 물어봐. 누가? 언제? 뭘 했는데? 그 답을 앞에 붙이면 돼.',nb:[{t:'처음 쓴 공책',l:['지나가는 장면이 기억에 남는다.','-(비어 있는 줄)','거북이가 _멋졌다_.','-(비어 있는 줄)']},{t:'금요일에 파란 펜으로 고친 공책',l:['지나가는 장면이 기억에 남는다.','-','거북이가 _멋졌다_.','+혼자 끝까지 걸은 거북이가 멋졌다.']}],k:'go',
   alt:{h:'잘 썼네! 그럼 한 문장만 늘려 보자',r:'제일 마음에 드는 문장 바로 아래 빈 줄에 파란 펜으로 쓰기.',p:'셋 중 하나만 골라서 떠올려 봐. 책에 없으면 상상해도 돼!',ol:['어떤 소리가 났을까?','어떤 표정이었을까?','무슨 말을 했을까?'],nb:[{t:'금요일에 한 문장 늘린 공책',l:['거북이가 쉬지 않고 걸었다.','+↳ 헉헉 숨소리가 크게 들렸다.','그때 나는 조마조마했다.','-(비어 있는 줄)']}],q:[['세 가지가 다 안 떠올라','그 장면 속에 네가 서 있다고 생각해 봐. 제일 먼저 뭐가 보여?']]},
   q:[['어떻게 붙일지 모르겠어','그 장면을 사진이라고 생각하고, 보이는 걸 그대로 말해 봐. 말한 걸 쓰면 돼.'],['문장이 길어서 한 줄에 안 들어가','그다음 빈 줄에 이어서 써.'],['맞춤법도 고쳐?','오늘은 미션만! 눈에 띈 글자 하나쯤은 고쳐도 좋아.']],m:10,sh:'파란 펜으로 고치기 (없으면 한 문장 늘리기)'},
  {h:'전과 후를 읽고, 더 좋은 쪽에 ○',alt:{h:'제일 마음에 드는 문장 소리 내어 읽기',p:'늘린 문장까지 끝까지 읽고, 제일 마음에 드는 문장은 한 번 더 큰 소리로! 사진 찍으면 끝! 일찍 끝난 만큼 쉬어도 돼.',q:0},p:'둘 다 소리 내어 읽어 봐. 어느 쪽이 더 그림처럼 보여? 그쪽에 ○ 하고 사진 찰칵!',k:'photo',id:'fp',q:[['원래 게 더 좋아','그럼 원래 문장에 ○! 네가 비교해서 고른 거니까 잘한 거야.']],m:5,sh:'비교하고 사진'}]},

};
const NB=n=>`<figure class="nb"><figcaption>${esc(n.t)}</figcaption><div class="pg">${n.l.map(x=>{const c=x[0]==='+'?'bl':x[0]==='-'?'e':'',t=esc(c?x.slice(1):x).replace(/_(.+?)_/g,'<u>$1</u>');return `<div class="${c}">${t}</div>`}).join('')}</div></figure>`;

/* ---------- 네 걸음 ---------- */
const FM_IDS = [['dg42', 'dg51'], ['note'], ['w41', 'w42', 'c4', 'w43', 'w44'], ['rd', 'rd3'], ['dj3', 'dj4', 'wj4', 'hs1', 'wj5', 'dj3b'], ['wr'], ['mn'], ['en'], ['hk'], ['gc'], ['chA', 'chB', 'ch2', 'ch3'], ['hj4b'], ['urk', 'urw'], ['ds2', 'bk'], ['tc'], ['oo', 'oo2'], ['ani', 'anr', 'hjd'], ['sci'], ['mn2']];
const FM_FROM = { 9: GC_START, 10: CHUBI_START, 11: GC_START, 17: SCI_START };   /* 2월에 새로 여는 과목은 그날부터 2주 동안 다시 자세히 */
const f4Of = id => FM_IDS.findIndex(a => a.includes(id));
const gLv = (T, k) => { const n = diffD(FM_FROM[k] || GS_START, T); return n < 14 ? 1 : n < 35 ? 2 : 3; };
const F4C = ['#E6F1FB;color:#0C447C', '#FFF0CF;color:#8A5A00', '#FDE9EE;color:#7A1F3A', '#EAF3DE;color:#3B6D11'];
const f4List = a => `<div class="f4">${FS.map((n, i) => `<div style="background:${F4C[i]}"><b>${i + 1}. ${n}</b><span>${esc(a[i])}</span></div>`).join('')}</div>`;
const gQA = a => a && a.length ? `<div class="qa"><h3>이럴 땐 어떡하지?</h3>${a.map(x => `<details><summary>${esc(x[0])}</summary><p>${esc(x[1])}</p></details>`).join('')}</div>` : '';
const f4Page = k => { const m = FM[k]; return `<h2>${esc(m[0])}</h2><p class="gsub">${esc(m[1])}</p><div class="grule"><b>왜 해?</b> ${esc(m[2])}</div>${f4List(m[3])}${gQA(m[4])}`; };

/* 오늘 칸 안에 붙는 안내 (지금 할 칸은 자세히, 나머지는 '방법 보기'만) */
function f4Tile(T, t, point) {
  const k = f4Of(t.id); if (T < GS_START || k < 0 || t.checked) return '';
  const lv = gLv(T, k), started = !!((((Sync.state.days[T] || {}).t) || {})[t.id] || {}).s, g = gsOf(T, t.id);
  let h = '';
  if (gsOn(T, t.id) && started) h += `<span class="go res" data-gs="${t.id}" role="button">${g && g.i > 0 && !g.done ? `${Math.min(g.i, gsSteps(T, t.id).length) + 1}단계부터 이어서 ▶` : '한 단계씩 하기 ▶'}</span>`;
  if (!point) return h + `<span class="f4l" data-f4="${k}" role="button">방법 보기</span>`;
  if (lv === 1) h += `<span class="f4t">${FS.map((n, i) => `<span style="background:${F4C[i]}"><b>${i + 1}. ${n}</b> ${esc(FM[k][3][i])}</span>`).join('')}</span><span class="f4l" data-f4="${k}" role="button">이럴 땐 어떡하지?</span>`;
  else if (lv === 2) h += `<span class="f4n">${FS.map((n, i) => `<span style="background:${F4C[i]}">${i + 1}. ${n}</span>`).join('')}</span><span class="f4l" data-f4="${k}" role="button">자세히 보기</span>`;
  else h += `<span class="f4l" data-f4="${k}" role="button">네 걸음, 기억나? 막히면 살짝 보기</span>`;
  return h;
}
function gOv(html, cls) { const o = document.createElement('div'); o.className = 'ov gsov ' + (cls || ''); o.innerHTML = `<div class="card gsc">${html}</div>`; document.body.appendChild(o); return o; }
function f4Open(k) { const o = gOv(f4Page(k) + '<button class="btn gnx" style="width:100%;margin-top:16px">알겠어!</button>'); o.querySelector('.gnx').onclick = () => o.remove(); }

/* 방학 첫날 1분 소개 */
function f4Intro() {
  const P = [
    `<h2>공부는 친구 사귀기랑 똑같아</h2><p>처음 만나고, 같이 해 보고, 잘 맞는지 보고, 또 만나면 진짜 친구가 돼. 모든 공부가 이 네 걸음이야!</p>${f4List(FD)}`,
    `<h2>왜 다시 만나?</h2><p>한 번 본 건 금방 잊어버려. 잊을 만할 때 다시 보면 오래 기억나.</p><div class="grule"><b>단꿈수학으로 보면</b> 강의를 듣고(1), 혼자 풀고(2), 채점해서 ☆를 하고(3), 단꿈노트에서 다시 풀어(4).</div><p>연산이랑 도형은 책을 덮기 전에 ☆ 문제만 바로 한 번 더 풀면 네 번째 걸음까지 끝!</p>`,
    `<h2>앱이 옆에서 알려 줄게</h2><p>지금 할 칸에 네 걸음이 보여. 순서대로 따라가면 돼.</p><p>막히면 칸에 있는 <b>이럴 땐 어떡하지?</b>를 눌러 봐.</p><p>독해랑 끄적끄적 글쓰기는 <b>▶ 시작</b>을 누르면 한 단계씩 알려 줘.</p><p>맨 아래 <b>공부 방법</b>에서는 언제든지 다시 볼 수 있어.</p>`];
  let i = 0; const o = gOv('');
  const draw = () => { o.firstChild.innerHTML = `<div class="gtop"><span>네 걸음 배우기</span><span>${i + 1} / 3</span></div>${P[i]}<div class="gnav"><button data-d="-1" ${i ? '' : 'disabled'}>이전</button><button class="on" data-d="1">${i === 2 ? '이제 알겠어!' : '다음'}</button></div>`; o.scrollTop = 0;
    o.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { i += Number(b.dataset.d); if (i > 2) { o.remove(); Sync.set('cfg/f4Seen', Date.now()); toast('좋아! 네 걸음으로 시작해 보자'); return; } draw(); }); };
  draw();
}

/* ---------- 🎉 방학 안내창 (2027-01-02 엄마 확정) ----------
   저장된 기록을 불러온 뒤에만(Sync.last) · 1/6 방학식 날 낮 12시 이후 처음 열 때 한 번, 그날 못 보면 1/7부터 · 다 보면 cfg/vacSeen · 공부 방법 '방학 하루 흐름'에서 다시 보기 */
const VAC_DAY = addD(VAC_START, -1);
const vacFrom = T => T <= VAC_END && (T >= VAC_START || (T === VAC_DAY && new Date().getHours() >= 12));
const vacDue = (s, T) => Sync.last > 0 && vacFrom(T) && !(s.cfg || {}).vacSeen && !document.querySelector('.ov') && !vacBusy(s, T);
/* 공부하는 중(시작하고 아직 ⭕ 전, 90분 안)에는 안 뜸 */
const vacBusy = (s, T) => { const d = s.days[T] || {}; return Object.entries(d.t || {}).some(([id, x]) => x && x.s && !x.ps && (d.c || {})[id] == null && Date.now() - x.s < 90 * 60000); };
/* 완결 날짜는 지금까지 한 만큼으로 다시 계산 */
function vacGoals(T) {
  const f = compute(Sync.state, addD(VAC_END, 60), { assumeAfter: addD(T, -1) }), ur = Object.keys(f.plan).sort().find(k => { const x = f.plan[k].line.urr; return x && x.id === 'urk' && x.to >= 59; });   /* 방학 안에 끝나는 것만 보여 줌 */
  return [['단꿈수학 4-2 완결', f.done.dg42], ['한능검 22강 완강', f.done.hk], ['원리셈 4-3 분수 완결', f.done.w43], ['으랏차차 한국사 59권', ur]].filter(x => x[1] && x[1] <= VAC_END).sort((a, b) => a[1] < b[1] ? -1 : 1);
}
function vacIntro(first) {
  const T = today(), R = (c, a, b) => `<div class="vr" style="background:${c === 4 ? '#F3F2EE;color:#444' : F4C[c]}"><b>${a}</b><span>${b}</span></div>`, N = 4, eve = T < VAC_START;
  const P = [
    `<h2>🎉 지오야, ${eve ? '방학식 축하해!' : '신나는 방학이야!'}</h2><p>한 학기 동안 정말 수고했어. ${eve ? '내일부터 겨울방학이야!' : '이제 겨울방학이야!'}</p><p>방학 동안 하루를 어떻게 보낼지, 뭘 새로 만나는지 먼저 구경해 볼까?</p>`,
    `<h2>☀️ 방학 하루는 이렇게 흘러가</h2>` + R(N, '6:30', '일어나서 기상 버튼 꾹!') + R(0, '아침', '밥 먹으며 팀샬롯 → 독해 → 글쓰기나 미니논술') + R(1, '8:30', '단꿈노트 → 단꿈수학 → 연산이나 도형 → 영어 → 온리원') + R(N, '점심', '맛있게 먹고 푹 쉬기') + R(2, '1:00', '한능검. 어려운 공부는 3시 전에 끝!') + R(3, '저녁', '킥복싱 다녀와서 으랏차차 → 동물도감') + R(N, '9:00', '푹 자야 6시 30분에 일어날 수 있어'),
    `<h2>✨ 방학에 새로 만나는 공부</h2>` + R(2, '한능검', '큰별쌤과 1강부터 22강까지 역사 여행') + R(0, '영어 원서', '듣고, 따라 하고, 써 보기') + R(1, '글쓰기', '첫 글은 허클베리 핀의 모험에서 한 장면') + R(1, '미니논술', '책 순서대로 내 생각 쓰기') + R(3, '온리원', '5학년 공부 미리 맛보기') + R(0, '수학 5-1', `${fmtMD(vacM51(T))}부터 5학년 수학 시작`),
    `<h2>📅 요일마다 조금씩 달라</h2>` + R(0, '월·목·금', '한능검 하고 킥복싱까지. 금요일은 온리원이 두 과목') + R(3, '화', '킥복싱이 없어. 오후에 다 끝내면 그때부터 자유!') + R(1, '수', '한능검이 없는 날. 동물도감 반복만 하면 킥복싱 갈 때까지 자유!') + R(2, '토', '오전엔 문제집, 오후엔 단꿈독서') + R(N, '일', '오전에만 하고 오후는 자유') + '<p style="margin-top:12px">2월 15일부터는 조금 달라져. 그날 할 칸을 보고 따라가면 돼.</p>',
    `<h2>🎁 2월에는 이것도 열려</h2>` + R(0, '2월 11일', '추비독 시작. 숙제는 목·금, 강의는 토요일') + R(3, '2월 14일', '단꿈과학 시작') + R(2, '2월 15일', '한능검 기출문제에 도전') + R(1, '2월 15일', '한자 문제집 시작') + '<p style="margin-top:12px">지금 외우지 않아도 돼. 그날이 되면 여기서 하나씩 알려 줄게.</p>',
    `<h2>🏅 이번 방학, 여기까지 가 보자!</h2>` + vacGoals(T).map((x, i) => R(i % 4, fmtMD(x[1]), x[0])).join('') + '<p style="margin-top:12px">비결은 하나야. <b>▶ 시작을 누르고, 맨 위 칸부터 하나씩!</b> 월요일부터 금요일까지 이어 가면 성실 메달도 받아.</p>'];
  let i = 0; const o = gOv('', 'vacov'); if (first) o.dataset.first = 1;
  const draw = () => { o.dataset.at = Date.now(); o.firstChild.innerHTML = `<div class="gtop"><span>겨울방학 안내</span><span>${i + 1} / ${P.length}</span></div>${P[i]}<div class="gnav"><button data-d="-1" ${i ? '' : 'disabled'}>◀ 이전</button><button class="on" data-d="1">${i < P.length - 1 ? '다음 ▶' : !first ? '다 봤어!' : eve ? '좋아, 내일부터 시작!' : '좋아, 시작!'}</button></div>`; o.scrollTop = 0;
    o.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { i += Number(b.dataset.d); if (i >= P.length) { o.remove(); if (first) { Sync.set('cfg/vacSeen', Date.now()); first(); } return; } draw(); }); };
  draw();
}
const vacM51 = T => { const f = compute(Sync.state, VAC_END, { assumeAfter: addD(T, -1) }); return Object.keys(f.plan).sort().find(k => (f.plan[k].line.math || {}).id === 'dg51') || '2027-01-20'; };

/* 오늘 화면 위쪽 카드: 첫날 소개 · 글쓰기 답장 */
function gTop(s, T) {
  let h = '';
  if (T >= GS_START && !(s.cfg || {}).f4Seen) h += `<div class="gcard"><b>공부는 친구 사귀기랑 똑같아!</b><p>모든 공부에 통하는 네 걸음을 1분만 보고 시작하자.</p><button class="btn" data-f4i="1">네 걸음 보기</button></div>`;
  h += enCard(T);
  Object.entries(s.wrv || {}).sort().forEach(([k, r]) => {
    if (!r || k > T || diffD(k, T) > 10) return;
    if (r.st === 'ok' && !r.seen) h += `<div class="gcard pk">${r.star ? '<b class="big">오늘의 작가, 지오!</b>' : '<b>엄마가 확인했어!</b>'}${r.heart ? `<small>제일 좋은 문장</small><p class="q1">♥ ${esc(r.heart)}</p>` : ''}${r.why ? `<p>${esc(r.why)}</p>` : ''}${r.mission ? `<small>금요일 파란 펜 미션</small><p class="q1 bl">${esc(r.mission)}</p>` : ''}<button class="btn" data-wrs="${k}">${r.heart ? '공책에 ♥ 그렸어' : '알겠어!'}</button></div>`;
    if (r.st === 'draft' && diffD(k, T) <= 3) h += `<div class="gcard"><b>글 검수 끝!</b><p>엄마한테 가서 확인받자. 하던 공부가 있으면 그것부터 끝내고 가도 돼.</p></div>`;
    if (r.st === 'blur') h += `<div class="gcard"><b>사진이 흐려서 못 읽었어</b><p>밝은 데서 공책 전체가 나오게 한 번만 다시 찍어 줘.</p><label class="btn gph">다시 찍기<input type="file" accept="image/*" capture="environment" data-wrp="${k}"></label></div>`;
  });
  return h;
}

/* 저녁 한 문제: 오늘 진짜로 한 공부에서 하나 (틀려도 도장·용돈과 상관없음) */
const QZ = [['note', '오늘 단꿈노트에서 ☆ 문제를 다시 풀었지? 그건 몇 번째 걸음일까?', 3], ['dg', '강의를 듣고 나서 혼자 문제를 푼 건 몇 번째 걸음일까?', 1], ['calc', '연산을 채점하고 ☆를 표시한 건 몇 번째 걸음일까?', 2], ['rd', '도형 책을 덮기 전에 ☆ 문제를 한 번 더 푼 건 몇 번째 걸음일까?', 3], ['hk', '한능검 강의를 처음 들은 건 몇 번째 걸음일까?', 0], ['gc', '기출문제를 내 생각으로 풀어 본 건 몇 번째 걸음일까?', 1], ['wr', '글을 소리 내어 읽고 사진을 올린 건 몇 번째 걸음일까?', 2], ['dj', '독해 문제를 풀고 한 줄 요약을 쓴 건 몇 번째 걸음일까?', 1], ['en', '영어를 눈 감고 처음 들은 건 몇 번째 걸음일까?', 0]];
const QKEY = { note: [1], dg: [0], calc: [2], rd: [3], hk: [8], gc: [9], wr: [5], dj: [4], en: [7] };
function gQuiz(s, T, tasks) {
  if (T < GS_START || !tasks.length || !(new Date().getHours() >= 19 || tasks.every(t => t.checked))) return '';
  const did = tasks.filter(t => t.checked).map(t => f4Of(t.id)), d = dow(T), mode = (enOn(T) && enInfo(s, T) || {}).mode;
  const nt = tasks.find(t => t.id === 'note');
  const pool = QZ.filter(q => QKEY[q[0]].some(k => did.includes(k)) && !(q[0] === 'en' && mode !== 'read') && !(q[0] === 'wr' && wrFix(T)) && !(q[0] === 'note' && !(nt && nt.parts && nt.parts.some(p => p.key !== 'n1'))));
  if (!pool.length) return '';
  const sv = (s.days[T] || {}).q1, q = (sv && QZ.find(x => x[0] === sv.k)) || pool[Number(T.slice(8)) % pool.length], a = sv ? sv.a : null, ok = a === q[2];
  return `<div class="gcard qz"><small>저녁 한 문제</small><b>${q[1]}</b><div class="a4">${FS.map((n, k) => `<button data-qz="${q[0]}|${k}" style="background:${F4C[k]}" class="${a === k ? 'on' : ''}">${k + 1}. ${n}</button>`).join('')}</div>${a == null ? '' : ok ? `<p><b>맞았어!</b> ${FD[q[2]]}. 그게 ${q[2] + 1}번째 걸음 "${FS[q[2]]}"야.</p>` : `<p><b>아깝다!</b> "${FS[a]}"는 "${FD[a]}"야. 다시 골라 봐.</p>`}</div>`;
}
function bindGuide(T) {
  const p = $('#panel'), on = (sel, f) => p.querySelectorAll(sel).forEach(b => b.onclick = e => { e.stopPropagation(); f(b); });
  on('[data-f4]', b => f4Open(Number(b.dataset.f4))); on('[data-gs]', b => gsOpen(T, b.dataset.gs)); on('[data-f4i]', f4Intro);
  on('[data-ens]', () => { page = 6; mdV = 4; render(); window.scrollTo(0, 0); });
  on('[data-wrs]', b => { Sync.set(`wrv/${b.dataset.wrs}/seen`, Date.now()); toast('금요일에 파란 펜으로 더 멋지게 해 보자'); });
  on('[data-qz]', b => { const [k, a] = b.dataset.qz.split('|'); Sync.set(`days/${T}/q1`, { k, a: Number(a) }); });
  p.querySelectorAll('[data-wrp]').forEach(i => i.onchange = async () => { const f = i.files && i.files[0], k = i.dataset.wrp; if (!f) return; toast('사진 올리는 중… ⏳'); if (await gsUp(k, 'wr', f)) { Sync.set(`wrv/${k}/st`, 're'); toast('잘 올라갔어! 고마워'); } else toast('사진이 안 올라갔어. 인터넷을 확인하고 다시 찍어 줘'); });
}

/* 연산·도형: 책을 덮기 전에 ☆ 문제만 바로 한 번 더 (그날 그 자리에서) */
const STAR_IDS = FM_IDS[2].concat(FM_IDS[3]);
function starAsk(T, id, yes) {
  if (T < GS_START || !STAR_IDS.includes(id)) { yes(); return; }
  const o = gOv(`<h2 style="text-align:center">☆ 문제, 바로 한 번 더 풀었어?</h2><p style="text-align:center">채점하고 틀린 문제에 ☆ 하고, 책을 덮기 전에 그 문제만 한 번 더!</p><button class="btn" data-y="1" style="width:100%">응, 한 번 더 풀었어</button><button class="btn gw" data-y="1" style="width:100%;margin-top:10px">다 맞아서 ☆가 없어</button><button class="btn gw" data-y="0" style="width:100%;margin-top:10px">앗, 아직이야</button>`);
  o.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { o.remove(); if (b.dataset.y === '1') yes(); else toast('☆ 문제만 풀고 다시 눌러 줘. 금방이야!'); });
}

/* ---------- 단계별 화면 (독해 · 끄적끄적 글쓰기) ----------
   days[날짜].gs[칸] = { i: 지금 단계, v: 적은 것, g: 순서표 체크, done } · 사진은 <코드>_ph/날짜/(dj|djb|wr) */
const gsOn = (T, id) => T >= GS_START && (['dj3', 'dj4', 'wj4', 'hs1', 'wj5', 'dj3b', 'wr'].includes(id) || (id === 'en' && enOn(T)));
const gsOf = (T, id) => (((Sync.state.days[T] || {}).gs) || {})[id] || null;
const gsDone = (T, id) => !!(gsOf(T, id) || {}).done;
const gsPk = id => id === 'wr' || id === 'en' ? id : id === 'dj3b' ? 'djb' : 'dj';
const gsNp = (T, id) => Number((((Sync.state.days[T] || {}).np) || {})[gsPk(id)]) || 0;
const wrT = k => WR_TITLE[k] || ['독후감 첫단추', ''];
/* 4B 마지막 '실력 확인'은 글 표시 없이 문제만 */
const GT_TEST = { name: '실력 확인', st: [{ h: '혼자 힘으로 풀기', p: '그동안 배운 걸 떠올리면서 끝까지 혼자 풀어 봐.', k: 'go', m: 20, sh: '문제 풀기' }, GTASK.dj.st[3]] };
const isWjTest = (T, id) => id === 'wj4' && (((compute(Sync.state, T).plan[T] || { line: {} }).line.dj) || {}).from > 20;
const gsTask = (T, id) => isWjTest(T, id) ? GT_TEST : id === 'en' ? { name: '영어 원서', st: enSteps(T) } : GTASK[id !== 'wr' ? 'dj' : wrFix(T) ? 'w3' : dow(T) === 1 ? 'w1' : 'w2'];
/* 금요일에 고를 글: 이번 주에 실제로 쓴 글, 없으면 가장 최근 글 */
function gsWk(T) {
  const out = [], s = Sync.state, did = k => (((s.days[k] || {}).c) || {}).wr != null && !wrFix(k);
  [[1, '월요일 글'], [3, '수요일 글']].forEach(([n, l]) => { const k = addD(monOf(T), n - 1); if (k < T && did(k)) out.push({ l, k }); });
  const lf = addD(monOf(T), -3); if (lf >= GS_START && !wrFix(lf) && did(lf)) out.push({ l: '지난주 글', k: lf });   /* 첫 주 금요일(1/8)에 새로 쓴 글 */
  if (!out.length) for (let i = 1; i <= 21; i++) { const k = addD(T, -i); if (k >= GS_START && did(k)) { out.push({ l: `지난번 글 (${fmtMD(k)})`, k }); break; } }
  return out.length ? out : [{ l: '공책에 있는 글', k: '' }];
}
function gsSteps(T, id) {
  const st = gsTask(T, id).st; if (id !== 'wr') return st;
  if (!wrFix(T)) { const w = wrT(T);
    return st.map((x, j) => j ? x : Object.assign({}, x, w[0] === '편지' ? { h: '사라에게 들려주고 싶은 장면은?', r: '딱 한 장면만 고르기.' } : {}, { bk: gsBook(T, w) })); }
  const pick = gsWk(T).find(x => x.l === ((GV.pw || [])[0])), r = pick && pick.k && (Sync.state.wrv || {})[pick.k];
  if (!r || r.st !== 'ok' || !(r.mission || r.none)) return st;
  if (r.none) return [st[0], { h: '이번 글은 고칠 곳이 없대!', p: '소리 내어 한 번 읽어 봐. 다 읽으면 한 문장만 더 늘려 보자.', heart: r.heart, k: 'go', m: 3, sh: '소리 내어 읽기', none: 1 }, Object.assign({}, st[2], st[2].alt, { alt: null }), Object.assign({}, st[3], st[3].alt, { alt: null })];
  return [st[0], { h: '이번 주 미션이 와 있어!', p: '글을 소리 내어 읽고, 미션에 맞는 문장을 찾아 밑줄을 그어.', heart: r.heart, mission: r.mission, k: 'go', q: [['어느 문장인지 모르겠어', '엄마한테 "이 미션, 어느 문장이야?" 하고 물어봐.']], m: 3, sh: '읽고 미션 문장 찾기' }, Object.assign({}, st[2], { h: '파란 펜으로 더 멋지게!', p: '미션대로 밑줄 문장을 바꿔 써 봐. 두 문장까지만!', mission: r.mission, alt: null }), Object.assign({}, st[3], { alt: null })];
}
function gsBook(T, w) {
  if (w[0] === '편지') return ['오늘 글: 사라에게 편지'];
  const [nm, ot] = w[1].split(' · '), out = nm ? [`오늘 책: ${nm}`] : [], s = Sync.state;
  if (ot) { const prev = Object.keys(WR_TITLE).filter(k => k < T && WR_TITLE[k][1].split(' · ')[0] === nm).map(k => ((gsOf(k, 'wr') || {}).v || {}).scene).filter(Boolean); out.push(prev.length ? `지난번엔 "${prev.join('", "')}"을 썼어. 오늘은 다른 장면을 골라 보자.` : '지난번이랑 다른 장면을 골라 보자.'); }
  return out;
}
const gsOk = (T, id, s) => { const v = GV[s.id]; return s.k === 'text' || s.k === 'num' ? !!String(v ?? '').trim() : s.k === 'three' ? !!v && [0, 1, 2].every(i => (v[i] || '').trim()) : s.k === 'feel' ? !!v && !!v[0] && !!(v[1] || '').trim() : s.k === 'pick' ? !!v && !!v[0] : s.k === 'photo' ? gsNp(T, id) > 0 || !!GV.noph : s.k === 'play' ? !!v : s.k === 'checks' ? s.c.every((_, i) => (v || [])[i]) && (!s.num || String(GV.bf ?? '') !== '') : true; };
const G_NEED = { pick: '하나 골라 줘!', text: '한 줄만 적으면 다음으로 갈 수 있어!', num: '숫자를 적어 줘! 다 맞았으면 0', three: '세 칸을 다 채워 줘!', feel: '마음을 고르고 이유도 적어 줘!', photo: '사진을 찍으면 다음이 열려!', play: '끝까지 하면 다음이 열려!', checks: '하나씩 확인하고 눌러 줘! 숫자 칸이 있으면 숫자도 적기' };
async function gsUp(T, key, f) { try { const img = await shrinkPhoto(f), r = await fetch(Sync.phURL(`${T}/${key}`), { method: 'POST', body: JSON.stringify({ at: Date.now(), img }) }); if (!r.ok) throw 0;
  Sync.set(`days/${T}/np/${key}`, (Number((((Sync.state.days[T] || {}).np) || {})[key]) || 0) + 1); return true; } catch (e) { return false; } }
/* 재료 → 문장 표 */
function gsMemo(T) {
  const w = GV.who || [], f = GV.feel || [], L = GV.tone === '편지', m = dow(T) === 1;
  const R = [['장면', GV.scene, L ? '나는 ( )이 가장 기억에 남아.' : '나는 ( )이 가장 기억에 남는다.'], ['누가 · 어디서 · 뭘', [0, 1, 2].map(i => w[i]).filter(Boolean).join(' / '), L ? '네가 ( )에서 ( )잖아.' : '( )이/가 ( )에서 ( )다.'], ['내 마음', f[0], L ? '그때 나는 ( )했어.' : '그때 나는 ( )했다.'], ['이유', f[1], L ? '( ) 그런 마음이 들었어.' : '( ) 그런 마음이 들었다.'], ['나라면', GV.me, L ? '나라면 ( ) 거야.' : '나라면 ( ) 것이다.'], ...(m ? [['해 볼 일', GV.todo, L ? '앞으로 나도 ( ) 거야.' : '앞으로 나는 ( ) 것이다.']] : [])];
  const ex = L ? '거북아, 안녕? 나는 지오야. 나는 네가 잠든 토끼 옆을 지나가는 장면이 가장 기억에 남아. 네가 언덕길에서 쉬지 않고 걸었잖아. 그때 나는 조마조마했어. 토끼가 깰 것 같아서 그런 마음이 들었어. 나라면 힘들어서 중간에 쉬었을 거야. 용기를 줘서 고마워. 지오가'
    : '나는 거북이가 잠든 토끼 옆을 지나가는 장면이 가장 기억에 남는다. 거북이가 언덕길에서 쉬지 않고 걸었다. 그때 나는 조마조마했다. 토끼가 깰 것 같아서 그런 마음이 들었다. 나라면 힘들어서 중간에 쉬었을 것이다.' + (m ? ' 앞으로 나는 느려도 끝까지 해 볼 것이다.' : '');
  return `${L ? '<p><b>첫 줄</b> 사라야, 안녕? 나는 지오야.</p>' : ''}<div class="gmt"><div class="mh"><span>내 재료</span><span>이렇게 문장으로</span></div>${R.map(x => `<div><span><small>${x[0]}</small>${esc(x[1] || '(공책에 바로 써도 돼)')}</span><span>${x[2].replace(/\( \)/g, '<i></i>')}</span></div>`).join('')}</div>${L ? '<p><b>끝줄</b> 용기를 보여 줘서 고마워. 지오가</p>' : ''}<div class="qa"><details><summary>다 쓰면 어떤 글이 돼? (다른 이야기 예시)</summary><p>${ex}</p></details></div>`
    + NB(L ? { t: '공책은 이렇게! 한 줄 쓰고 한 줄 비우기', l: ['거북아, 안녕? 나는 지오야.', '-(비우기)', '네가 쉬지 않고 걸었잖아.', '-(비우기)', '그때 나는 조마조마했어.', '-(비우기)'] } : { t: '공책은 이렇게! 한 줄 쓰고 한 줄 비우기', l: ['나는 거북이가 토끼 옆을', '-(비우기)', '지나가는 장면이 기억에 남는다.', '-(비우기)', '거북이가 멋졌다.', '-(비우기)'] });
}
function gsPhoto(T, id) { const n = gsNp(T, id);
  return `<label class="btn gph ${n ? 'ok' : ''}">${n ? `사진 ${n}장 올렸어! 한 장 더 찍기` : '여기를 눌러 공책 사진 찍기'}<input type="file" accept="image/*" capture="environment" data-ph="1"></label><p class="gerr" id="gsph"></p>`; }
function gsBody(T, id, s0) {
  let s = s0; if (s.alt && (GV.fx || [])[0] === GNO) s = Object.assign({}, s, s.alt);
  const F = x => typeof x === 'function' ? x() : x, v = GV[s.id]; let h = `<h2>${esc(F(s.h))}</h2>`;
  if (s.bk && s.bk.length) h += `<div class="gmemo">${s.bk.map(x => `<p>${esc(x)}</p>`).join('')}</div>`;
  if (s.r) h += `<div class="grule"><b>규칙</b> ${esc(F(s.r))}</div>`;
  if (s.heart) h += `<div class="gcard pk"><small>제일 좋은 문장</small><p class="q1">♥ ${esc(s.heart)}</p></div>`;
  if (s.mission) h += `<div class="gcard"><small>파란 펜 미션</small><p class="q1 bl">${esc(s.mission)}</p></div>`;
  if (s.p) h += `<p>${esc(F(s.p))}</p>`; if (s.ol) h += `<ol>${s.ol.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
  if (s.nb) h += s.nb.map(NB).join('');
  if (id === 'en') h += enPart(s);
  if (s.k === 'text' || s.k === 'num') h += `<input class="gin" data-f="" ${s.k === 'num' ? 'inputmode="numeric"' : ''} aria-label="${esc(s.ph)}" placeholder="${esc(s.ph)}" value="${esc(v ?? '')}">${s.u ? `<p>${esc(s.u)}</p>` : ''}`;
  if (s.k === 'three') h += `<div class="g3">${['누가', '어디서', '뭘 했어'].map((l, i) => `<label>${l}<input class="gin" data-f="${i}" value="${esc((v || [])[i] || '')}"></label>`).join('')}</div>`;
  if (s.k === 'feel') h += `<div class="gch">${FEEL.map(x => `<button data-c="${x}" class="${(v || [])[0] === x ? 'on' : ''}">${x}</button>`).join('')}</div><input class="gin" data-f="1" aria-label="이유" placeholder="왜? 예) 누가 혼낼 것 같아서" value="${esc((v || [])[1] || '')}">`;
  if (s.k === 'memo') h += gsMemo(T);
  if (s.k === 'photo') h += gsPhoto(T, id);
  if (s.k === 'pick') h += `<div class="gch">${F(s.o).map(x => `<button data-c="${esc(x)}" class="${(v || [])[0] === x ? 'on' : ''}">${esc(x)}</button>`).join('')}</div>`;
  return h + gQA(F(s.q));
}
function gsOpen(T, id) {
  if (document.querySelector('.gsov.stp1')) return;
  const sv = gsOf(T, id) || {}; GV = JSON.parse(JSON.stringify(sv.v || {})); GT = T; if (id === 'wr') GV.tone = wrT(T)[0] === '편지' ? '편지' : '첫단추';
  if (id === 'en') GV.wm = GV.wm || enWm(Sync.state, T);
  const ta = gsTask(T, id), k = f4Of(id), o = gOv('', 'stp1'), nm = SHORT[id] || ta.name;
  if (!(((Sync.state.days[T] || {}).t) || {})[id]) Sync.set(`days/${T}/t/${id}`, { s: Date.now(), auto: 1 });   /* ▶ 시작을 안 누르고 열어도 시간은 잼 */
  let i = Math.min(sv.done ? 0 : sv.i || 0, gsSteps(T, id).length - 1), lv = id === 'en' ? 1 : gLv(T, k), g = sv.g || [], peek = false;
  const save = x => Sync.set(`days/${T}/gs/${id}`, Object.assign({ i, v: GV, g, at: Date.now() }, sv.done ? { done: sv.done } : {}, x || {}));
  const hid = () => { if (document.hidden && o.isConnected) save(); }; document.addEventListener('visibilitychange', hid);
  const close = () => { if (id === 'en') enHush(); document.removeEventListener('visibilitychange', hid); o.remove(); render(); };
  const fin = () => { if (id === 'en') enHush(); save({ done: Date.now(), i: 0 }); document.removeEventListener('visibilitychange', hid);
    const b = document.querySelector(`.tile[data-t="${id}"]`); if (b && !b.classList.contains('on')) { b._ok = true; b.click(); }
    o.firstChild.innerHTML = `<div class="gend"><div class="gring">끝!</div><h2>동그라미 쾅!</h2><p>${esc(nm)}, 빠진 단계 없이 다 했어.</p>${id === 'wr' ? `<div class="grule">${GV.noph ? '오늘은 엄마한테 바로 보여주자. 공책을 들고 가면 돼!' : wrFix(T) ? '고친 글이 잘 올라갔어. 이번 주 글쓰기 끝!' : '글이 잘 올라갔어! 엄마가 보면 답이 와. 기다리지 말고 다음 공부를 하러 가자.'}</div>` : id === 'en' ? `<div class="grule">${enEnd()}</div>` : ''}<button class="btn gnx">좋아!</button></div>`;
    o.scrollTop = 0; o.querySelector('.gnx').onclick = () => { o.remove(); render(); }; };
  const draw = keep => { const st = gsSteps(T, id), n = st.length, y = o.scrollTop; let h = `<div class="gtop"><span>${esc(nm)}${id === 'en' ? ` · ${esc(enTitle(T))}` : ''}${id === 'wr' && !wrFix(T) ? ` · ${esc(wrT(T)[0])}` : ''}</span><button class="gx" aria-label="잠깐 닫기">잠깐 닫기</button></div>`;
    if (lv === 1) { const s = st[i], ok = gsOk(T, id, s);
      h += `<div class="gdots">${st.map((_, j) => `<i class="${j < i ? 'd' : j === i ? 'n' : ''}"></i>`).join('')}</div><p class="gsub">${i + 1}단계 / ${n} · ${s.m}분쯤</p>${gsBody(T, id, s)}<p class="gerr" id="gsm" role="status"></p><div class="gnav"><button data-pv ${i ? '' : 'disabled'}>이전</button><button data-nx class="${ok ? 'on' : ''}">${i === n - 1 ? '다 했어요' : '다음'}</button></div>`; }
    else { const hide = lv === 3 && !peek, ph = st.some(s => s.k === 'photo'), all = (hide || st.every((_, j) => g[j])) && (!ph || gsNp(T, id) > 0 || GV.noph);
      const pk = id === 'wr' && wrFix(T) ? gsWk(T).map(x => (Sync.state.wrv || {})[x.k]).find(r => r && r.st === 'ok' && (r.mission || r.none)) : null;
      h += (hide ? `<h2>오늘 할 순서, 기억나?</h2><p>먼저 떠올려 보고 시작하자. 막히면 살짝 봐도 돼.</p><button class="glk" data-peek>순서 살짝 보기</button>` : `<h2>${lv === 2 ? '순서대로 하고 하나씩 체크!' : '순서는 이거야'}</h2>${st.map((s, j) => `<button class="gck ${g[j] ? 'on' : ''}" data-g="${j}">${esc(s.sh)} · ${s.m}분</button>`).join('')}`)
        + (id === 'wr' && !wrFix(T) ? `<div class="gmemo">${gsBook(T, wrT(T)).map(x => `<p>${esc(x)}</p>`).join('')}<p>${GV.tone === '편지' ? '끝말은 끝까지 "~어, ~야"' : '끝말은 끝까지 "~다"'} · 한 줄 쓰고 한 줄 비우기</p></div>` : '')
        + (pk ? `<div class="gcard"><small>파란 펜 미션</small><p class="q1 bl">${esc(pk.none ? '고칠 곳이 없대! 한 문장만 늘려 보자' : pk.mission)}</p></div>` : '')
        + (ph ? gsPhoto(T, id) : '') + `<button class="glk" data-one>한 단계씩 알려 줘</button><p class="gerr" id="gsm" role="status"></p><div class="gnav"><button data-cl>이전</button><button data-nx2 class="${all ? 'on' : ''}">다 했어요</button></div>`; }
    o.firstChild.innerHTML = h; o.scrollTop = keep ? y : 0; bind(st); };
  const bind = st => { const q = (sel, f) => o.querySelectorAll(sel).forEach(b => b.onclick = () => f(b)), s = st[i], msg = t => { const m = o.querySelector('#gsm'); if (m) m.textContent = t; };
    if (id === 'en') enBind(o, s, () => { save(); draw(true); });
    q('.gx,[data-cl]', () => { save(); close(); toast('여기까지 적어 뒀어. 칸에서 이어서 할 수 있어'); });
    q('[data-pv]', () => { if (i) { if (id === 'en') enHush(); i--; save(); draw(); } });
    q('[data-nx]', () => { if (!gsOk(T, id, s)) { msg(G_NEED[s.k]); return; } if (i === st.length - 1) { fin(); return; } if (id === 'en') enHush(); i++; save(); draw(); });
    q('[data-nx2]', b => { if (b.classList.contains('on')) fin(); else msg(st.some(x => x.k === 'photo') && !gsNp(T, id) && !GV.noph ? '공책 사진을 올려 줘!' : '아직 체크 안 한 순서가 있어!'); });
    q('[data-peek]', () => { peek = true; draw(); }); q('[data-one]', () => { lv = 1; i = 0; draw(); });
    q('[data-g]', b => { const j = Number(b.dataset.g); g = st.map((_, x) => x === j ? (g[x] ? 0 : 1) : g[x] ? 1 : 0); save(); draw(true); });
    q('[data-c]', b => { const a = GV[s.id] = GV[s.id] || []; a[0] = b.dataset.c; draw(true); });
    o.querySelectorAll('.gin[data-f]').forEach(inp => inp.oninput = () => { const f = inp.dataset.f; if (f === '') GV[s.id] = inp.value; else { const a = GV[s.id] = GV[s.id] || []; a[f] = inp.value; } const nx = o.querySelector('[data-nx]'); if (nx) nx.classList.toggle('on', gsOk(T, id, s)); msg(''); });
    o.querySelectorAll('[data-ph]').forEach(inp => inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; const e = o.querySelector('#gsph'); e.textContent = '사진 올리는 중… ⏳';
      if (await gsUp(T, gsPk(id), f)) { delete GV.noph; draw(true); return; }
      e.innerHTML = '사진이 안 올라갔어. 인터넷을 확인하고 다시 찍어 줘.<br><button class="glk" data-np>그래도 안 돼. 공책을 엄마한테 바로 보여줄게</button>'; const b = e.querySelector('[data-np]'); b.onclick = () => { GV.noph = 1; save(); draw(true); toast('알겠어! 끝나면 공책을 엄마한테 보여주자'); }; }); };
  draw();
}

/* ---------- ⑦ 공부 방법 화면 ---------- */
let mdV = 0, mdK = 0;
function pMethod() {
  const N = ['네 걸음', '과목마다', '방학 하루 흐름', '한 주 흐름', '영어 소리'];
  const V = [() => `<h2>공부는 친구 사귀기랑 똑같아</h2><p>처음 만나고, 같이 해 보고, 잘 맞는지 보고, 또 만나면 진짜 친구가 돼. 모든 공부가 이 네 걸음이야!</p>${f4List(FD)}<div class="grule"><b>왜 다시 만나?</b> 한 번 본 건 금방 잊어버려. 잊을 만할 때 다시 보면 오래 기억나.</div>`,
    () => `<div class="gch">${FM.map((x, k) => `<button data-mk="${k}" class="${k === mdK ? 'on' : ''}">${esc(x[0])}</button>`).join('')}</div>${f4Page(mdK)}`,
    () => `${vacFrom(today()) ? '<button class="btn gw" data-vi="1" style="width:100%;margin-bottom:14px">🎉 방학 안내 다시 보기</button>' : ''}<h2>방학 하루는 이렇게 흘러가</h2><p>순서에는 다 이유가 있어. 이유를 알면 순서가 저절로 외워져!</p><div class="gdf">${DAYF.map(d => `<div><b>${d[0]}</b><span><b>${d[1]}</b><small>${d[2]}</small>${d[3]}</span></div>`).join('')}</div>`,
    () => `<h2>한 주 안에서 다시 만나</h2><p>같은 색은 같은 걸음이야. 오늘 만난 게 언제 다시 나오는지 찾아봐.</p><div class="f4n">${FS.map((n, k) => `<span style="background:${F4C[k]}">${k + 1}. ${n}</span>`).join('')}</div>${WKF.map(w => { const n = Math.max(7, w[1].length); return `<div class="gwf"><b>${w[0]}</b><small>${w[2]}</small><div style="grid-template-columns:repeat(${n},minmax(0,1fr))">${Array.from({ length: n }, (_, k) => { const x = w[1][k] || ''; return `<span ${x ? `style="background:${F4C[WC[x]]}"` : ''}><i>${k === 7 ? '다음 화' : '월화수목금토일'[k]}</i>${x}</span>`; }).join('')}</div></div>`; }).join('')}`,
    () => enSetup()];
  $('#panel').innerHTML = `<div class="ttl"><h2>공부 방법</h2><span>${mdV + 1} / ${N.length}</span></div><div class="gch">${N.map((x, k) => `<button data-mv="${k}" class="${k === mdV ? 'on' : ''}">${x}</button>`).join('')}</div><div class="gsc in">${V[mdV]()}<div class="gnav"><button data-mv="${mdV - 1}" ${mdV ? '' : 'disabled'}>이전</button><button class="on" data-mv="${(mdV + 1) % N.length}">${mdV === N.length - 1 ? '처음부터 다시' : '다음'}</button></div></div>`;
  $('#panel').querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { enHush(); mdV = Number(b.dataset.mv); render(); window.scrollTo(0, 0); });
  $('#panel').querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { mdK = Number(b.dataset.mk); render(); });
  $('#panel').querySelectorAll('[data-vi]').forEach(b => b.onclick = () => vacIntro());
  if (mdV === 4) enSetupBind($('#panel'));
}

document.head.insertAdjacentHTML('beforeend', `<link href="https://fonts.googleapis.com/css2?family=Gaegu:wght@700&display=swap" rel="stylesheet"><style>
.vr{display:grid;grid-template-columns:104px minmax(0,1fr);gap:12px;align-items:center;padding:9px 14px;border-radius:14px;margin-bottom:7px;font-size:18px;line-height:1.45;word-break:keep-all}
.gsov{overflow:auto;place-items:start center!important}.ov .card.gsc{text-align:left;max-width:760px;margin:auto;padding:clamp(18px,3vw,30px)}
.gsc h2{font:400 clamp(24px,3.6vw,31px)/1.3 Jua,sans-serif;margin:6px 0 10px}.gsc p{font-size:18px;margin:0 0 12px;line-height:1.55;word-break:keep-all}.gsc ol{font-size:18px;line-height:1.7;margin:0 0 12px;padding-left:26px}.gsc b{font-family:Jua,sans-serif;font-weight:400}
.gtop{display:flex;justify-content:space-between;align-items:center;gap:10px;font:400 17px Jua,sans-serif;color:var(--soft)}.gx{flex:none;white-space:nowrap;border:1px solid var(--line);border-radius:12px;background:#fff;min-height:44px;padding:4px 14px;font:400 16px Jua,sans-serif;color:var(--soft)}
.gsc .gsub{color:var(--soft);font-size:16px;margin:0 0 4px}.gdots{display:flex;gap:6px;margin:12px 0 16px}.gdots i{flex:1;height:9px;border-radius:9px;background:#E9E6DE}.gdots .d{background:#F09A9A}.gdots .n{background:var(--red)}
.grule{background:#E6F1FB;color:#0C447C;border-radius:14px;padding:10px 16px;margin:0 0 12px;font-size:17px;line-height:1.55}.gmemo{background:#FFF0CF;color:#5A3A00;border-radius:14px;padding:10px 16px;margin:0 0 12px}.gsc .gmemo p{margin:3px 0}
.f4{display:grid;gap:8px;margin:0 0 14px}.f4>div{border-radius:14px;padding:11px 16px;display:grid;grid-template-columns:128px minmax(0,1fr);gap:10px;align-items:center;font-size:18px;line-height:1.5}.f4 b{font-size:19px}
.f4t{display:grid;gap:4px;margin-top:6px}.f4t>span{border-radius:10px;padding:6px 12px;font-size:16px;line-height:1.45;text-align:left}.f4t b{font:400 16px Jua,sans-serif}.f4n{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.f4n>span{border-radius:999px;padding:4px 12px;font:400 15px Jua,sans-serif}
.f4l{display:inline-flex;align-items:center;align-self:flex-start;min-height:40px;color:#185FA5;text-decoration:underline;text-underline-offset:3px;font-size:15px}
.gin{width:100%;min-height:54px;border-radius:14px;border:2px solid var(--line);padding:8px 14px;font:inherit;font-size:19px;background:#fff;margin:0 0 10px}.gin:focus{border-color:#378ADD;outline:0}.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.g3 label{font-size:15px;color:var(--soft)}
.gch{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.gch button{font:400 17px Jua,sans-serif;min-height:46px;padding:6px 16px;border-radius:999px;border:1px solid var(--line);background:#fff}.gch .on{border-color:#378ADD;background:#E6F1FB;color:#0C447C}
.gnav{display:grid;grid-template-columns:1fr 2fr;gap:10px;margin-top:16px}.gnav button{font:400 20px Jua,sans-serif;min-height:58px;border-radius:16px;border:1px solid var(--line);background:#fff}.gnav button:last-child{background:#EDEAE3;color:var(--soft)}.gnav button.on:last-child{background:var(--red);border-color:var(--red);color:#fff}.gnav button:disabled{opacity:.35}
.gsc .gerr{color:var(--red);font-size:16px;min-height:22px;margin:6px 0 0}.gph{display:block!important;text-align:center;cursor:pointer;background:var(--bg);color:var(--ink);border:2px dashed #BDB9AE;font-size:19px}.gph input{position:absolute;opacity:0;width:1px;height:1px}.gph.ok{border:2px solid #3B6D11;background:#EAF3DE;color:#3B6D11}.gph:focus-within{outline:3px solid #378ADD}
.glk{border:0;background:none;color:#185FA5;text-decoration:underline;text-underline-offset:3px;min-height:46px;font:inherit;font-size:17px;padding:0}.gck{display:flex;gap:12px;align-items:center;width:100%;text-align:left;min-height:54px;padding:8px 14px;margin:0 0 8px;border-radius:14px;border:1px solid var(--line);background:#fff;font-size:18px}.gck::before{content:"";flex:none;width:26px;height:26px;border-radius:50%;border:2.5px solid #BDB9AE}.gck.on{background:var(--redbg)}.gck.on::before{border:5px solid var(--red)}
.gmt{border-radius:16px;overflow:hidden;border:1px solid #EBD9AE;margin:0 0 12px}.gmt>div{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);border-top:1px solid #EBD9AE}.gmt>div:first-child{border:0}.gmt>div>span{padding:9px 14px;font-size:18px;overflow-wrap:anywhere}.gmt>div>span:first-child{background:#FFF0CF;color:#5A3A00}.gmt small{display:block;font-size:14px;color:#8A5A00}.gmt .mh span{font:400 16px Jua,sans-serif}.gmt i{display:inline-block;width:3.2em;border-bottom:2.5px solid #B98A2A;margin:0 3px}
.nb{margin:0 0 14px}.nb figcaption{font:400 17px Jua,sans-serif;margin-bottom:6px}.pg{background:#FFFEFA;border:1px solid #D8D3C4;border-radius:6px 14px 14px 6px;padding:12px 0 14px 34px;position:relative;overflow:hidden}.pg::before{content:"";position:absolute;left:25px;top:0;bottom:0;width:1.5px;background:#F0A9A9}.pg div{height:38px;border-bottom:1.5px solid #BFD6EA;font:700 clamp(16px,3vw,25px)/38px Gaegu,"Gowun Dodum",cursive;padding-left:6px;white-space:nowrap}.pg .e{font:14px/38px "Gowun Dodum",sans-serif;color:#767267}.pg .bl{color:#1450C8}.pg u{text-decoration:underline wavy #D63B3B 2px;text-underline-offset:4px}
.gend{text-align:center;padding:20px 0}.gring{width:112px;height:112px;border:9px solid var(--red);border-radius:50%;margin:0 auto 12px;transform:rotate(-8deg);display:grid;place-items:center;font:400 27px Jua,sans-serif;color:var(--red)}
.gcard{background:#E6F1FB;color:#0C447C;border-radius:16px;padding:14px 18px;margin:0 0 12px;text-align:left}.gcard b{display:block;font:400 21px/1.35 Jua,sans-serif}.gcard p{font-size:17px;margin:4px 0 10px;line-height:1.5}.gcard p b{display:inline;font-size:18px}.gcard small{display:block;font-size:14px}.gcard .btn{font-size:18px;min-height:48px;padding:8px 20px}.gcard.pk{background:#FDE9EE;color:#7A1F3A}.gcard .q1{font:400 21px/1.45 Jua,sans-serif;margin:2px 0 8px}.gcard .bl{color:#0C447C}.gcard .big{font-size:28px;color:var(--red)}
.qz{background:#fff;border:1px solid var(--line);color:var(--ink);margin-top:14px}.a4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0}.a4 button{border:2.5px solid transparent;border-radius:14px;min-height:56px;font:400 17px Jua,sans-serif;padding:4px}.a4 .on{border-color:currentColor}
.gdf>div{display:grid;grid-template-columns:62px minmax(0,1fr);gap:12px;padding:12px 0;border-top:1px solid var(--line);font-size:17px}.gdf>div>b{color:var(--red);font-size:19px}.gdf span b{display:block;font-size:20px}.gdf small{display:block;color:var(--soft);font-size:15px}
.gwf{border-top:1px solid var(--line);padding:12px 0}.gwf>b{font-size:19px}.gwf small{color:var(--soft);font-size:15px;margin-left:8px}.gwf>div{display:grid;gap:3px;margin-top:8px}.gwf span{background:var(--bg);color:#767267;border-radius:10px;min-height:62px;padding:5px 2px;text-align:center;font-size:14px;line-height:1.3;word-break:keep-all}.gwf i{display:block;font-style:normal;font-size:13px;color:var(--soft)}
@media (max-width:560px){.f4>div{grid-template-columns:1fr;gap:2px}.a4{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>`);
