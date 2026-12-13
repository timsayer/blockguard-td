"""Touch navigation, migration and isolation. Full combat is in shorts.cjs."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
    t=browser.new_page(viewport={'width':390,'height':844},has_touch=True)
    t.set_default_timeout(5000)
    errors=[]
    t.on('pageerror',lambda err:(print(err),errors.append(str(err))))
    t.route('https://**',lambda r:r.abort())
    t.goto(Path('index.html').resolve().as_uri())
    ev=t.evaluate
    def click(key):t.locator('[data-do="'+key+'"]:visible').last.tap()
    def skip():t.wait_for_function('globalThis.inCinema');t.keyboard.press('Escape')
    click('challenges');click('skirmish');click('launchShort')
    t.fill('#nick','Bird');t.locator('[value=local]').tap();skip()
    assert ev("mode==='skirmish'&&s.skirmish&&s.coins===300")
    click('menu');click('challenges');click('home')
    ev("""()=>{
      const p=empty(), key=slot(0,0,0), r=TD.create(paths[0]);
      TD.place(r,0,...sites[0][0]);r.wave=9;r.score=900;
      p.runs[key]=r;p.xp[0]=150;p.waves=9;p.intro=true;p.mode='story';
      p.bests[key]={name:'Bird',map:0,difficulty:0,wave:9,kills:42,score:900};
      player=db.players['@Bird']=p;mode='free';s=r;persist();
    }""")
    t.reload()
    assert ev("""player.independentMaps&&player.xp[0]===150&&s.wave===9&&s.towers.length===1&&
        storyWave(0)===9&&s!==player.runs[storySlot(0)]&&s.towers[0]!==player.runs[storySlot(0)].towers[0]""")
    click('challenges');click('free');click('load')
    assert ev("mode==='free'&&s.wave===9")
    ev("go();s.queue=[];s.enemies=[]")
    t.wait_for_function("progress().stars===1")
    assert ev("""campaignWaves()===9&&player.runs[storySlot(0)].wave===9&&
      leagueTable(Object.values(player.bests),[publicProfile()],'campaign')[0].score===9""")
    click('menu');click('home');t.reload()
    assert ev("s.wave===10&&storyWave(0)===9")
    click('story');click('journey0');t.locator('#wmPlay').tap()
    assert ev("mode==='story'&&s.wave===9")
    ev('go();s.queue=[];s.enemies=[]');skip()
    ev('go();s.queue=[];s.enemies=[]');t.wait_for_function('storyWave(0)===11')
    assert ev("player.runs['0:0'].wave===10&&progress().stars===1")
    click('menu');click('home')
    baseline=ev("JSON.stringify([player.runs,player.xp,player.waves,player.kills,player.bests,player.clears])")
    for kind,count,step,d in [('skirmish',10,1,2),('bossRush',8,5,2),('bossRush',8,5,3),('pickPlay',40,1,2)]:
        click('challenges');click(kind);t.select_option('#quickMap','8')
        click('shortDiff'+str(d));click('launchShort')
        if kind=='bossRush' and d==2:skip()
        if d==3:assert ev("s.elite&&document.getElementById('rivalMeter').textContent.includes('ELITE')")
        assert ev("map===8&&level===2&&s.mastery[0]===rank(player.xp[0])&&mode==='"+kind+"'")
        ev("place(0,...sites[8][0])")
        for i in range(count):
            assert ev('s.wave')==(i+1)*step-1
            ev("go();s.queue=[];s.enemies=[]")
            t.wait_for_function("s.phase!=='wave'")
        assert ev("s.phase==='won'&&player.arena[mode+'-8-"+str(d)+"'].won")
        click('redoShort');assert ev('s.wave')==step-1
        click('menu');click('challenges');click('records')
        assert 'Fortress' in t.locator('.shortRecords').inner_text()
        click('home');t.reload()
        assert baseline==ev("JSON.stringify([player.runs,player.xp,player.waves,player.kills,player.bests,player.clears])")
    click('settings');click('theatre');click('watchBook0');skip()
    click('home');click('trainingHub');click('fieldGuide')
    assert ev('Object.keys(player.arena).length===4')
    assert not errors,errors
    print('Older save migrated once, library and story independent, short modes, records, theatre and guide passed')
