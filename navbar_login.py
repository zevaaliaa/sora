# Uji navbar, menu akun, dan alur login Google.
#   python3 navbar_login.py navbar   tampilan, memakai Supabase tiruan
#   python3 navbar_login.py login    pustaka supabase-js ASLI, server Supabase dan Google ditiru
import sys,json,base64,time,os
from urllib.parse import urlparse,parse_qs
from lib import *
res=[];errs=[]
def chk(n,c):res.append((bool(c),n));print(('OK   ' if c else 'FAIL ')+n,flush=True)
def ovf(pg):return pg.evaluate("document.documentElement.scrollWidth<=window.innerWidth")
OUT=os.environ.get('OUT','/tmp')
def navbar(pw):
    b,c=ctx(pw);pg=page(c,'publik',errs)
    pg.screenshot(path=OUT+'/d_keluar.png')
    chk('belum masuk: tombol Masuk, menu akun tertutup',pg.inner_text('#bAkun')=='Masuk' and pg.locator('#mAkun').is_hidden())
    pg.click('#bAkun');chk('belum masuk: tombol membuka dialog masuk',pg.locator('#dl').is_visible());pg.screenshot(path=OUT+'/d_dialog.png');b.close()
    b,c=ctx(pw);pg=page(c,'warga',errs)
    chk('masuk: tombol menjadi foto akun',pg.locator('#bAkun.av').count()==1)
    chk('masuk: penanda notifikasi baru',pg.locator('#bAkun.ada').count()==1)
    pg.click('#bAkun');pg.wait_for_timeout(250);pg.screenshot(path=OUT+'/d_menu.png')
    chk('menu akun terbuka, warga tanpa Panel',pg.locator('#mAkun').is_visible() and pg.locator('#bPanel').is_hidden())
    pg.keyboard.press('ArrowDown');chk('panah bawah pindah butir',pg.evaluate("document.activeElement.dataset.m")=='laporan')
    pg.keyboard.press('Escape');chk('Esc menutup menu',pg.locator('#mAkun').is_hidden())
    pg.click('#bAkun');pg.mouse.click(200,500);chk('klik di luar menutup menu',pg.locator('#mAkun').is_hidden())
    pg.click('#bAkun');pg.click('[data-m=profil]');chk('Profil menampilkan nama dan email','Uji warga' in pg.inner_text('#dp') and 'u1@contoh.id' in pg.inner_text('#dp'));pg.screenshot(path=OUT+'/d_profil.png');pg.click('#dpX')
    pg.click('#bAkun');pg.click('[data-m=laporan]');chk('Laporan saya hanya milik sendiri',pg.evaluate("view==='daftar'&&mineOnly"))
    pg.click('#bAkun');pg.click('#mAkun [data-m=giat]');chk('Komunitas',pg.evaluate("view")=='giat')
    pg.click('#bAkun');pg.click('#bBell');chk('Notifikasi',pg.evaluate("view")=='notif')
    pg.click('#bAkun');pg.click('#mAkun [data-besar]');pg.wait_for_timeout(100);chk('Huruf besar, navbar tetap muat',pg.evaluate("document.documentElement.classList.contains('besar')") and ovf(pg));pg.screenshot(path=OUT+'/d_besar.png');pg.click('#mAkun [data-besar]')
    pg.click('[data-m=bantuan]');chk('Pusat bantuan',pg.evaluate("view")=='peta' and pg.evaluate("scrollY>100"))
    for v in ['lapor','daftar','giat','peta']:
        pg.click(f'nav button[data-v={v}]');chk('navbar: '+v,pg.evaluate("view")==v and pg.locator(f'nav button[data-v={v}][aria-current=page]').count()==1)
    pg.click('nav button[data-v=lain]');chk('navbar: lainnya',pg.locator('#dm').is_visible());pg.click('#dmX')
    pg.click('#bAkun');pg.click('[data-m=keluar]');pg.wait_for_timeout(200);chk('Keluar kembali ke tombol Masuk',pg.inner_text('#bAkun')=='Masuk')
    pg.set_viewport_size({'width':900,'height':800});chk('lebar 900: muat',ovf(pg));b.close()
    b,c=ctx(pw);pg=page(c,'admin',errs);pg.click('#bAkun');chk('admin: Panel admin di menu','Panel admin' in pg.inner_text('#bPanel'));pg.screenshot(path=OUT+'/d_admin.png');pg.click('#bPanel');chk('admin: panel terbuka',pg.evaluate("view")=='admin');b.close()
    b,c=ctx(pw,mobile=True);pg=page(c,'warga',errs);chk('HP: tanpa gulir samping',ovf(pg));pg.screenshot(path=OUT+'/m_home.png');pg.tap('#bAkun');pg.wait_for_timeout(250);pg.screenshot(path=OUT+'/m_menu.png')
    r=pg.locator('#mAkun').bounding_box();chk('HP: menu akun di dalam layar',r['x']>=0 and r['x']+r['width']<=390)
    pg.set_viewport_size({'width':320,'height':640});pg.evaluate("besar(true)");pg.wait_for_timeout(100);chk('HP 320 huruf besar: muat',ovf(pg));pg.screenshot(path=OUT+'/m_320.png');b.close()
def login(pw):
    b64=lambda d:base64.urlsafe_b64encode(json.dumps(d).encode()).decode().rstrip('=')
    U={'id':'11111111-1111-4111-8111-111111111111','aud':'authenticated','role':'authenticated','email':'uji@contoh.id','app_metadata':{'provider':'google'},'user_metadata':{'full_name':'Uji Google','avatar_url':'https://foto.contoh.id/a.png'},'created_at':'2026-01-01T00:00:00Z'}
    S={'google':True,'settings':'ok','balik':'ok','auth':[]}
    tok=lambda:b64({'alg':'HS256','typ':'JWT'})+'.'+b64({'sub':U['id'],'exp':int(time.time())+3600,'aud':'authenticated','role':'authenticated'})+'.c2ln'
    lib=open(NM+'/@supabase/supabase-js/dist/umd/supabase.js','rb').read()
    H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
    def sb(route):
        q=route.request;u=urlparse(q.url);js=lambda d,s=200:route.fulfill(status=s,content_type='application/json',headers=H,body=json.dumps(d))
        if q.method=='OPTIONS':return route.fulfill(status=200,headers=H)
        if u.path.endswith('/settings'):
            if S['settings']=='mati':return route.abort()
            return js({'external':{'google':S['google'],'email':True}})
        if u.path.endswith('/authorize'):
            p=parse_qs(u.query);S['auth'].append(p);to=p['redirect_to'][0]
            f={'ok':f"#access_token={tok()}&expires_in=3600&expires_at={int(time.time())+3600}&refresh_token=r1&token_type=bearer",'batal':'?error=access_denied&error_description=The+user+denied+access','rahasia':'?error=server_error&error_code=unexpected_failure&error_description=Unable+to+exchange+external+code'}[S['balik']]
            return route.fulfill(status=200,content_type='text/html',body='<script>location.replace('+json.dumps(to+f)+')</script>')
        if u.path.endswith('/user'):return js(U)
        if u.path.endswith('/logout'):return route.fulfill(status=204,headers=H)
        if u.path.endswith('/profiles'):return js({'nama':'Uji Google','role':'warga'})
        if '/rest/v1/' in u.path:return js({} if '/rpc/' in u.path else [])
        return js({})
    def baru():
        b,c=ctx(pw);c.route('**/vendor/supabase.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=lib));c.route('https://nadckwybdxwflkrtrtmb.supabase.co/**',sb)
        c.route('https://foto.contoh.id/**',lambda r:r.fulfill(status=200,content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><rect width="9" height="9" fill="#2f7bff"/></svg>'))
        pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(f'http://localhost:{PORT}/index.html');pg.wait_for_timeout(600);return b,c,pg
    b,c,pg=baru()
    S['google']=False;pg.click('#bAkun');pg.click('#bGoogle');pg.wait_for_timeout(300);chk('Google belum aktif: pesan jelas, tombol pulih','belum diaktifkan' in pg.inner_text('#gMsg') and pg.locator('#bGoogle').is_enabled())
    S['google']=True;S['settings']='mati';pg.click('#bGoogle');pg.wait_for_timeout(300);chk('server mati: pesan jelas','tidak bisa dihubungi' in pg.inner_text('#gMsg'));S['settings']='ok'
    for k,t in [('batal','dibatalkan'),('rahasia','Client Secret')]:
        S['balik']=k;pg.click('#bGoogle');pg.wait_for_selector('#gMsg:has-text("%s")'%t,timeout=8000);chk('gagal di Google (%s): pesan jelas, alamat bersih'%k,'?' not in pg.url and '#' not in pg.url)
    pg.click('#dlX');pg.click('nav button[data-v=lapor]');pg.click('[data-login]');S['balik']='ok';pg.click('#bGoogle');pg.wait_for_selector('#bAkun.av .avF img',timeout=8000)
    chk('login berhasil: foto Google tampil',True)
    chk('redirect_to tanpa index.html',S['auth'][-1]['redirect_to']==[f'http://localhost:{PORT}/'] and S['auth'][-1]['provider']==['google'])
    chk('kembali ke halaman Lapor dan formulir terbuka',pg.evaluate("view")=='lapor' and pg.locator('#lf').is_visible())
    chk('token hilang dari alamat','access_token' not in pg.url);chk('sambutan tampil','Berhasil masuk' in pg.inner_text('#toast'))
    pg.evaluate("$('#toast').hidden=true;document.dispatchEvent(new Event('visibilitychange'))");pg.wait_for_timeout(500);chk('pindah tab tidak menyambut ulang',pg.locator('#toast').is_hidden())
    pg.reload();pg.wait_for_selector('#bAkun.av');pg.wait_for_timeout(400);chk('muat ulang: tetap masuk, tanpa sambutan ulang',pg.locator('#toast').is_hidden())
    pg.click('#bAkun');pg.click('[data-m=keluar]');pg.wait_for_selector('#bAkun:has-text("Masuk")');pg.reload();pg.wait_for_timeout(700);chk('keluar: tetap keluar setelah muat ulang',pg.inner_text('#bAkun')=='Masuk')
    pg.click('#bAkun');pg.click('#bGoogle');pg.wait_for_selector('#bAkun.av',timeout=8000);chk('masuk lagi setelah keluar',True);b.close()
srv=serve()
try:
    with sync_playwright() as pw:{'navbar':navbar,'login':login}[sys.argv[1]](pw)
finally:srv.terminate()
g=[n for ok,n in res if not ok];print('RINGKAS: %d lolos, %d gagal'%(len(res)-len(g),len(g)));print('GALAT:',errs or 'tidak ada');sys.exit(bool(g or errs))
