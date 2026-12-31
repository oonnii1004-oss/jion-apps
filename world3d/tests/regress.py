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
    s = {'cur': PAGE_CI.get(cur, 0), 'rules': {'checkinOn': 0, 'gameWk': 0, 'gameWe': 0, 'gameVac': 0, 'gameVacWe': 0, 'testOn': 0},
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
    # 트인 평지를 찾아 눈사람 앞 3칸 / 벽 뒤 / 9칸에서 눌러 보기 (기록엔 저장 안 함)
    spot = g.js('''()=>{const w=__w;for(let z=30;z<100;z++)for(let x=25;x<90;x++){const y=w.height(x,z);let f=1;for(let d=-1;f&&d<11;d++)for(let e=-1;e<2;e++){for(let u=0;u<5;u++)if(w.get(x+e,y+u,z+d)){f=0;break}if(!w.get(x+e,y-1,z+d)){f=0;break}}if(f)return[x,y,z]}return null}''')
    ok('트인 땅 찾음', bool(spot))
    hit = '''([x,y,z,d])=>new Promise(r=>{const w=__w;w.P_.pos.set(x+.5,y+.02,z+d+.5);w.setYaw(0);setTimeout(()=>{const c=w.cam(),V=c.position.clone().set(x+.5,y+1.1,z+.5).project(c);w.aimAt((V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight);r(w.hitSnowman())},900)})'''
    if spot:
        x, y, z = spot; keep = g.js('JSON.stringify(__w.S.smen)')
        g.js('([x,y,z])=>{__w.S.smen.magic=[{x,y,z,r:0}];__w.drawSnowmen()}', spot)
        ok('가까운 눈사람은 눌림', g.js(hit, [x, y, z, 3]) == 0); ok('먼 눈사람은 가로채지 않음', g.js(hit, [x, y, z, 9]) is None)
        g.js('([x,y,z])=>{for(let u=0;u<4;u++)for(let e=-1;e<2;e++)__w.setBlock(x+e,y+u,z+1,__w.B.cobble)}', spot); ok('벽 뒤 눈사람은 가로채지 않음', g.js(hit, [x, y, z, 4]) is None)
        g.js('([x,y,z,k])=>{for(let u=0;u<4;u++)for(let e=-1;e<2;e++)__w.setBlock(x+e,y+u,z+1,0);__w.S.smen=JSON.parse(k);__w.drawSnowmen();G.save()}', [x, y, z, keep])
    g.reload(); ok('다시 켜도 마법 마을에 있음', g.js('__w.smL().length') == 1 and g.js('__w.smDrawn()') == 1)
    g.js("()=>{__w.S.region=null;G.save()}"); g.reload()
    ok('초원엔 초원 눈사람만', g.js('__w.smDrawn()') == 1 and g.js('__w.smL()') == old); ok('오류 없음', not g.errs, g.errs[:3]); g.close()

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
