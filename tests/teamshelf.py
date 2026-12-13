"""Run with local Wrangler. Emulate the separate encrypted profile service in memory."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os, subprocess, json
base='http://127.0.0.1:4182/'
server='ws://127.0.0.1:8787'
with sync_playwright() as p,subprocess.Popen(['node','tests/fixture.cjs'],text=True,stdin=subprocess.PIPE,stdout=subprocess.PIPE) as fixture:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
    errors=[]
    def cloud(r):
        fixture.stdin.write(r.request.post_data+'\n');fixture.stdin.flush()
        r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'},body=fixture.stdout.readline())
    def device(link='',w=1060,h=760):
        page=browser.new_page(viewport={'width':w,'height':h},has_touch=True)
        page.set_default_timeout(9000)
        page.on('pageerror',lambda e:(print(e),errors.append(str(e))))
        page.route('https://**',lambda r:r.abort())
        page.add_init_script("const rawFetch=window.fetch;window.fetch=(u,o)=>rawFetch(u.startsWith('https://script.google.com/')?'/fixture':u,o)")
        def serve(r):
            path=r.request.url.split(base)[1].split('?')[0].split('#')[0] or 'index.html'
            if path=='config.js':
                r.fulfill(content_type='text/javascript',body=Path(path).read_text()+'window.TEAM_ENDPOINT='+json.dumps(server))
            else:r.fulfill(path=path)
        page.route(base+'**',serve)
        page.route(base+'fixture',cloud)
        page.goto(link or base)
        return page
    def tap(p,*keys):
        for key in keys:p.locator('[data-do="'+key+'"]:visible').last.tap()
    def wait(p,cond):p.wait_for_function(cond)
    def synced(p):wait(p,"vaultFor()?.rev&&!vaultFor().dirty&&!stateOf(vaultFor()).busy")
    a=device()
    tap(a,'groupHelp','tmGroup','close','team','clubList','clubCreate')
    a.fill('#nick','Fox7')
    a.locator('#nickname .green').tap()
    synced(a)
    backup=a.inner_text('#privateCode')
    tap(a,'accountDone')
    a.select_option('#colourPick','5');a.select_option('#animalPick','1')
    a.screenshot(path='/tmp/newcrew.png')
    tap(a,'clubFound','tmCopy')
    synced(a)
    link=a.input_value('#code')
    assert '#team=' in link and len(link.split('=')[-1])==8
    assert a.evaluate("!JSON.stringify(publicProfile()).includes(player.teams[0].key)")
    b=device(link,390,844)
    tap(b,'clubEnter')
    b.fill('#nick','Sunny7')
    b.locator('#nickname [value=local]').tap()
    tap(b,'clubEnter','tmReady')
    wait(a,"document.querySelector('#panel').innerText.includes('Ready')")
    tap(a,'tmStart')
    for page,spot in [(a,0),(b,1)]:
        wait(page,'mode==="team"')
        page.evaluate('place(0,...sites[0]['+str(spot)+'])')
    wait(a,'s.towers.length===2')
    tap(a,'menu','tmGift1')
    wait(b,'s.coins===175')
    tap(a,'go')
    wait(b,'s.wave===1&&s.enemies.length')
    tap(a,'menu','tmQuit','tmLeave')
    wait(b,'paused')
    tap(b,'menu','tmQuit','tmLeave')
    a.close()
    c=device('',768,1024)
    tap(c,'restore')
    c.fill('#restoreName','Fox7');c.fill('#restoreCode',backup)
    c.locator('#retrieve').tap();c.locator('#acceptRestore').tap()
    wait(c,'db.active==="Fox7"&&player.teams.length===1')
    tap(c,'team','clubList')
    wait(c,'document.querySelector("#teamList").innerText.includes("Emerald Bay")')
    c.screenshot(path='/tmp/saved-list.png')
    tap(c,'clubInfo0')
    assert c.locator('.earned').count()>=2
    assert c.locator('.teamHeroes>div').count()==6
    assert 'Adventure' in c.inner_text('.teamRibbon')
    tap(c,'clubStory0')
    c.locator('#bg-cinema .cine-skip').tap()
    wait(c,'!globalThis.inCinema')
    tap(c,'clubList','clubBoard')
    c.locator('details.mine').wait_for()
    c.locator('details.mine summary').tap()
    c.screenshot(path='/tmp/leader.png')
    assert 'Jade Wolves' in c.locator('details.mine').inner_text()
    assert 'Sunny7' not in c.locator('details.mine').inner_text()
    tap(c,'clubList','clubOpen0')
    wait(c,'mode==="team"&&s.towers.length===2&&s.wave===1&&paused')
    tap(b,'clubOpen0')
    wait(b,'mode==="team"&&paused')
    wait(c,'document.querySelector("#go").textContent.includes("Resume")')
    tap(c,'speed','go')
    wait(b,'!paused&&speed===2')
    c.wait_for_function('s.phase==="build"&&s.wave===1',timeout=36000)
    tap(c,'menu','tmQuit','tmLeave','clubBoard')
    c.locator('details.mine').wait_for()
    assert '1 / 360 waves' in c.locator('details.mine').inner_text()
    c.locator('details.mine summary').tap()
    assert '1 / 1,080' in c.locator('details.mine').inner_text()
    tap(c,'clubList')
    wait(c,'document.querySelector("#teamList").innerText.includes("Emerald Bay")')
    tap(c,'clubInfo0')
    assert c.locator('.teamHeroes>div').first.locator('small').first.inner_text().split()[0] != '0'
    assert c.evaluate('mode!=="team"&&player.waves===0&&s.wave===0')
    assert not errors,errors
    print('Two devices saved and exited mid-wave. Restored on a third via encrypted profile, rejoined, completed the wave and checked the group board.')
