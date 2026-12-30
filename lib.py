import subprocess,time,os,json,socket
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE);NM=os.environ.get('NM',os.path.join(HERE,'node_modules'))
PORT=int(os.environ.get('PORT','8099'))
def serve(port=PORT):
    p=subprocess.Popen(['python3','-m','http.server',str(port),'--directory',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.8);return p
def ctx(pw,mobile=False):
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':390,'height':800} if mobile else {'width':1280,'height':860},device_scale_factor=1,has_touch=mobile,is_mobile=mobile)
    stub=open(os.path.join(HERE,'supabase-stub.js')).read()
    def r(route):
        u=route.request.url
        f=lambda p,t:route.fulfill(status=200,content_type=t,body=open(p,'rb').read())
        if 'supabase.js' in u: route.fulfill(status=200,content_type='application/javascript',body=stub)
        elif 'tile.openstreetmap.org' in u: route.fulfill(status=200,content_type='image/png',body=bytes.fromhex('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f0005000201a1a5f6450000000049454e44ae426082'))
        elif 'nominatim' in u: route.fulfill(status=200,content_type='application/json',body='{"address":{"state":"Jawa Barat","city":"Kota Bandung","road":"Jalan Merdeka","suburb":"Sukajadi"}}')
        elif 'fonts.g' in u: route.abort()
        else: route.continue_()
    c.route('**/*',r);return b,c
def page(c,role='warga',errs=None):
    pg=c.new_page()
    if errs is not None:
        pg.on('pageerror',lambda e:errs.append('PAGEERROR '+str(e)))
        pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' and 'favicon' not in m.text and 'fonts' not in m.text and 'ERR_FAILED' not in m.text else None)
    pg.goto(f'http://localhost:{PORT}/index.html?role={role}');pg.wait_for_timeout(900);return pg
