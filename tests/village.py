"""Test a fresh local captain. Serve game assets and block external services."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root='https://example.test/kingdom/'
with sync_playwright() as driver:
    browser=driver.chromium.launch(executable_path=os.getenv("CHROME"),args=['--no-sandbox'])
    t=browser.new_page(has_touch=True,viewport={'width':390,'height':844})
    errors=[]
    t.set_default_timeout(9000)
    t.on('pageerror',lambda e: (print(e),errors.append(str(e))))
    t.route('**/*',lambda r:r.abort())
    def serve(r):
        path=Path(r.request.url.split(root)[1].split('?')[0] or 'index.html')
        # Chrome only exposes seekable video ranges on HTTP with byte ranges.
        if path.suffix in ['.mp4','.mp3'] and 'range' in r.request.headers:
            data=path.read_bytes()
            begin,end=r.request.headers['range'].split('=')[-1].split('-')
            a,b=int(begin or '0'),int(end or len(data)-1)
            r.fulfill(status=206,content_type='video/mp4' if path.suffix=='.mp4' else 'audio/mpeg',headers={'accept-ranges':'bytes',
                'content-range':f'bytes {a}-{b}/{len(data)}'},body=data[a:b+1])
        else:
            r.fulfill(path=path)
    t.route(root+'**',serve)
    t.add_init_script("""window.heard=[];
      const startVoice=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(at,off,duration){
        if(duration&&this.buffer)heard.push([off,duration,this.buffer.duration]);
        return startVoice.apply(this,arguments)
      };
      Object.defineProperty(window,'speechSynthesis',{value:undefined});
    """)
    t.add_init_script('''const Track=window.Audio;
    window.music=[];
    window.Audio=function(src){let a=new Track(src);if(src&&src.includes('.mp3'))music.push(a);return a;}''')
    t.goto(root)
    ev=t.evaluate
    def click(a):t.locator('[data-do="'+a+'"]:visible').last.tap()
    def snap(tag):
        assert not errors,errors
        assert ev('!dlg.open||dlg.scrollWidth<dlg.clientWidth+3'), tag
        if os.getenv('SHOTS'):t.screenshot(path='/tmp/king'+tag+'.jpg')
    click('player');t.fill('#nick','Tern');t.locator('[value=local]').tap()
    click('kingdom')
    snap('home')
    t.locator('[data-walk="arena"]').tap()
    t.wait_for_selector('[data-drill="0"]')
    snap('training')
    before=ev('JSON.stringify([player.runs,player.xp,player.waves])')
    for i in [0,1,2,0]:
        t.locator('[data-drill="'+str(i)+'"]').tap()
        snap('markers')
        assert ev("""i=>{
          const [u,v]=[[1,0],[3,2],[5,4]][i];
          place(u,296,194);place(v,302,300);
          if(i===1)TD.upgrade(s,s.towers[0],'d');
          for(const k of ['a','b','a'])TD.upgrade(s,s.towers[1],k);
          while(s.phase==='build'){
            go();while(s.phase==='wave')TD.step(s,.25);
            Shorts.afterWave(s)
          }
          finalPanel();return s.phase==='won'&&s.practised
        }""",i)
        click('arenaLab')
    assert ev('Lab.gold()===150&&player.drills===7')
    assert before==ev('JSON.stringify([player.runs,player.xp,player.waves])')
    click('lab')
    snap('desk')
    t.locator('[data-study="0"]').tap()
    assert ev('Lab.gold()===100&&!!player.studies[0]&&!dlg.querySelector("[data-study]")')
    t.reload()
    assert ev('player.drills===7&&player.studies[0]>Date.now()&&Lab.gold()===100')
    ev('window.realNow=Date.now;Date.now=()=>realNow()+61000')
    click('kingdom');t.locator('[data-kc="lab"]').tap()
    assert ev('document.querySelectorAll(".alDone").length===1')
    assert ev("""()=>{
      const original=s.coins;Lab.fit(s);const t=TD.place(s,0,296,194);
      return TD.stats(t).rate===2.52&&s.coins===original-60&&t.studies===1
    }""")
    assert ev("""()=>{
      const a=TD.create(paths[0]);Lab.fit(a);const t=TD.place(a,0,296,194);
      return t.cost===75&&TD.stats(t).rate===2.52
    }""")
    ev("""()=>{player.xp.fill(54000);player.waves=990;player.clears={};
      for(let m=0;m<9;m++)player.clears[storySlot(m)]=40;
      home()}""")
    t.set_viewport_size(dict(width=844,height=390));click('kingdom')
    t.wait_for_timeout(200);snap('town')
    t.locator('[data-walk="lab"]').tap()
    t.wait_for_selector('#alBook');snap('tower')
    for i in range(1,10):
        t.locator('[data-study="'+str(i)+'"]').tap()
        ev('()=>{let clock=Date.now()+5*3600*1000;Date.now=()=>clock;Lab.open()}')
    assert ev('document.querySelectorAll(".alDone").length===10')
    assert ev("""()=>{
      const a=TD.create(paths[0]);Lab.fit(a);
      for(let i=0;i<6;i++)TD.stats({type:i,studies:a.studies,a:0,b:0});
      mode='weekly';const b=TD.create(paths[1]);Lab.fit(b);
      mode='story';return a.studies===1023&&!b.studies
    }""")
    ev('home()');click('intro')
    t.wait_for_function('document.querySelector("#firstFilm video")?.currentTime>.2')
    assert ev('!document.querySelector("video").muted')
    snap('film')
    t.locator('.ffMic').tap();assert ev('db.voices===false')
    t.locator('.ffMic').tap()
    ev('document.querySelector("video").currentTime=document.querySelector("video").duration-.11')
    t.wait_for_selector('.cine-answers button')
    t.wait_for_function('heard.length>0')
    t.locator('.cine-answers button').first.tap()
    t.wait_for_function('heard.length>1')
    assert ev('player.signal===1')
    t.locator('.cine-skip').tap()
    ev('Cinema.play("arrival",0)')
    t.wait_for_function('heard.length>2')
    t.locator('.cine-skip').tap()
    assert ev('heard.every(([s,d,n])=>s+d<=n&&d>.15)')
    # Verify the two alternate tracks against the full mix after a seek.
    ev('db.sound=false;db.voices=true;home()')
    click("intro")
    t.wait_for_function('document.querySelector("#firstFilm video")?.currentTime>.1')
    ev('window.v=document.querySelector("#firstFilm video"); v.pause()')
    assert ev('v.muted&&music.at(-1).src.endsWith("audio/river.mp3?v=26")')
    for sec,words in [(111.42,"crystal"),(113.82,"mighty"),(136,"You came"),(140.7,"need you"),(143.56,"Brambleback")]:
        ev('sec=>v.currentTime=sec',sec)
        t.wait_for_function('!v.seeking&&v.readyState>=2')
        t.wait_for_function('words=>document.querySelector(".ffSubs span").textContent.includes(words)',arg=words)
        snap('mp'+str(sec))
    t.locator('.ffPlay').tap()
    t.wait_for_function('!music.at(-1).paused&&music.at(-1).currentTime>143.58')
    t.wait_for_function('Math.abs(music.at(-1).currentTime-v.currentTime)<.32')
    t.locator('.ffMic').tap()
    assert ev('v.muted&&music.at(-1).paused')
    t.locator('.ffSkip').tap()
    ev('db.sound=true;db.voices=false;home()')
    click("intro")
    t.wait_for_function('document.querySelector("#firstFilm video")?.currentTime>.1')
    t.wait_for_function('music.at(-1).currentTime>.09')
    assert ev('music.at(-1).src.endsWith("audio/bells.mp3?v=26")')
    t.locator('.ffMic').tap()
    t.wait_for_function('!document.querySelector("#firstFilm video").muted')
    t.locator('.ffSkip').tap()
    assert not errors,errors
    print('Village, all three drills, reward isolation, research clock, progression, mobile and voiced dialogue passed.')
    browser.close()
