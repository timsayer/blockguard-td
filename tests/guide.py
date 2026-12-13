"""Check the progress guide against real save keys and several touch layouts."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
    t=b.new_page(viewport={'width':1024,'height':768},has_touch=True)
    t.set_default_timeout(5000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.route('https://**',lambda r:r.abort())
    t.goto(Path('index.html').resolve().as_uri())
    def tap(name): t.locator('[data-do="'+name+'"]:visible').last.tap()
    def tab(i): t.locator('[data-section="'+str(i)+'"]').tap()
    def page(i): t.locator('[data-page="'+str(i)+'"]').tap()
    def check():
        assert not errors,errors
        assert t.evaluate("dlg.scrollWidth<=dlg.clientWidth+1")
    def look(tag):
        if os.getenv('SHOTS'): t.screenshot(path='/tmp/g19'+tag+'.png')
    tap('trainingHub');look('hub');tap('guide');check()
    assert 'Nightmare' not in t.inner_text('#guideRoot')
    assert t.locator('tbody tr').count()==9
    t.evaluate("""()=>{
        player.clears={'adventure-0':61,'adventure-1':20,'0:0':35};
        player.bests={'0:0':{wave:25}};
        player.arena={'bossRush-5-3':{rounds:8,won:true}};
        player.xp[0]=19000;
    }""")
    tab(0);assert '60 / 1,080' in t.inner_text('#guideRoot')
    look('story')
    for w,h in [(390,844),(844,390),(320,600),(1024,768)]:
        t.set_viewport_size({'width':w,'height':h})
        tab(0);check()
        if w==390:look('mobile')
        tab(1)
        assert '2 / 288' in t.inner_text('#guideRoot')
        if w==390:look('maps')
        for i in range(4):
            page(i);check()
            assert t.locator('tbody td').count()==24
        tab(2)
        for i in range(4):
            page(i);check()
            if i==2:
                assert '1 / 36' in t.inner_text('#guideRoot')
                if w==390:look('boss')
        tab(3);check()
        if w==390:look('heroes')
        tab(4);check()
        if w==390:look('team')
    t.evaluate('()=>{for(let i=0;i<9;i++)for(let j=0;j<3;j++)player.clears[storySlot(i,j)]=40}')
    t.set_viewport_size({'width':390,'height':844})
    tab(0);check()
    assert 'Nightmare' in t.inner_text('#guideRoot') and '100%' in t.inner_text('.ggTitle')
    look('unlocked')
    tap('home');tap('player');t.fill('#nick','Comet9');t.locator('[value=local]').tap()
    tap('settings');look('settings');tap('pickAvatar')
    t.locator('[data-kc=hero3]').tap();t.locator('[data-kc=avatar]').tap()
    assert t.evaluate('player.avatar===3')
    t.reload();assert t.evaluate('player.avatar===3')
    assert not errors,errors
    print('Guide, unlocks, map records, awards, touch layouts and profile picture passed.')
