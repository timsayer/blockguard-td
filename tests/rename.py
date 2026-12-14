"""Offline UI integration. Run from repo root with Python Playwright and Node."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, subprocess, tempfile
root = 'https://example.test/blockguard/'
with sync_playwright() as p, subprocess.Popen(["node","tests/fixture.cjs"], text=True, stdin=subprocess.PIPE, stdout=subprocess.PIPE) as server, tempfile.TemporaryDirectory() as temp:
    browser=p.chromium.launch(executable_path=os.getenv("CHROME"),args=["--no-sandbox"])
    errors=[]
    sent=[]
    drop=[]
    def endpoint(route):
        body=route.request.post_data
        sent.append(body)
        server.stdin.write(body+"\n")
        server.stdin.flush()
        answer=server.stdout.readline()
        if drop and json.loads(body).get('action')=='rename':
            drop.pop()
            route.abort()
        else:route.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'},body=answer)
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
    def request(body):
        fixture=server.stdin
        fixture.write(json.dumps(body)+'\n');fixture.flush()
        return json.loads(server.stdout.readline())
    def change(name):
        t.fill('#newUser',name)
        t.locator('#saveUser').tap()
    t=device(1024,768,root)
    click('player');t.fill('#nick','Bramble7');t.locator('#nickname [value=local]').tap()
    click('settings');click('renameUser');change('Wolf5')
    t.wait_for_function("db.active==='Wolf5'&&!vaultFor()")
    click('home');click('board');click('friends');click('create');click('close')
    click('saves');click('enableBackup');synced()
    code=t.inner_text('#privateCode')
    click('accountDone')
    t.evaluate("""()=>{
      player.xp[0]=19000;player.avatar=3;player.waves=104;
      Object.assign(player,{winter:15,face:28,hat:4,frame:6,relics:{0:3}});
      player.clears={'adventure-0':40,'adventure-1':10,'0:0':25};
      player.teams=[{code:'ABCD28',key:'a'.repeat(32),crest:16,id:'one'}];
      const r=player.bests['0:0']={name:db.active,score:8000,kills:200,map:0,difficulty:0,wave:25};
      Scores.record(r);save();scheduleCloud(1);shareProfile()
    }""")
    synced();t.wait_for_function("netMsg==='Up to date'")
    group=t.evaluate('Scores.room()')
    rival={'room':group,'version':3,'secret':'f'*32,'row':{'name':'Cove','score':3,'kills':1,'map':1,'difficulty':2,'wave':5}}
    assert request(rival)['rows']
    click('settings');click('renameUser');change('cOvE')
    t.wait_for_function("document.querySelector('#userNote')?.innerText.includes('taken')")
    assert t.evaluate("db.active==='Wolf5'&&!!vaultFor().rev")
    original=t
    t=device(390,844,root)
    click('restore');t.fill('#restoreName','Wolf5');t.fill('#restoreCode',code)
    t.locator('#retrieve').tap();t.locator('#acceptRestore').tap()
    other=t;t=original
    drop.append(True)
    change('Pine8')
    t.wait_for_selector('#retryName')
    move=[json.loads(x) for x in sent if json.loads(x).get('action')=='rename'][-1]
    assert 'data' in move and code.replace('-','') not in json.dumps(move)
    t.reload()
    t.wait_for_function("db.active==='Pine8'&&!db.rename")
    assert t.evaluate("""!db.players['@Wolf5']&&Scores.list()[0].name==='Pine8'&&
      player.bests['0:0'].name==='Pine8'&&campaignWaves()===50&&progress().stars===2""")
    read={'version':3,'room':group}
    results=request(read)
    assert sorted(r['name'] for r in results['rows'])==['Cove','Pine8']
    import hashlib
    old=hashlib.sha256(('Blockguard journey v1|'+group+'|name|wolf5').encode()).hexdigest()
    assert results['heroes'][0]['journeyId']==old
    assert request({'vault':1,'action':'read','key':move['from']})['error']=='missing'
    assert request(dict(read,action='rename',before='Pine8',after='Other',secret='1'*32,rev='e'*32))['error']=='owner'
    assert request(dict(move,after='Other',rev='c'*32))['error']=='conflict'
    assert request(dict(rival,row=dict(rival['row'],name='Wolf5'),secret=move['secret']))['error']=='moved'
    print('Local rename, conflicts, group ownership, retired names, lost response and replay passed.',flush=True)
    t=other
    click('settings');click('restore');t.fill('#restoreName','Pine8');t.fill('#restoreCode',code)
    t.locator('#retrieve').tap();t.locator('#acceptRestore').tap()
    assert t.evaluate("db.active==='Pine8'&&!db.players['@Wolf5']&&db.previous.name==='Wolf5'")
    t=device(390,844,root)
    click('restore');t.fill('#restoreName','Pine8');t.fill('#restoreCode',code)
    t.locator('#retrieve').tap();t.locator('#acceptRestore').tap()
    assert t.evaluate("""db.active==='Pine8'&&player.avatar===3&&player.xp[0]===19000&&
       player.teams[0].code==='ABCD28'&&Captain.armed(0)===3&&player.hat===4&&player.face===28&&player.frame===6&&campaignWaves()===50&&progress().stars===2""")
    assert t.evaluate("Scores.identity(db.active).secret")==move['secret']
    t.evaluate("shareProfile()")
    t.wait_for_function("netMsg==='Up to date'")
    click('settings');click('renameUser');change('PINE8')
    t.wait_for_function("db.active==='PINE8'")
    click('saves');click('reveal')
    assert t.inner_text('#privateCode')==code
    assert not errors,errors
    print('Same recovery code, new name, restored teams, mastery, avatar and scores passed.')
