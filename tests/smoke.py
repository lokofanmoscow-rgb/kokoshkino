"""Run Android's same-origin SPA from an APK or the source assets. Requires Playwright."""
from pathlib import Path
import mimetypes
import os
import sys
import zipfile
from playwright.sync_api import sync_playwright

BASE = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get('SHOTS','/tmp'))
OUT.mkdir(exist_ok=True, parents=True)
apk = zipfile.ZipFile(sys.argv[1]) if len(sys.argv)>1 else None
url = 'https://appassets.androidplatform.net/'
def serve(route):
    name = 'assets/'+route.request.url[len(url):]
    if name.endswith('favicon.ico'):
        return route.fulfill(status=204)
    content = apk.read(name) if apk else (BASE / name).read_bytes()
    return route.fulfill(body=content,content_type=mimetypes.guess_type(name)[0])

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':873,'height':412},is_mobile=True,has_touch=True,device_scale_factor=1.5)
    errors=[]
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.route(url+'**',serve)
    page.goto(url+'index.html')
    def snap(name):
        page.wait_for_timeout(170)
        page.screenshot(path=OUT/(name+'.jpg'),quality=92)
    try:
        page.wait_for_function('window.handleBack && ready && renderer.info.render.frame>0', timeout=15000)
        print('Spawn checks',page.evaluate('places.map(([,x,z])=>free(x,z))'),flush=True)
        assert page.evaluate('places.every(([,x,z])=>free(x,z))')
        assert page.evaluate('!free(345,642)&&!free(15,817)&&!free(780,608)')
        snap('station')
        page.tap('#map')
        snap('map')
        page.locator('.place').nth(1).tap()
        page.tap('#guide')
        assert page.evaluate('active===1&&!opened')
        page.tap('#sprint')
        page.tap('#audio')
        assert page.evaluate('ambient && move.run')
        ctl=page.context.new_cdp_session(page)
        def fingers(event,points):
            ctl.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(points)]})
        initial=page.evaluate('[player.x,player.z,player.yaw]')
        fingers('touchStart',[(84,306),(620,220)])
        fingers('touchMove',[(84,285),(701,210)])
        page.wait_for_timeout(850)
        fingers('touchEnd',[])
        page.wait_for_timeout(260)
        current=page.evaluate('[player.x,player.z,player.yaw]')
        print('Multitouch',initial,current,flush=True)
        assert current[0]>initial[0] and current[2]>initial[2]
        assert page.evaluate('move.x===0&&move.y===0')
        page.tap('#audio')
        page.tap('#mini')
        assert page.evaluate('handleBack()')
        assert page.evaluate('!opened')
        for i in [1,2,3,4,5,6,7,8,9]:
            page.tap('#map')
            page.locator('.place').nth(i).tap()
            page.tap('#travel')
            assert page.evaluate('distanceTo('+str(i)+')===0&&!opened')
            page.evaluate("document.getElementById('toast').hidden=true")
            snap('spot'+str(i))
        assert page.evaluate('visited.size===places.length')
        page.reload()
        page.wait_for_function('ready')
        assert page.evaluate('distanceTo(9)===0&&visited.size===10')
        page.set_viewport_size({'width':650,'height':320})
        page.tap('#map')
        snap('small')
        assert page.evaluate('document.querySelector("footer").getBoundingClientRect().bottom<=innerHeight')
        print('PASS',flush=True)
    finally:
        if errors:print('Errors',errors[:3],flush=True)
        browser.close()
    assert not errors
