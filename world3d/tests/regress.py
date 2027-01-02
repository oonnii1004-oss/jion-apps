"""지오월드 회귀 테스트 (진짜 지오 기록·리모컨 서버와는 연결하지 않아요)
실행: python3 world3d/tests/regress.py [사진 폴더]
 - 지역마다 '지오 화면'과 '체험판'을 열어 오류 없이 켜지는지 확인
 - checks_*: 단계마다 새로 만든 기능 확인을 추가
"""
import sys, os, json, threading, functools, http.server, datetime
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
SHOT = sys.argv[1] if len(sys.argv) > 1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
PORT = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{PORT}/world3d/'
fails, n = [], 0
def ok(name, cond, info=''):
    global n; n += 1
    print(('  ✅ ' if cond else '  ❌ ') + name + ('' if cond else f'  → {info}'), flush=True)
    if not cond: fails.append(name)
def unit_index(u):
    return PAGE_CI[u]
PAGE_CI = {}
def state(cur='B-1', region=None, **kw):
    """훈련·체크인을 끝낸 지오 상태"""
    k = datetime.date.today().isoformat()
    s = {'cur': PAGE_CI.get(cur, 0), 'rules': {'checkinOn': 0, 'gameWk': 0, 'gameWe': 0, 'gameVac': 0, 'gameVacWe': 0, 'testOn': 0, 'dogTalk': 0},
         'passMig': 1, 'mig1': 1, 'mig2': 1, 'region': region, 'ani3d': [], 'days': {k: {'said': 0, 'heard': 0, 'done': False, 'newStages': [], 'train': {'done': True}, 'ck': {'done': True}}}}
    r = kw.pop('rules', {}); s['rules'].update(r); s.update(kw); return s
class Game:
    def __init__(self, br, test=False, st=None):
        self.ctx = br.new_context(viewport={'width': 1280, 'height': 800}, has_touch=True)
        self.errs = []; self.missing = []
        self.ctx.route('**/*', lambda r: r.continue_() if f'127.0.0.1:{PORT}' in r.request.url else r.abort())
        self.p = self.ctx.new_page(); self.test = test
        self.p.on('pageerror', lambda e: self.errs.append(str(e)))
        self.p.on('console', lambda m: self.errs.append(m.text) if m.type in ('error', 'warning') and not any(w in m.text for w in ('ERR_FAILED', 'WebGL', 'GL Driver', 'GPU stall', 'AudioContext', '404')) else None)
        self.p.on('response', lambda r: self.missing.append(r.url) if r.status == 404 else None)
        self.p.on('dialog', lambda d: d.accept())
        if st is not None:
            self.p.goto(URL + 'plans/winter.md'); self.set(st)
        self.open()
    def set(self, st): self.p.evaluate('([k,s])=>localStorage.setItem(k,JSON.stringify(s))', ['geoworld_test' if self.test else 'geoworld_v3', st])
    def open(self):
        self.p.goto(URL + ('?test=1' if self.test else '')); self.ready()
    def ready(self):
        self.p.wait_for_function("window.__w && document.getElementById('loading').style.display==='none'", timeout=90000); self.p.wait_for_timeout(2500)
    def js(self, code, arg=None): return self.p.evaluate(code, arg)
    def reload(self): self.p.reload(); self.ready()
    def shot(self, name):
        if SHOT: os.makedirs(SHOT, exist_ok=True); self.p.screenshot(path=f'{SHOT}/{name}.png')
    def close(self): self.ctx.close()

def checks_load(br):
    print('■ 모든 지역 켜 보기')
    for test in (False, True):
        for reg in (None, 'magic', 'sea', 'forest'):
            g = Game(br, test, state('B-14', reg, rules={'playTown': 1})); nm = f"{'체험판' if test else '지오 화면'} · {reg or 'meadow'}"
            ok(nm + ' 지역 맞음', g.js('__w.REGION') == (reg or 'meadow'), g.js('__w.REGION'))
            ok(nm + ' 오류 없음', not g.errs, g.errs[:3]); g.shot(f"{'t' if test else 'j'}_{reg or 'meadow'}"); g.close()

def checks_gift(br):
    print('■ 큰 선물 안내 = 실제로 열리는 지역')
    want = {'B-2': '마법 마을', 'B-4': '바다 섬', 'B-6': '깊은 숲', 'B-8': '겨울왕국', 'B-10': '새로운 모험'}
    for u, w in want.items():
        g = Game(br, False, state(u))
        g.js("u=>{const S=__w.S,E=G.E;E.VERBS.filter(v=>v.book===u).forEach(v=>S.stg[v.base]={done:1});__w.bigGiftCheck(E.VERBS.find(v=>v.book===u))}", u)
        g.p.wait_for_selector('#gop', timeout=15000); g.p.click('#gop'); t = g.p.inner_text('#box')
        ok(f'{u} → {w}', w in t, t[:80]); g.shot('gift_' + u)
        if u in ('B-2', 'B-4', 'B-6', 'B-8'):   # 다음 단계로 넘어가면 정말 그 지역이 열리는지
            g.js("u=>{__w.S.cur=G.E.CI[u]+1}", u); g.js('()=>{G.closeModal();__w.worldMap()}'); m = g.p.inner_text('#box')
            ok(f'{u} 지나면 지도에 {w}', w in m, m[:200])
        ok(f'{u} 오류 없음', not g.errs, g.errs[:3]); g.close()

def checks_winter0(br):
    print('■ 겨울왕국 ⓪ 준비')
    card = "()=>{G.closeModal();__w.worldMap();const d=[...document.querySelectorAll('#box div')].filter(e=>e.children.length>2&&e.innerText.includes('겨울왕국')).pop();return d?d.innerText:''}"
    g = Game(br, False, state('B-8')); ok('B-8 끝내기 전: 지도에 이름 안 보임', '겨울왕국' not in g.js("()=>{__w.worldMap();return document.getElementById('box').innerText}")); g.close()
    for on in (0, 1):
        g = Game(br, False, state('B-9', rules={'winterOn': on})); t = g.js(card)
        ok(f'B-8 뒤 · 스위치 {on}: 아직 안 만든 지역이라 Coming soon, 출발 없음', 'Coming soon' in t and '출발' not in t, t)
        ok(f'스위치 {on}: 엄마·리모컨 말 없음', not any(w in t for w in ('엄마', '리모컨', '부모')), t); g.close()
    # 겨울 날씨: 초원 날씨 기록과 따로
    g = Game(br, True, state('B-14', 'snow', env={'t': .3, 'w': 'rain', 'snow': 0, 'rainbow': 0}))
    ok('겨울왕국엔 비가 안 옴', g.js("()=>{const a=new Set();for(let i=0;i<200;i++){__w.newMorning();a.add(__w.env().w)}return !a.has('rain')&&a.size===3}"))
    ok('겨울왕국은 늘 눈이 쌓여 있음', g.js('__w.env().snow') > .8)
    e = g.js("()=>{__w.env().w='snow';G.save();return JSON.parse(localStorage.getItem('geoworld_test')).env}")
    ok('초원 날씨 기록 그대로', e['w'] == 'rain' and e['snow'] == 0, e)
    ok('시간은 같이 흐름', g.js("()=>{__w.env().t=.5;return __w.S.env.t}") == .5); g.close()
    # 눈사람: 만든 지역에만
    old = [{'x': 40, 'y': 9, 'z': 60, 'r': 0, 'nose': 1}]
    g = Game(br, False, state('B-14', 'magic', snowmen=old, inv={'snowball': 9}, rpx={'magic': [20.5, 10.1, 94.5]}))
    ok('마법 마을에 초원 눈사람이 안 나타남', g.js('__w.smL().length') == 0)
    g.js("()=>{for(let i=0;i<12&&!__w.smL().length;i++){__w.setYaw(i*.55);__w.snowMan()}}")
    ok('마법 마을에서 눈사람 만들기', g.js('__w.smL().length') == 1, g.js('JSON.stringify([__w.P_.pos,__w.S.inv.snowball])')); ok('초원 기록은 그대로', g.js('__w.S.snowmen') == old)
    g.reload(); ok('다시 켜도 마법 마을에 있음', g.js('__w.smL().length') == 1 and g.js('__w.smDrawn()') == 1)
    g.js("()=>{__w.S.region=null;G.save()}"); g.reload()
    ok('초원엔 초원 눈사람만', g.js('__w.smDrawn()') == 1 and g.js('__w.smL()') == old); ok('오류 없음', not g.errs, g.errs[:3]); g.close()

def checks_snowtap(br):
    print('■ 눈사람 누르기: 보이는 가까운 눈사람만')
    hit = """([x,y,z,d,fp])=>new Promise(r=>{const w=__w;w.P_.pos.set(x+.5,y+.02,z+d+.5);w.P_.vel.set(0,0,0);w.setYaw(0);setTimeout(()=>{const c=w.cam(),V=c.position.clone().set(x+.5,y+1.1,z+.5).project(c);w.aimAt((V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight);r(w.hitSnowman())},900)})"""
    wall = "([x,y,z,h,on])=>{for(let u=0;u<h;u++)for(let e=-2;e<3;e++)__w.setBlock(x+e,y+u,z+1,on?__w.B.cobble:0)}"
    for reg in (None, 'magic'):
        nm = reg or 'meadow'; g = Game(br, False, state('B-14', reg, snowmen=[{'x': 3, 'y': 12, 'z': 3, 'r': 0}]))
        spot = g.js("""()=>{const w=__w;for(let z=20;z<100;z++)for(let x=25;x<100;x++){const y=w.height(x,z)+1;let f=1;for(let d=-1;f&&d<11;d++)for(let e=-2;f&&e<3;e++){for(let u=0;u<5;u++)if(w.get(x+e,y+u,z+d))f=0;if(!w.get(x+e,y-1,z+d)||w.get(x+e,y-1,z+d)===w.B.water)f=0}if(f)return[x,y,z]}return null}""")
        ok(nm + ' 트인 땅 찾음', bool(spot))
        if not spot: g.close(); continue
        g.js("([x,y,z])=>{const L=__w.smL();L.push({x,y,z,r:0});__w.drawSnowmen()}", spot); me = g.js('__w.smL().length-1')
        for view in ('처음 시점', '바꾼 시점'):
            ok(f'{nm} {view}: 가까우면 눌림', g.js(hit, spot + [3]) == me); ok(f'{nm} {view}: 멀면 안 가로챔', g.js(hit, spot + [9]) is None)
            g.js(wall, spot + [4, 1]); ok(f'{nm} {view}: 벽 뒤면 안 가로챔', g.js(hit, spot + [4]) is None)
            g.js(wall, spot + [4, 0])
            if view == '처음 시점': g.js(wall, spot + [1, 1]); ok(f'{nm} {view}: 낮은 담 너머로 보이면 눌림', g.js(hit, spot + [4]) == me); g.js(wall, spot + [1, 0])   # 1인칭은 화면 가운데로 조준해서 제외
            g.js("()=>document.getElementById('kV').click()"); g.p.wait_for_timeout(500)
        # 검수에서 찾은 경우: 문틀 아래(3인칭)에서도 눌리고, 멀거나 유리 뒤일 땐 당근을 먹지 않음
        door = "([x,y,z,on])=>{for(let e=-2;e<3;e++)for(let u=0;u<4;u++)if(e||u>1)__w.setBlock(x+e,y+u,z+3,on?__w.B.wood:0)}"
        g.js(door, spot + [1]); g.js('()=>__w.setPitch(-.7)'); ok(f'{nm} 문틀 아래에서도 눌림', g.js(hit, spot + [3]) == me, g.js(hit, spot + [3])); g.js(door, spot + [0]); g.js('()=>__w.setPitch(-.35)')
        eatT = "async([x,y,z,d])=>{const w=__w;w.S.inv.carrot=2;w.S.hunger=5;w.S.inv.stick=0;w.setSel('carrot','place');w.dogPos().set(x-12,y+3,z);w.animals().forEach(a=>{a.m.position.y=-50;a.b.pos.y=-50});G.closeModal();const c=w.cam(),V=c.position.clone().set(x+.5,y+1.1,z+.5).project(c);w.action((V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight,false);return w.S.inv.carrot}"
        g.js(hit, spot + [8]); ok(f'{nm} 먼 눈사람을 당근 들고 눌러도 안 먹음', g.js(eatT, spot + [8]) == 2)
        gl = "([x,y,z,on])=>{for(let u=0;u<4;u++)for(let e=-2;e<3;e++)__w.setBlock(x+e,y+u,z+1,on?__w.B.glass:0)}"
        g.js(gl, spot + [1]); g.js(hit, spot + [4]); ok(f'{nm} 유리 뒤 눈사람을 눌러도 당근 안 먹음', g.js(eatT, spot + [4]) == 2); g.js(gl, spot + [0])
        # 진짜 누르기: 당근 코 달기 → 치우기까지 예전처럼 되는지
        g.js(hit, spot + [3]); r = g.js("""async([x,y,z])=>{const w=__w,m0=w.dogPos().set(x-12,y+3,z),m=w.smL().length-1;w.S.inv.carrot=2;w.S.inv.stick=0;w.setSel('carrot','place');G.closeModal();const c=w.cam(),V=c.position.clone().set(x+.5,y+1.1,z+.5).project(c),X=(V.x+1)/2*innerWidth,Y=(1-V.y)/2*innerHeight;w.action(X,Y,false);const nose=w.smL()[m].nose;w.setSel(null,'mine');const n=w.smL().length;await new Promise(r=>setTimeout(r,500));w.dogPos().set(x-12,y+3,z);G.closeModal();w.action(X,Y,true);return [nose,n-w.smL().length,document.getElementById('box').innerText.slice(0,60),w.hitSnowman()]}""", spot)
        ok(nm + ' 당근 코 · 치우기 그대로', r[:2] == [1, 1], r); ok(nm + ' 다른 눈사람 기록 그대로', g.js('__w.S.snowmen') == [{'x': 3, 'y': 12, 'z': 3, 'r': 0}])
        ok(nm + ' 오류 없음', not g.errs, g.errs[:3]); g.close()

def checks_ladder(br):
    print('■ 사다리: 진짜 조작으로 오르고, 내려서고, 다시 내려오기')
    FIND = "()=>{const w=__w,o=[];for(let x=0;x<112;x++)for(let z=0;z<w.SZ;z++){let s=null;for(let y=1;y<26;y++){const l=[w.B.ladder,w.B.ropeladder].includes(w.get(x,y,z));if(l&&s==null)s=y;if(!l&&s!=null){o.push([x,s,y-1,z]);s=null}}}return o}"
    KEY = "const K=(c,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c})),W=m=>new Promise(r=>setTimeout(r,m));"
    UP = "async([x,y0,y1,z,ox,oz,yw])=>{" + KEY + "const w=__w,P=w.P_;G.closeModal();P.pos.set(x+ox,y0+.02,z+oz);P.vel.set(0,0,0);w.setYaw(yw);K('KeyW',1);const t=performance.now();let ok=0;while(performance.now()-t<20000){await W(50);G.closeModal();if(P.pos.y>y1+.9&&P.ground){ok=1;break}}K('KeyW',0);return ok||[P.pos.x,P.pos.y,P.pos.z,P.ground,G.paused,w.isLocked(),w.isSitting()].join()}"
    DOWN = "async([x,y0,y1,z])=>{" + KEY + "const w=__w,P=w.P_;G.closeModal();P.pos.set(x+.5,y1+.5,z+.5);P.vel.set(0,0,0);K('ShiftLeft',1);const b=document.getElementById('kD');const t=performance.now();while(performance.now()-t<20000&&P.pos.y>y0+.2){await W(50);b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));return P.pos.y<y0+.3}"
    for reg, want in (('sea', 2), ('forest', 1)):
        g = Game(br, False, state('B-14', reg)); L = g.js(FIND); ok(f'{reg} 사다리 {want}개 이상', len(L) >= want, L)
        for l in L:
            r = [g.js(UP, l + [ox, oz, yw]) for ox, oz in ((.5, .5), (.05, .9)) for yw in (0, 1.57, 3.14, 4.71)]
            ok(f'{reg} {l}: 어느 쪽을 봐도 꼭대기에 내려섬', all(v == 1 for v in r), r); ok(f'{reg} {l}: ⬇ 로 내려오기', g.js(DOWN, l))
        if reg == 'sea':   # 리조트: 1층 → 2층에서 내리기 (뒤로/옆으로)
            x, y0, y1, z = [q for q in L if q[0] == 71][0]
            F2 = "async([x,y0,z,key,yw])=>{" + KEY + "const w=__w,P=w.P_;G.closeModal();P.pos.set(x+.5,y0+.02,z+.5);w.setYaw(yw);K('KeyW',1);let t=performance.now();while(performance.now()-t<15000&&P.pos.y<y0+4.85)await W(20);K('KeyW',0);await W(150);K(key,1);t=performance.now();while(performance.now()-t<6000){await W(40);if(Math.hypot(P.pos.x-x-.5,P.pos.z-z-.5)>1.1)break}K(key,0);await W(900);return [+(P.pos.y-y0).toFixed(2),+(P.pos.x-x).toFixed(1),+(P.pos.z-z).toFixed(1)]}"
            for key, yw in (('KeyS', 0), ('KeyS', 1.57), ('KeyD', 0)):
                r = g.js(F2, [x, y0, z, key, yw]); ok(f'리조트 2층에서 내려서기 ({key}, {yw})', 4.9 <= r[0] <= 5.3, r)
        ok(f'{reg} 오류 없음', not g.errs, g.errs[:3]); g.close()

def checks_seaplay(br):
    print('■ 바다 섬: 지오가 갇히거나 못 누르는 곳이 없는지')
    KEY = "const w=__w,P=w.P_,K=(c,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c})),W=m=>new Promise(r=>setTimeout(r,m));G.closeModal();"
    g = Game(br, False, state('B-5', 'sea', rpx={'sea': [112.3, 0, 60]}))
    ok('세상 밖에 저장됐어도 역에서 시작', g.js('Math.hypot(__w.P_.pos.x-20.5,__w.P_.pos.z-94.5)') < 2, g.js('JSON.stringify(__w.P_.pos)')); g.close()
    g = Game(br, False, state('B-5', 'sea', rpx={'sea': [58.5, 10, 89.5]}, sea={'met': 1, 'mia': 1, 'rod': 1, 'fish': 0, 'shD': '', 'sh': [], 'egg': {'n': 3, 'd': '2020-01-01', 'h': '2020-01-02', 'met': 1}}))
    for nm, x, z, yw in (('동', 104.5, 50.5, -1.571), ('서', 7.5, 50.5, 1.571), ('남', 70.5, 104.5, 3.142), ('북', 56.5, 7.5, 0)):
        r = g.js("async([x,z,yw])=>{" + KEY + "P.pos.set(x,9.2,z);P.vel.set(0,0,0);w.setYaw(yw);K('KeyW',1);for(let i=0;i<60;i++){await W(150);G.closeModal()}const e=[P.pos.x,P.pos.y,P.pos.z];w.setYaw(yw+Math.PI);K('Space',1);let t=performance.now();while(performance.now()-t<25000&&Math.hypot(P.pos.x-56,P.pos.z-54)>39){await W(50);G.closeModal()}K('KeyW',0);K('Space',0);w.setJHeld(false);return [e,[P.pos.x,P.pos.y,P.pos.z]]}", [x, z, yw])
        e, b = r; ok(f'{nm}쪽 끝까지 헤엄쳐도 안 떨어지고 섬으로 돌아옴', e[1] > 1 and 0 < e[0] < 112 and 0 < e[2] < 112 and b[1] > 2 and ((b[0]-56)**2+(b[2]-54)**2)**.5 < 46, r)
    # 등대: 전망대에서 ⬇ 로 내려와 문으로 나가기
    r = g.js("async()=>{" + KEY + "P.pos.set(85.5,21.05,34.5);P.vel.set(0,0,0);await W(600);const b=document.getElementById('kD'),vis=getComputedStyle(b).display!=='none';const t=performance.now();while(performance.now()-t<20000&&P.pos.y>14.3){K('ShiftLeft',1);b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await W(50)}b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));const y=P.pos.y;if(w.get(84,14,35)===w.B.door)w.toggleDoor({x:84,y:14,z:35,id:w.B.door});await W(300);w.setYaw(Math.PI);K('KeyW',1);await W(4000);K('KeyW',0);return [vis,y,P.pos.y,P.pos.z]}")
    ok('전망대에서 ⬇ 버튼이 보이고 내려옴', r[0] and r[1] < 14.5, r); ok('등대 문으로 걸어 나감', r[2] < 15 and r[3] > 35.5, r)
    # 거북이 Tutu: 모래에서 보이고 눌림
    r = g.js("async()=>{" + KEY + "P.pos.set(66.5,9.1,93.4);P.vel.set(0,0,0);w.setYaw(Math.PI);w.dogPos().set(60,10,88);await W(1500);G.closeModal();w.dogPos().set(60,10,88);const c=w.cam();for(const y of [9.2,9.0,8.8])for(const z of [96.5,95.8]){const V=c.position.clone().set(66.5,y,z).project(c);w.setSel(null,'mine');w.action((V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight,false);await W(100);const t=document.getElementById('box').innerText;if(t.includes('Tutu'))return t}return ''}")
    ok('모래사장에서 Tutu가 눌림', 'Tutu' in r, r); g.shot('tutu')
    ok('오류 없음', not g.errs, g.errs[:3]); g.close()

def checks_remote(br):
    print('■ 엄마 리모컨: 겨울왕국 스위치는 완성 전까지 잠김')
    c = br.new_context(); p = c.new_page(); errs = []; sent = []; p.on('pageerror', lambda e: errs.append(str(e)))
    g = Game(br, False, state('B-9')); rules = g.js('G.R()'); g.close()
    st = {'t': int(datetime.datetime.now().timestamp() * 1000), 'date': datetime.date.today().isoformat(), 'play': 0, 'limit': 0, 'rules': rules, 'set': {'cur': 0, 'pass': 80}, 'curs': ['B-1']}
    def rt(r):
        u = r.request.url
        if f'127.0.0.1:{PORT}' in u: return r.continue_()
        if 'firebase' in u:
            if r.request.method != 'GET': sent.append(r.request.post_data)
            return r.fulfill(status=200, content_type='application/json', body=json.dumps(st) if 'status' in u else 'null')
        r.abort()
    p.route('**/*', rt); p.goto(URL.replace('world3d/', 'remote/') + '#' + 'a' * 24); p.wait_for_timeout(1500)
    for _ in range(6):
        if p.query_selector('[data-k="winterOn"]'): break
        p.get_by_text('다음 ▶').first.click(); p.wait_for_timeout(400)
    e = p.query_selector('[data-k="winterOn"]'); ok('스위치가 보이고 잠겨 있음', bool(e) and e.is_disabled(), p.inner_text('body')[:200])
    ok('놀이 동네 스위치는 그대로 켤 수 있음', p.query_selector('[data-k="playTown"]') is not None and p.query_selector('[data-k="playTown"]').is_enabled())
    ok('리모컨 오류 없음', not errs, errs[:3]); c.close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        br = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        c = br.new_context(); p = c.new_page(); p.route('**/*', lambda r: r.continue_() if f'127.0.0.1:{PORT}' in r.request.url else r.abort())
        p.goto(URL + '?test=1', wait_until='domcontentloaded'); PAGE_CI.update(p.evaluate('ENG.CI')); c.close()
        only = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None
        for k, f in list(globals().items()):
            if k.startswith('checks_') and (not only or k[7:] in only): f(br)
        br.close()
    print(f'\n{n - len(fails)}/{n} 통과' + (f' · 실패: {fails}' if fails else ' 🎉')); sys.exit(1 if fails else 0)
