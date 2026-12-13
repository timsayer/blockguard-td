from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').getenv('CHROME'),args=['--no-sandbox'])
 t=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 t.route('https://**',lambda r:r.abort())
 t.set_default_timeout(6500)
 errors=[]
 t.on('pageerror',lambda e:(print('error',e),errors.append(str(e))))
 t.goto('file://'+os.path.abspath('index.html'))
 t.evaluate("startTraining()")
 def at(x):t.locator('[data-lesson="'+x+'"]').wait_for(state='attached')
 def click(x):t.locator(f'[data-do="{x}"]:visible').last.tap()
 at('hero');click('hero0');at('place');t.locator('.lesson-marker').tap();at('start');click('go')
 t.evaluate('speed=5');at('burst');click('nova');at('watching')
 t.evaluate('speed=10');at('select');t.locator('.lesson-marker').tap();at('power');click('upa')
 at('weapon');click('weapons');at('equip');click('geard');at('skill');click('upb')
 at('launch');click('go');at('last');t.evaluate('speed=10')
 at('finish');assert t.evaluate('s.wave===2&&s.lives===25')
 t.locator('.lesson-top button').tap()
 assert not errors
 assert t.evaluate('mode!=="training"&&document.querySelectorAll(".lesson-coach").length===0')
 t.fill('#nick','Tester');t.locator('[value=local]').tap()
 t.wait_for_function('globalThis.inCinema')
 t.keyboard.press('Escape');t.locator('#wmPlay').tap()
 t.wait_for_function('globalThis.inCinema')
 t.keyboard.press('Escape')
 assert t.evaluate('mode==="story"&&map===0&&s.wave===0&&db.trained&&player.intro')
 assert not errors,errors
 print('Training, nickname, intro and first map complete')
