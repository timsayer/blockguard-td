"""Check direct placement on tablets and desktop, using the real map and shop."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv('CHROME'), args=['--no-sandbox'])
    page = b.new_page(viewport={'width': 1024, 'height': 768}, has_touch=True)
    page.route('https://**', lambda r: r.abort())
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((Path(__file__).resolve().parent.parent / 'index.html').as_uri())
    page.evaluate("beginPractice('sandbox',0)")
    field = page.locator('#arena').bounding_box()
    session = page.context.new_cdp_session(page)

    def at(x, y):
        return {'x': field['x'] + x * field['width'] / 960, 'y': field['y'] + y * field['height'] / 600}

    def touch(action, pos=None):
        session.send('Input.dispatchTouchEvent', {'type': 'touch' + action, 'touchPoints': [pos] if pos else []})

    # Tap near an old marker. The chosen coordinate should win.
    page.locator('[data-do="hero0"]').tap()
    page.touchscreen.tap(**at(146, 272))
    assert page.evaluate('s.towers.length===1 && Math.hypot(s.towers[0].x-146,s.towers[0].y-272)<2')
    # Hold over the path, move, cancel, then repeat and release.
    page.locator('[data-do="hero1"]').tap()
    for event in ['Cancel', 'End']:
        touch('Start', at(210, 315))
        assert page.evaluate('mouse && !allowed(...mouse) && s.towers.length===1')
        touch('Move', at(315, 325))
        assert page.evaluate('mouse && allowed(...mouse) && s.towers.length===1')
        touch(event)
    assert page.evaluate('s.towers.length===2 && s.towers[1].type===1')
    # Drag directly from the shop.
    card = page.locator('[data-do="hero2"]').bounding_box()
    touch('Start', {'x': card['x']+card['width']/2, 'y': card['y']+card['height']/2})
    touch('Move', at(580, 280))
    touch('End')
    assert page.evaluate('s.towers.length===3 && s.towers[2].type===2')
    # A bad drop spends nothing and leaves the hero ready for a retry.
    page.locator('[data-do="hero3"]').click()
    page.mouse.click(**at(446, 205))
    assert page.evaluate('pick===3 && s.towers.length===3')
    page.mouse.click(**at(650, 420))
    assert page.evaluate('pick===-1 && s.towers.length===4')
    counts = page.evaluate("""realms.map((_,i)=>{
        beginPractice('sandbox',i);
        for(let y=70;y<=535;y+=10)for(let x=50;x<=910;x+=10)
            if(allowed(x,y))TD.place(s,0,x,y);
        return s.towers.length
    })""")
    assert min(counts) >= 24, counts
    assert not errors, errors
    print('Touch and mouse placement passed. Sample layouts per map:', counts)
    b.close()
