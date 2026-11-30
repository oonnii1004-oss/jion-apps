// 지오월드 데이터 — 주니어 섬
// 학습 순서 = 엄마가 보내준 자료 순서
window.CURR = (() => {
  const a = [];
  for (let i = 1; i <= 14; i++) a.push({ id: 'B-' + i, label: 'B-' + i, part: '수동태' });
  for (let i = 1; i <= 13; i++) a.push({ id: 'C-' + i, label: 'C-' + i, part: '의문문' });
  for (let i = 1; i <= 8; i++) a.push({ id: 'D-' + i, label: 'D-' + i, part: 'to부정사·동명사·8품사' });
  for (let i = 1; i <= 8; i++) a.push({ id: 'E-' + i, label: 'E-' + i, part: 'to부정사·동명사 심화' });
  for (let i = 1; i <= 6; i++) a.push({ id: 'F-' + i, label: 'F-' + i, part: '관계대명사·전치사' });
  for (let i = 1; i <= 30; i++) a.push({ id: 'G-' + i, label: 'G-' + i, part: '초등 1분 영문법(동화)' });
  return a;
})();

// 17시제 (책 표기 그대로)
window.TENSES = [
  null,
  { n: 1, name: '현재', tip: '자주 하는 일' },
  { n: 2, name: '현재진행', tip: '지금 이 순간' },
  { n: 3, name: '과거', tip: '이미 지난 일' },
  { n: 4, name: '과거진행', tip: '그때 그 순간' },
  { n: 5, name: '현재완료', tip: '내 마음 강조' },
  { n: 6, name: '과거완료', tip: '과거보다 더 과거' },
  { n: 7, name: 'will', tip: '지금 생각한 미래' },
  { n: 8, name: 'be going to', tip: '이미 계획한 미래' },
  { n: 9, name: 'would', tip: '아직 고민 중' },
  { n: 10, name: 'may', tip: '아직 고민 중' },
  { n: 11, name: 'might', tip: '아직 고민 중' },
  { n: 12, name: 'can', tip: '능력이 되는 일' },
  { n: 13, name: 'could', tip: '옛날엔 할 수 있었음' },
  { n: 14, name: 'must', tip: '해야만 하는 일' },
  { n: 15, name: 'have to', tip: '해야만 하는 일' },
  { n: 16, name: "don't have to", tip: '굳이 할 필요 없는 일' },
  { n: 17, name: 'should', tip: '하는 것이 좋은 일' }
];

// 블록 재료 (시제별)
window.MAT = [null,
  { k: '흙', c: '#8B5A2B' }, { k: '흙', c: '#8B5A2B' },
  { k: '나무', c: '#B8864B' }, { k: '나무', c: '#B8864B' },
  { k: '돌', c: '#8C8C8C' }, { k: '돌', c: '#8C8C8C' },
  { k: '구리', c: '#D07A3E' }, { k: '구리', c: '#D07A3E' },
  { k: '철', c: '#D8D8D8' }, { k: '철', c: '#D8D8D8' }, { k: '철', c: '#D8D8D8' },
  { k: '금', c: '#F2C230' }, { k: '금', c: '#F2C230' },
  { k: '다이아', c: '#4FE3D8' }, { k: '다이아', c: '#4FE3D8' }, { k: '다이아', c: '#4FE3D8' },
  { k: '에메랄드', c: '#2ECC71' }
];

// 동사: 권|원형|과거|과거분사|한국어어간|한국어아/어형|미래관형(불규칙만)|발음원형|발음과거|발음과거분사|수동주어|수동주어뜻|복수(1)|수동주어발음|수동어간|수동아/어형|건물
// 수동주어 비어 있으면 목적어를 받지 않는 동사(수동 없음)
window.VERB_SRC = `
B-1|take|took|taken|가져오|가져와||테이크|툭|테이큰|The bag|그 가방|0|더 백|가져와지|가져와져|창고
B-1|feel|felt|felt|느끼|느껴||필|펠트|펠트||||||||감정 연구소
B-1|eat|ate|eaten|먹|먹어||잇|에잇|이튼|The apple|그 사과|0|디 애플|먹어지|먹어져|식당
B-1|read|read|read|읽|읽어||리드|레드|레드|The book|그 책|0|더 북|읽히|읽혀|도서관
B-1|wash|washed|washed|씻|씻어||워시|워시트|워시트|The car|그 차|0|더 카|씻기|씻겨|세차장
B-1|move|moved|moved|옮기|옮겨||무브|무브드|무브드|The desk|그 책상|0|더 데스크|옮겨지|옮겨져|이삿짐 센터
B-1|write|wrote|written|쓰|써||라이트|로우트|리튼|The letter|그 편지|0|더 레터|쓰이|쓰여|우체국
B-1|sing|sang|sung|노래하|노래해||씽|쌩|썽|The song|그 노래|0|더 쏭|불리|불려|노래방
B-1|buy|bought|bought|사|사||바이|보트|보트|The pen|그 펜|0|더 펜|사지|사져|문구점
B-1|draw|drew|drawn|그리|그려||드로|드루|드론|The mountain|그 산|0|더 마운튼|그려지|그려져|미술관
B-1|drive|drove|driven|운전하|운전해||드라이브|드로우브|드리븐|The truck|그 트럭|0|더 트럭|운전되|운전돼|주유소
B-1|show|showed|shown|보여주|보여줘||쇼우|쇼우드|쇼운|The movie|그 영화|0|더 무비|상영되|상영돼|영화관
B-1|steal|stole|stolen|훔치|훔쳐||스틸|스토울|스토울른|The wallet|그 지갑|0|더 월릿|도난당하|도난당해|경찰서
B-1|play|played|played|연주하|연주해||플레이|플레이드|플레이드|The music|그 음악|0|더 뮤직|연주되|연주돼|공연장
B-1|bake|baked|baked|굽|구워|구울|베이크|베이크트|베이크트|The bread|그 빵|0|더 브레드|구워지|구워져|빵집
B-1|wipe|wiped|wiped|닦|닦아||와이프|와이프트|와이프트|The window|그 창문|0|더 윈도우|닦이|닦여|유리 가게
B-1|use|used|used|사용하|사용해||유즈|유즈드|유즈드|The pillow|그 베개|0|더 필로우|사용되|사용돼|침대 가게
B-2|see|saw|seen|보|봐||씨|쏘|씬|The star|그 별|0|더 스타|보이|보여|천문대
B-2|act|acted|acted|연기하|연기해||액트|액티드|액티드||||||||극장
B-2|tear|tore|torn|찢|찢어||테어|토어|톤|My notes|나의 노트들|1|마이 노우츠|찢어지|찢어져|종이 공장
B-2|put|put|put|놓|놓아||풋|풋|풋|My toys|나의 장난감들|1|마이 토이즈|놓이|놓여|장난감 가게
B-2|wear|wore|worn|입|입어||웨어|워어|원|My coat|나의 코트|0|마이 코우트|입히|입혀|옷가게
B-2|invite|invited|invited|초대하|초대해||인바이트|인바이티드|인바이티드|My friends|나의 친구들|1|마이 프렌즈|초대되|초대돼|파티장
B-2|rinse|rinsed|rinsed|헹구|헹궈||린스|린스트|린스트|My chopsticks|나의 젓가락들|1|마이 찹스틱스|헹궈지|헹궈져|부엌
B-2|sharpen|sharpened|sharpened|깎|깎아||샤펀|샤펀드|샤펀드|A pencil|연필 한 자루|0|어 펜슬|깎이|깎여|필통 공방
B-2|sell|sold|sold|팔|팔아||쎌|쏘울드|쏘울드|An eraser|지우개 하나|0|언 이레이서|팔리|팔려|시장
B-2|peel|peeled|peeled|껍질을 벗기|껍질을 벗겨||필|필드|필드|An orange|오렌지 하나|0|언 오린지|껍질이 벗겨지|껍질이 벗겨져|과일 가게
B-2|boil|boiled|boiled|삶|삶아||보일|보일드|보일드|An egg|달걀 하나|0|언 에그|삶아지|삶아져|달걀 가게
B-3|meet|met|met|만나|만나||미트|멧|멧|The teacher|그 선생님|0|더 티처|만나지|만나져|학교
B-3|make|made|made|만들|만들어||메이크|메이드|메이드|The cake|그 케이크|0|더 케이크|만들어지|만들어져|케이크 공방
B-3|melt|melted|melted|녹이|녹여||멜트|멜티드|멜티드|The ice|그 얼음|0|디 아이스|녹여지|녹여져|얼음 창고
B-3|copy|copied|copied|복사하|복사해||카피|카피드|카피드|The page|그 페이지|0|더 페이지|복사되|복사돼|복사 가게
B-3|lock|locked|locked|잠그|잠가||락|락트|락트|The door|그 문|0|더 도어|잠기|잠겨|열쇠 가게
B-3|save|saved|saved|저축하|저축해||세이브|세이브드|세이브드|The money|그 돈|0|더 머니|저축되|저축돼|은행
B-3|fold|folded|folded|접|접어||포울드|포울디드|포울디드|The paper|그 종이|0|더 페이퍼|접히|접혀|종이접기 교실
B-4|say|said|said|말하|말해||세이|세드|세드|The word|그 단어|0|더 워드|말해지|말해져|방송국
B-4|cry|cried|cried|울|울어||크라이|크라이드|크라이드||||||||손수건 가게
B-4|clean|cleaned|cleaned|청소하|청소해||클린|클린드|클린드|The room|그 방|0|더 룸|청소되|청소돼|청소 회사
B-4|find|found|found|찾|찾아||파인드|파운드|파운드|The key|그 열쇠|0|더 키|발견되|발견돼|분실물 센터
B-4|dry|dried|dried|말리|말려||드라이|드라이드|드라이드|The towel|그 수건|0|더 타월|말려지|말려져|빨래방
B-4|throw|threw|thrown|던지|던져||쓰로우|쓰루|쓰로운|The ball|그 공|0|더 볼|던져지|던져져|야구장
B-5|cook|cooked|cooked|요리하|요리해||쿡|쿡트|쿡트|The rice|그 밥|0|더 라이스|요리되|요리돼|요리 학교
B-5|surprise|surprised|surprised|놀라게 하|놀라게 해||서프라이즈|서프라이즈드|서프라이즈드|My mom|나의 엄마|0|마이 맘|놀라|놀라|선물 가게
B-5|dust|dusted|dusted|먼지를 털|먼지를 털어||더스트|더스티드|더스티드|The shelf|그 선반|0|더 셸프|먼지가 털어지|먼지가 털어져|골동품 가게
B-5|park|parked|parked|주차하|주차해||파크|파크트|파크트|The bike|그 자전거|0|더 바이크|주차되|주차돼|주차장
B-5|install|installed|installed|설치하|설치해||인스톨|인스톨드|인스톨드|The fan|그 선풍기|0|더 팬|설치되|설치돼|전자 상가
B-5|arrange|arranged|arranged|정리하|정리해||어레인지|어레인지드|어레인지드|His books|그의 책들|1|히즈 북스|정리되|정리돼|서점
B-6|catch|caught|caught|잡|잡아||캐치|코트|코트|The fish|그 물고기|0|더 피시|잡히|잡혀|낚시터
B-6|harvest|harvested|harvested|수확하|수확해||하비스트|하비스티드|하비스티드|The strawberry|그 딸기|0|더 스트로베리|수확되|수확돼|딸기 농장
B-6|chop|chopped|chopped|자르|잘라||찹|찹트|찹트|The tree|그 나무|0|더 트리|잘리|잘려|목공소
B-6|break|broke|broken|부수|부숴||브레이크|브로우크|브로우큰|Your phone|너의 휴대폰|0|유어 폰|부서지|부서져|수리점
B-6|recycle|recycled|recycled|재활용하|재활용해||리사이클|리사이클드|리사이클드|Some boxes|몇몇 상자들|1|썸 박시즈|재활용되|재활용돼|재활용 센터
B-6|roast|roasted|roasted|굽|구워|구울|로우스트|로우스티드|로우스티드|Those eels|저 장어들|1|도우즈 일즈|구워지|구워져|장어집
B-7|roll|rolled|rolled|굴리|굴려||로울|로울드|로울드|The dough|그 반죽|0|더 도우|굴려지|굴려져|피자 가게
B-7|raise|raised|raised|키우|키워||레이즈|레이즈드|레이즈드|The puppy|그 강아지|0|더 퍼피|키워지|키워져|강아지 학교
B-7|empty|emptied|emptied|비우|비워||엠티|엠티드|엠티드|The trash can|그 쓰레기통|0|더 트래시 캔|비워지|비워져|환경 센터
B-7|feed|fed|fed|먹이를 주|먹이를 줘||피드|페드|페드|My dog|나의 강아지|0|마이 독|먹이를 받|먹이를 받아|강아지 카페
B-7|ride|rode|ridden|타|타||라이드|로우드|리든|The horse|그 말|0|더 호스|타지|타져|목장
B-7|change|changed|changed|바꾸|바꿔||체인지|체인지드|체인지드|The bulb|그 전구|0|더 벌브|바뀌|바뀌어|전구 가게
B-7|roam|roamed|roamed|돌아다니|돌아다녀||로움|로움드|로움드||||||||숲속 오두막
B-7|hope|hoped|hoped|바라|바라||호웁|호웁트|호웁트||||||||소원 우물
B-8|watch|watched|watched|보|봐||와치|와치트|와치트|The show|그 쇼|0|더 쇼우|시청되|시청돼|TV 방송국
B-8|give|gave|given|주|줘||기브|게이브|기븐|The gift|그 선물|0|더 기프트|주어지|주어져|선물 상자 집
B-8|build|built|built|짓|지어|지을|빌드|빌트|빌트|The house|그 집|0|더 하우스|지어지|지어져|건설 회사
B-8|shout|shouted|shouted|소리치|소리쳐||샤우트|샤우티드|샤우티드||||||||응원석
B-9|water|watered|watered|물을 주|물을 줘||워터|워터드|워터드|The plants|그 식물들|1|더 플랜츠|물이 주어지|물이 주어져|온실
B-9|lend|lent|lent|빌려주|빌려줘||렌드|렌트|렌트|The umbrella|그 우산|0|디 엄브렐라|빌려지|빌려져|우산 대여소
B-9|fish|fished|fished|낚시하|낚시해||피시|피시트|피시트||||||||부두
B-9|hop|hopped|hopped|깡충 뛰|깡충 뛰어||합|합트|합트||||||||토끼굴
B-10|publish|published|published|출판하|출판해||퍼블리시|퍼블리시트|퍼블리시트|The magazine|그 잡지|0|더 매거진|출판되|출판돼|출판사
B-10|pinch|pinched|pinched|꼬집|꼬집어||핀치|핀치트|핀치트|My cheek|나의 볼|0|마이 칙|꼬집히|꼬집혀|게 수족관
B-10|go|went|gone|가|가||고우|웬트|건||||||||기차역
B-11|tug|tugged|tugged|잡아당기|잡아당겨||터그|터그드|터그드|The rope|그 밧줄|0|더 로우프|당겨지|당겨져|줄다리기장
B-11|slice|sliced|sliced|얇게 썰|얇게 썰어||슬라이스|슬라이스트|슬라이스트|The cheese|그 치즈|0|더 치즈|얇게 썰리|얇게 썰려|치즈 가게
B-11|fix|fixed|fixed|고치|고쳐||픽스|픽스트|픽스트|The lamp|그 전등|0|더 램프|고쳐지|고쳐져|전등 가게
B-11|hang|hung|hung|걸|걸어||행|헝|헝|The picture|그 그림|0|더 픽처|걸리|걸려|갤러리
B-11|book|booked|booked|예약하|예약해||북|북트|북트|The ticket|그 표|0|더 티킷|예약되|예약돼|여행사
B-11|crawl|crawled|crawled|기어가|기어가||크롤|크롤드|크롤드||||||||아기 놀이방
B-12|pat|patted|patted|쓰다듬|쓰다듬어||팻|패티드|패티드|The cat|그 고양이|0|더 캣|쓰다듬어지|쓰다듬어져|고양이 카페
B-12|teach|taught|taught|가르치|가르쳐||티치|토트|토트|The students|그 학생들|1|더 스튜던츠|가르쳐지|가르쳐져|학원
B-12|pull|pulled|pulled|당기|당겨||풀|풀드|풀드|The cart|그 수레|0|더 카트|당겨지|당겨져|마구간
B-12|pour|poured|poured|붓|부어|부을|포어|포어드|포어드|The milk|그 우유|0|더 밀크|부어지|부어져|우유 공장
B-12|cut|cut|cut|자르|잘라||컷|컷|컷|Her nails|그녀의 손톱들|1|허 네일즈|잘리|잘려|미용실
B-13|hide|hid|hidden|숨기|숨겨||하이드|히드|히든|The treasure|그 보물|0|더 트레저|숨겨지|숨겨져|보물섬 동굴
B-13|repair|repaired|repaired|수리하|수리해||리페어|리페어드|리페어드|The chair|그 의자|0|더 체어|수리되|수리돼|가구 공방
B-13|collect|collected|collected|모으|모아||컬렉트|컬렉티드|컬렉티드|The leaves|그 낙엽들|1|더 리브즈|모아지|모아져|낙엽 공원
B-13|visit|visited|visited|방문하|방문해||비짓|비지티드|비지티드|The library|그 도서관|0|더 라이브러리|방문되|방문돼|관광 안내소
B-13|shriek|shrieked|shrieked|비명을 지르|비명을 질러||슈리크|슈리크트|슈리크트||||||||유령의 집
B-14|bite|bit|bitten|물|물어||바이트|빗|비튼|The sandwich|그 샌드위치|0|더 샌드위치|물리|물려|샌드위치 가게
B-14|discuss|discussed|discussed|의논하|의논해||디스커스|디스커스트|디스커스트|The plan|그 계획|0|더 플랜|의논되|의논돼|회의실
B-14|light|lit|lit|불을 붙이|불을 붙여||라이트|릿|릿|The candles|그 초들|1|더 캔들즈|불이 붙여지|불이 붙여져|양초 공방
B-14|hammer|hammered|hammered|망치질하|망치질해||해머|해머드|해머드|The nails|그 못들|1|더 네일즈|망치질되|망치질돼|대장간
B-14|pair|paired|paired|짝을 맞추|짝을 맞춰||페어|페어드|페어드|The socks|그 양말들|1|더 삭스|짝이 맞춰지|짝이 맞춰져|양말 가게
C-3|sweep|swept|swept|쓸|쓸어||스윕|스웹트|스웹트|The floor|그 바닥|0|더 플로어|쓸리|쓸려|빗자루 가게
C-10|wrap|wrapped|wrapped|포장하|포장해||랩|랩트|랩트|The present|그 선물|0|더 프레즌트|포장되|포장돼|포장 가게
D-6|assemble|assembled|assembled|조립하|조립해||어셈블|어셈블드|어셈블드|The robot|그 로봇|0|더 로우봇|조립되|조립돼|로봇 공장
`;

// 기능어 발음
window.PRON = {
  i: '아이', you: '유', he: '히', she: '쉬', we: '위', they: '데이', it: '잇',
  am: '앰', is: '이즈', are: '아', was: '워즈', were: '워',
  do: '두', does: '더즈', did: '디드', "don't": '도운트', "doesn't": '더즌트', "didn't": '디든트',
  have: '해브', has: '해즈', had: '해드', "haven't": '해븐트', "hasn't": '해즌트', "hadn't": '해든트',
  will: '윌', "won't": '워운트', would: '우드', "wouldn't": '우든트', may: '메이', might: '마이트',
  can: '캔', "can't": '캔트', could: '쿠드', "couldn't": '쿠든트', must: '머스트', should: '슈드', "shouldn't": '슈든트',
  to: '투', going: '고잉', be: '비', been: '빈', being: '비잉', not: '낫',
  "isn't": '이즌트', "aren't": '안트', "wasn't": '워즌트', "weren't": '원트', "i'm": '아임'
};
