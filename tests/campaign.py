"""Solo story progression, retry, cloud restore and leaderboard. Run locally with Playwright."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,subprocess,json
base='http://127.0.0.1:4182/'
with sync_playwright() as p,subprocess.Popen(['node','tests/fixture.cjs'],text=True,stdin=subprocess.PIPE,stdout=subprocess.PIPE) as fixture:
 browser=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 errors=[]
 def cloud(r):
    fixture.stdin.write(r.request.post_data+'\n');fixture.stdin.flush()
    r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'},body=fixture.stdout.readline())
 def device(w,h):
    page=browser.new_page(viewport={'width':w,'height':h},has_touch=True)
    page.set_default_timeout(8000)
    page.on('pageerror',lambda e:(print(e),errors.append(str(e))))
    page.route('https://**',lambda r:r.abort())
    page.add_init_script("const rawFetch=window.fetch;window.fetch=(u,o)=>rawFetch(u.startsWith('https://script.google.com/')?'/fixture':u,o)")
    def serve(r):
        path=r.request.url.split(base)[1].split('?')[0] or 'index.html'
        if path=='config.js':
            r.fulfill(content_type='text/javascript',body=Path(path).read_text()+'window.TEAM_ENDPOINT="ws://127.0.0.1:8787"')
        else:r.fulfill(path=path)
    page.route(base+'**',serve)
    page.route(base+'fixture',cloud)
    page.goto(base)
    return page
 t=device(1180,800)
 def ev(q):return t.evaluate(q)
 def click(a): t.locator('[data-do="'+a+'"]:visible').last.tap()
 def shot(n):
    if os.getenv('CAMPAIGN_SHOTS'):t.screenshot(path='/tmp/camp'+str(n)+'.png')
 def skip():
    t.wait_for_function('globalThis.inCinema')
    t.keyboard.press('Escape')
 click('story');t.fill('#nick','Wolf123');t.locator('[value=local]').tap();click('journey0');skip()
 click('journeys')
 assert t.locator('.sagaCard').count()==3 and t.locator('.sagaCard:disabled').count()==2
 assert not t.locator('[data-do="journey3"]').count()
 assert not ev("journeyOpen(3)")
 assert 'Nightmare' not in t.locator('#panel').inner_text()
 assert 'Nightmare' not in ev("TeamShelf.awards({waves:1079,bits:0})")
 ev("collection({...publicProfile(),name:'Friend',campaign:1080,nightmare:360})")
 t.locator('[data-kc="awards"]').tap()
 assert 'Midnight cup' not in t.locator('#panel').inner_text()
 ev("journeysMenu()")
 shot(0)
 ev("""()=>{player.xp[0]=threshold(78);player.training={'0c':260};player.clears={};
 for(let i=0;i<8;i++)player.clears[storySlot(i)]=40;player.clears.fortress=39;save()}""")
 assert not ev('journeyOpen(1)')
 ev('player.clears.fortress=40;save();home()')
 click('story');shot(1)
 assert t.locator('.sagaCard:disabled').count()==1
 click('journey1');skip();shot(2)
 t.locator('#wmPlay').tap();skip()
 assert ev("trial===1&&s.lives===18&&s.mastery[0]===78&&gearInfo(0,'c').rank===5&&s.towers.length===0&&!storyOpen(1,1)")
 ev('place(0,...sites[0][0]);go();speed=120')
 t.wait_for_function("s.wave===1&&s.phase==='build'")
 assert ev("player.xp[0]===threshold(78)+Math.floor(s.xp[0]*1.5)&&journeyWaves(1)===1")
 t.reload();click('continue')
 assert ev("trial===1&&s.wave===1&&s.towers.length===1")
 click('menu');click('again');click('restartBattle');skip()
 assert ev("trial===1&&s.wave===0&&s.lives===18&&player.clears.fortress===40")
 for stage in (1,2):
    ev("""()=>{for(let i=0;i<8;i++)player.clears[storySlot(i,trial)]=40;
       save();storyPlay(8,true,trial)}""")
    skip()
    ev("""()=>{place(0,...sites[8][0]);s.wave=39;go();s.queue=[];s.enemies=[]}""")
    if stage==2:
        t.wait_for_function('globalThis.inCinema')
        t.locator('.cine-pause').tap()
        for step in range(9):
            scene=t.locator('#bg-cinema').inner_text()
            if step<8:assert 'Nightmare' not in scene
            if step==4:assert '100%' in scene and 'Wolf123' in scene
            if step==7:assert 'Wolf123' in scene and 'Shadow King' in scene
            if step==8:assert 'Nightmare unlocked' in scene
            if step<8:t.locator('.cine-next').tap()
        t.locator('.cine-next').tap()
        assert 'Wolf123' in t.inner_text('#panel') and 'Nightmare' in t.inner_text('#panel')
        ev('home()');click('story')
        assert t.locator('.sagaCard').count()==4
        assert 'Midnight cup' in ev("TeamShelf.awards({waves:1080,bits:0})")
    else:skip()
    shot(2+stage)
    assert ev('journeyOpen('+str(stage+1)+')')
    click('journey'+str(stage+1));skip()
    t.locator('#wmPlay').tap();skip()
    assert ev('trial==='+str(stage+1)+'&&s.mastery[0]>=78&&s.towers.length===0&&s.lives==='+str([0,10,1][stage]))
 assert ev('campaignWaves()===1080&&progress().stars===0&&journeyWaves(3)===0')
 ev("place(0,...sites[0][0]);s.wave=7;s.trialChange=57;save()")
 seed=ev("s.trialSeed")
 forecast=ev("TD.modifier(s,8)")
 ev("home()");click('story');shot(5)
 t.set_viewport_size(dict(width=390,height=844));shot(6)
 ev("home()");click('kingdom');shot(7)
 assert 'undefined' not in t.locator('#panel').inner_text()
 ev("""async()=>{const code=Vault.create(),v={code,rev:''};await Vault.upload(db.active,player,v);
 window.testCode=code}""")
 code=ev('window.testCode')
 t=device(844,390)
 click('restore');t.fill('#restoreName','Wolf123');t.fill('#restoreCode',code)
 t.locator('#retrieve').tap();t.locator('#acceptRestore').tap()
 assert ev("s.trialSeed")==seed and ev("TD.modifier(s,8)")==forecast
 assert ev("s.trialChange===57&&s.lives===1&&trial===3&&s.towers.length===1&&s.wave===7&&campaignWaves()===1080")
 if os.getenv('TEST_WORKER'):
    ev("Scores.invite();shareProfile()")
    t.wait_for_function("netMsg==='Up to date'&&liveHeroes[0]?.campaign===1080")
    assert ev("liveHeroes[0].levels[0]>=78")
    ev("home()");click('board')
    assert '100%' in t.locator('#rows').inner_text()
    print('Friends board shows 100% and correct hero level')
 assert not errors,errors
 print('Progression, XP, trophy unlocks, restart, fresh browser and Nightmare restore passed')
