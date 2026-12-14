"""Offline touch checks for saved cosmetics, rewards, choices and the scene catalogue."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
    t=browser.new_page(viewport=dict(width=1024,height=768),has_touch=True)
    errors=[]
    t.on('pageerror',lambda e:(print('page error',e),errors.append(str(e))))
    t.set_default_timeout(7000)
    t.route('https://**',lambda r:r.abort())
    t.clock.set_fixed_time('2026-12-18T13:05:00Z')
    t.goto(Path('index.html').resolve().as_uri())
    ev=t.evaluate
    def tap(css):t.locator(css).last.tap()
    def click(k):tap('[data-do="'+k+'"]:visible')
    def check(tag):
        assert not errors,errors
        assert ev('Array.from(document.querySelectorAll("dialog[open]")).every(d=>d.scrollWidth<=d.clientWidth+2)'),tag
        if os.getenv('SHOTS'):t.screenshot(path='/tmp/cx'+tag+'.jpg')
    click('player');t.fill('#nick','Fern7');tap('[value=local]')
    click('settings');click('pickAvatar');check('closet')
    assert t.locator('[data-pick]:enabled').count()==9
    tap('[data-pick="7"]');tap('#wearLook');click('home');t.reload()
    assert ev('player.face===7&&Captain.look()[0]===7')
    click('kingdom');check('kingdom')
    tap('[data-kc=archive]');check('ember')
    assert t.locator('[data-film]').count()==1 and t.locator('#fullFilm').is_disabled()
    tap('[data-film="0"]');check('film');tap('.cine-skip')
    ev("""()=>{player.xp=[154000,19100,5000,0,0,0];player.winter=31;player.clears={'adventure-0':100};
        for(let i=0;i<9;i++)for(let j=0;j<3;j++)player.clears[storySlot(i,j)]??=40;save()}""")
    tap('[data-book="7"]');check('archive');tap('#fullFilm');tap('.cine-skip')
    # The spirit, not a second King, makes the bargain in the archive.
    assert ev("""()=>{
        const shots=Chronicle.film(7,2);
        return shots[1][1]==='The Whisper' && shots[1][5].action==='whisper'
          && shots.every(s=>VoiceIndex[s[1]+'|'+s[2]]?.[0]==='book7')
    }""")
    tap('[data-film="2"]');tap('.cine-next');tap('.cine-next')
    t.wait_for_timeout(200);check('archiveMirror');tap('.cine-skip')
    ev('Captain.studio()')
    tap('[data-pick="0"]');tap('[data-page="1"]');tap('[data-pick="11"]')
    tap('[data-page="2"]');tap('[data-pick="4"]');tap('#wearLook');check('hat')
    assert ev('player.face===0&&player.frame===11&&player.hat===4')
    click('kingdom');tap('[data-kc=forge]');check('forge')
    tap('[data-equip="2"]')
    assert ev('Captain.armed(0)===2&&Captain.prestige(player.xp[0])===5')
    ev("collection({...publicProfile(),name:'Guest'})");check('compare')
    ev('home()');click('intro');check('intro')
    t.wait_for_function('document.querySelector("#firstFilm video")?.readyState>=2')
    ev('window.movie=document.querySelector("#firstFilm video");movie.pause();movie.currentTime=36')
    t.wait_for_function('!movie.seeking')
    check('bridge')
    assert ev('document.querySelector(".ffSeek").max==="152"')
    assert ev('movie.duration===152')
    ev('movie.currentTime=76.1')
    t.wait_for_function('!movie.seeking')
    t.wait_for_function('document.querySelector(".ffSubs span").textContent.includes("sister")')
    assert ev('document.querySelector(".ffSubs b").textContent==="Orin"')
    check('anger')
    ev('movie.currentTime=88.8')
    t.wait_for_function('!movie.seeking')
    check('crown')
    for sec,tag,words in [(12,'shield','moonlight'),(17.8,'rebound','shadow beast'),
                          (21.7,'oldBay','Orin'),(39,'order','ropes'),(40.8,'snap',''),
                          (42.6,'NellWait','Orin, wait'),(46.2,'realisation','Nell!'),
                          (55,'spirit','mirror'),(60.4,'touch','Touch'),(83.7,'pact',''),
                          (93,'prison','across'),(98,'centuries','hundred years'),(103,'fort','shield is down'),
                          (109.95,'shards','stolen crystal'),(114,'guardians','guardians'),
                          (116.7,'eight',''),(133.9,'firstBell',''),(134.75,'homeBell',''),
                          (136.4,'welcome','You came'),(141.4,'salute','All of us'),
                          (147,'finalFort','defeat the Shadow King in his fortress')]:
        ev('sec=>movie.currentTime=sec',sec)
        t.wait_for_function('!movie.seeking&&movie.readyState>=2')
        if words:
            t.wait_for_function('words=>document.querySelector(".ffSubs span").textContent.includes(words)',arg=words)
        if tag=='touch':
            assert ev('document.querySelector(".ffSubs b").textContent==="The Whisper"')
        title=ev('document.querySelector(".ffTitle").textContent')
        assert title=={'firstBell':'One bell…','homeBell':'Two. Home.'}.get(tag,''),tag
        check(tag)
    ev('movie.currentTime=130.7')
    t.wait_for_function('!movie.seeking')
    check('crossing')
    # Ember speaks over both the ferry close-up and the crew on the dock.
    # Make sure the longest caption leaves their faces clear on small phones.
    assert ev('movie.videoWidth*9===movie.videoHeight*20')
    for sec,tag in [(7,'ferry'),(126,'staff'),(144.4,'crew')]:
        ev('sec=>movie.currentTime=sec',sec)
        t.wait_for_function('!movie.seeking&&movie.readyState>=2')
        check(tag)
        if tag!='staff':
            t.wait_for_function('document.querySelector(".ffSubs b").textContent==="Ember"')
    assert ev('document.querySelector(".ffSubs span").textContent.includes("Brambleback")')
    for w,h in [(390,844),(740,360)]:
        t.set_viewport_size(dict(width=w,height=h))
        check('crew'+str(w))
        assert ev("""()=>{
          const v=movie.getBoundingClientRect(), s=document.querySelector('.ffSubs').getBoundingClientRect();
          return s.height>0 && s.top>v.top+.56*v.height && s.bottom<=v.bottom+1
        }""")
    t.set_viewport_size(dict(width=1024,height=768))
    ev('movie.currentTime=movie.duration-.12;movie.play()')
    t.wait_for_selector('.cine-answers button')
    check('choice')
    tap('.cine-answers button:last-child')
    assert 'draw them' in t.inner_text('.cine-bubble')
    tap('.cine-back');tap('.cine-answers button:first-child')
    assert 'hold the ice' in t.inner_text('.cine-bubble')
    tap('.cine-skip')
    print('Profile, chapters, locks and both choices passed',flush=True)
    assert ev("""()=>{
      const next=()=>document.querySelector('.cine-next').click();
      const old=player.xp.slice();player.xp.fill(154000);
      for(let i=0;i<8;i++){
        const shots=Chronicle.film(i,-1);
        if(shots.length!==(i===7?32:16)) return false;
        Cinema.play('archive',i,undefined,0,'Captain',shots);
        for(let j=0;j<shots.length;j++)next();
        Cinema.play('crystal',i);
        next();document.querySelector('.cine-answers button:last-child').click();
        next();next();next();
      }
      player.xp=old;return !globalThis.inCinema
    }""")
    for w,h in [(390,844),(740,360)]:
        t.set_viewport_size(dict(width=w,height=h))
        for name,op in [('profile','Captain.studio()'),('book','Chronicle.open(7)'),('forge','Captain.forge(0)'),('winter','Winter.showTrail()'),('hero','collection()'),('challenges','Hub.challenges()')]:
            ev(op);check(name+str(w))
        ev("Cinema.play('crystal',0)");tap('.cine-next');check('gem'+str(w));tap('.cine-skip')
    t.set_viewport_size(dict(width=1024,height=768))
    ev('player.winter=0;home()')
    click('challenges');click('winter')
    assert t.locator('[data-winter]:enabled').count()==1
    before=ev('JSON.stringify([player.runs,player.xp,player.waves,player.arena,player.clears])')
    for i in range(5):
        tap('[data-winter="'+str(i)+'"]')
        assert ev('s.skirmish&&s.winter==='+str(i))
        ev('place(0,...sites[map][0]);s.wave=9;go();s.queue=[];s.enemies=[]')
        t.wait_for_function("s.phase==='won'")
        assert ev('Winter.won('+str(i)+')')
        assert ev('Captain.armed(0)===2')
        assert ev('Winter.won(3)')==(i>=3)
        click('winter')
    ev('home()');t.reload()
    assert ev('player.winter===31&&Captain.armed(0)===2&&player.hat===4')
    assert before==ev('JSON.stringify([player.runs,player.xp,player.waves,player.arena,player.clears])')
    assert ev("['2026-11-30','2026-12-01','2027-01-06','2027-01-07'].map(v=>Winter.day(new Date(v))).join()==='0,1,37,0'")
    # Supply a local voice in headless Chromium and check the words and stop controls.
    t.add_init_script("""window.spoken=[];window.stops=0;
      Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
        getVoices:()=>[{localService:true,lang:'en-GB'}],
        speak:u=>spoken.push(u.text),cancel:()=>stops++
      }});
      window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
    """)
    t.reload()
    ev('Cinema.play("crystal",0)');tap('.cine-next')
    assert ev("spoken.length===2&&spoken[1].includes('Captain,')&&!spoken.join().includes('Fern7')")
    tap('.cine-voice');assert ev("db.voices===false&&stops===2")
    tap('.cine-voice');tap('.cine-skip');assert ev("spoken.length===3&&stops===3")
    assert not errors,errors
    print('Films, crystal victories, phone, landscape, Christmas unlocks and save isolation passed')
