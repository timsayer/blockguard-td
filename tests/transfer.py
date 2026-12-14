"""Offline UI integration. Run from repo root with Python Playwright and Node."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, subprocess, tempfile
root = 'https://example.test/blockguard/'
with sync_playwright() as p, subprocess.Popen(["node","tests/fixture.cjs"], text=True, stdin=subprocess.PIPE, stdout=subprocess.PIPE) as server, tempfile.TemporaryDirectory() as temp:
    browser=p.chromium.launch(executable_path=os.getenv("CHROME"),args=["--no-sandbox"])
    errors=[]
    sent=[]
    def endpoint(route):
        body=route.request.post_data
        sent.append(body)
        server.stdin.write(body+"\n")
        server.stdin.flush()
        route.fulfill(status=200,headers={"Access-Control-Allow-Origin":"*","Content-Type":"application/json"},body=server.stdout.readline())
    def device(w,h,url):
        t=browser.new_page(viewport={'width':w,'height':h},has_touch=True)
        t.set_default_timeout(5000)
        t.on("pageerror",lambda e: errors.append(str(e)))
        # Redirect requests to the fixture, including when the machine is offline.
        t.add_init_script("const originalFetch=window.fetch;window.fetch=(url,opts)=>url.startsWith('audio/')?originalFetch(url,opts):url.endsWith('/campaign')?Promise.resolve(new Response('[]')):originalFetch('/fixture',opts)")
        t.route("**/fixture",endpoint)
        t.route(root+"**",lambda r:r.fulfill(path=r.request.url.split(root)[1].split("?")[0] or "index.html"))
        t.goto(url)
        t.evaluate("document.fonts.ready")
        return t
    def click(a): t.locator('[data-do="'+a+'"]:visible').last.tap()
    def synced():
        t.wait_for_function("vaultFor()?.rev && !vaultFor().dirty && !stateOf(vaultFor()).busy && stateOf(vaultFor()).msg==='Cloud saved'")
    def restore(file=None):
        click("restore")
        t.fill("#restoreName","Fox7")
        t.fill("#restoreCode",code)
        if file:t.locator("#restoreFile").set_input_files(file)
        t.locator("#retrieve").tap()
        t.locator("#acceptRestore").tap()
        assert t.evaluate("db.active==='Fox7'&&s.towers[0].d===1&&s.wave===1&&player.waves===1")
    a=t=device(1365,768,root)
    click("board");click("friends");click("create");click("invite")
    invite=t.locator('#code').input_value()
    click("close");click("story")
    t.fill("#nick","Fox7");t.locator('#nickname .green').tap()
    synced()
    code=t.inner_text("#privateCode")
    click("accountDone");click("journey0");t.keyboard.press("Escape")
    t.locator('#wmPlay').tap();t.keyboard.press("Escape")
    t.evaluate("player.drills=1;player.studies={0:Date.now()-1000};place(0,...sites[0][0]);selected=s.towers[0];shop()")
    click("weapons");click("geard");click("go")
    t.evaluate("speed=90")
    t.wait_for_function("s.phase==='build'&&s.wave===1")
    t.wait_for_function("netMsg==='Up to date'&&liveHeroes[0]?.waves===1")
    synced()
    click("menu");click("saves")
    with t.expect_download() as down: click('download')
    backup=Path(temp)/"game.bgtd"
    down.value.save_as(backup)
    synced()
    assert all(code not in r and code.replace('-','') not in r for r in sent)
    assert all('Fox7' not in r for r in sent if json.loads(r).get('vault'))
    assert len(code)==29
    print('Nickname, code, first save, weapon, group score and encrypted file OK',flush=True)
    b=t=device(390,844,invite)
    click('join')
    click("restore");t.fill("#restoreName","Fox7");t.fill("#restoreCode","2"*24);t.locator("#retrieve").tap()
    t.wait_for_function("document.querySelector('#recoverNote').textContent.includes('No save')")
    click("home");restore()
    assert t.evaluate("player.heroKills[0]>0&&s.journey21&&TD.price(s,0)===60&&player.drills===1&&s.towers[0].studies===1&&Lab.gold()===5")
    click("continue");click("go");t.evaluate("speed=90")
    t.wait_for_function("s.phase==='build'&&s.wave===2")
    t.wait_for_function("netMsg==='Up to date'&&liveHeroes[0]?.waves===2")
    synced()
    print('Fresh phone restored the save and posted wave two under the same name',flush=True)
    t=a
    click('syncNow')
    t.wait_for_function("vaultFor().conflict")
    click("latest");t.locator("#acceptRestore").tap()
    assert t.evaluate("s.wave===2&&player.waves===2")
    print('Stale backup refused and newest revision loaded on laptop',flush=True)
    t=device(844,390,root)
    restore(backup)
    t.wait_for_function('vaultFor().conflict')
    print('Encrypted file restore OK',flush=True)
    assert not errors,errors
    server.stdin.close()
