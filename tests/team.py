"""Local team regression. Set TEST_WORKER=ws://127.0.0.1:8787 for multi-browser checks."""
from playwright.sync_api import sync_playwright
import os, pathlib, json
base='http://127.0.0.1:4129/'
endpoint=os.getenv('TEST_WORKER','')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
    errors=[]
    def device(w=1100,h=760,hash=''):
        t=b.new_page(viewport={'width':w,'height':h},has_touch=True)
        if endpoint.startswith("ws://127.0.0.1") and int(b.version.split(".")[0])>=142:t.context.grant_permissions(["local-network-access"],origin=base)
        t.set_default_timeout(5500)
        t.on('pageerror',lambda e:errors.append(str(e)))
        t.route('https://**',lambda r:r.abort())
        def page(r):
            path=r.request.url.split(base)[1].split('?')[0].split('#')[0] or 'index.html'
            if path=='config.js' and endpoint:
                r.fulfill(content_type='text/javascript',body=pathlib.Path(path).read_text()+'window.TEAM_ENDPOINT='+json.dumps(endpoint))
            else:r.fulfill(path=path)
        t.route(base+'**',page)
        t.goto(base+hash)
        return t
    def click(t,key):
        t.locator('[data-do="'+key+'"]:visible').last.tap()
    def check(t,condition):
        t.wait_for_function(condition)
    t=device()
    t.screenshot(path='/tmp/home.png')
    click(t,'groupHelp');click(t,'tmGroup');click(t,'invite')
    link=t.input_value('#code')
    assert len(link.split('#room=')[1])==32
    q=device(390,844,link.split('/')[-1]);click(q,'join')
    assert q.evaluate('Scores.room()')==t.evaluate('Scores.room()')
    q.close()
    click(t,'close');click(t,'team');click(t,'tmLocal')
    t.select_option('#tCount','4');t.select_option('#tKind','sandbox')
    t.screenshot(path='/tmp/setup.png')
    click(t,'tmMake')
    for i in range(4):
        t.evaluate('place(0,...sites[0]['+str(i)+'])')
        click(t,'tmPlayer')
    click(t,'speed');click(t,'speed');click(t,'auto')
    assert t.evaluate("speed===3&&$('auto').classList.contains('on')")
    click(t,'auto')
    assert t.evaluate('s.towers.map(x=>x.owner)')==[0,1,2,3]
    t.screenshot(path='/tmp/match.png')
    t.evaluate('selected=s.towers[1];shop()')
    assert not t.locator('[data-do="sell"]').count()
    click(t,'back');click(t,'menu');click(t,'tmJump');click(t,'go')
    check(t,'s.enemies.length>0&&s.wave===40')
    click(t,'waveinfo');assert t.locator('#cast').count();click(t,'close')
    click(t,'home');click(t,'tmLeave')
    assert t.evaluate("s.wave===0&&s.towers.length===0&&mode!=='team'")
    click(t,'team');click(t,'tmLocal')
    t.select_option('#tRealm','8')
    for kind,title in [('boss','Boss Rush'),('skirmish','Quick Battle')]:
        t.select_option('#tKind',kind);click(t,'tmTrailer')
        assert t.get_attribute('#bg-cinema','aria-label')==title
        t.locator('.cine-skip').tap()
        check(t,'!globalThis.inCinema')
        assert t.input_value('#tRealm')=='8'
    click(t,'tmMake')
    check(t,'mode==="team"&&s.skirmish&&s.map===8&&s.lives===15&&s.coins===250')
    assert t.inner_text('#goal').strip()=='/ 10'
    click(t,'home');click(t,'tmLeave')
    assert t.evaluate("mode!=='team'&&!s.skirmish&&s.wave===0")
    t.close()
    print('Group invitation, four players, tower ownership, sandbox and solo isolation passed.',flush=True)
    if endpoint:
        t=device();click(t,'team');click(t,'tmCreate')
        assert t.input_value('#tKind')=='skirmish'
        t.fill('#teamNick','Blue');click(t,'tmMake');t.wait_for_selector('.tmCode')
        code=t.inner_text('.tmCode strong')
        assert len(code)==6 and code.isalnum()
        t.screenshot(path='/tmp/lobby.png')
        guests=[]
        for i in range(3):
            q=device(855,640,'#match='+code if i else '')
            if not i:
                click(q,'team');click(q,'tmJoin')
                assert q.locator('.codePad b').count()==6
                q.fill('#matchCode','abcd efgh')
                assert q.locator('.codePad b').count()==8 and q.input_value('#matchCode')=='ABCDEFGH'
                q.fill('#matchCode',code[:5])
                assert q.locator('[data-do="tmEnter"]').is_disabled()
                q.fill('#matchCode',code.lower())
                assert q.input_value('#matchCode')==code
            q.fill('#teamNick','Fox'+str(i));click(q,'tmEnter');click(q,'tmReady');guests.append(q)
        check(t,'document.querySelectorAll(".teamRow").length===4')
        click(t,'tmStart')
        for i,d in enumerate([t]+guests):
            check(d,'mode==="team"');d.evaluate('place(0,...sites[0]['+str(i)+'])')
        check(t,'s.towers.length===4&&s.skirmish&&s.lives===15')
        click(t,'menu');click(t,'tmGift1')
        q=guests[0];check(q,'s.coins===225')
        q.evaluate('selected=s.towers.find(t=>t.owner===1);shop()')
        click(q,'weapons');click(q,'gearc')
        check(t,'s.towers.some(t=>t.c===1)')
        assert q.locator('#speed').is_disabled() and q.locator('#auto').is_disabled()
        click(t,'speed');click(t,'speed');check(q,'speed===3')
        click(t,'auto');check(q,"$('auto').classList.contains('on')")
        click(t,'go');check(q,'s.enemies.length>0')
        t.wait_for_function("s.wave===2&&s.phase==='wave'",timeout=25000)
        check(q,"s.wave===2&&s.phase==='wave'")
        click(t,'auto');check(q,"!$('auto').classList.contains('on')")
        t.screenshot(path='/tmp/clock18.png')
        click(t,'go');check(q,'paused')
        q.reload();click(q,'team');click(q,'tmResume');check(q,'s.towers.length===4')
        assert q.evaluate('s.wave===2&&paused')
        for d in guests+[t]:d.close()
        print('Four-browser Quick Battle, match code, deep link, gifts, upgrades, waves and rejoin passed.')
    assert not errors,errors
