# Uji warna, efek kursor, langit kota, dan sentuhan interaktif.
#   python3 hidup.py [kursor|kota|isi|hp]   (tanpa pilihan: semua)
import sys,os
from lib import *
res=[];errs=[];OUT=os.environ.get('OUT','/tmp')
def chk(n,c):res.append(bool(c));print(('OK   ' if c else 'FAIL ')+n,flush=True)
ADA="()=>{const c=document.querySelector('#efek'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4)if(d[i])return true;return false}"
PUTAR="()=>{window.__stop=0;const f=t=>{if(__stop)return;const a=t/420,x=700+Math.cos(a)*330,y=430+Math.sin(a*2)*150;(document.elementFromPoint(x,y)||document.body).dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:x,clientY:y}));requestAnimationFrame(f)};requestAnimationFrame(f)}"
# jumlah titik berwarna pada kanvas cairan, dibaca dalam bingkai yang sama dengan penggambarannya
CAIR="()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const s=document.querySelector('#cair'),c=document.createElement('canvas');c.width=320;c.height=200;const g=c.getContext('2d');g.drawImage(s,0,0,320,200);const d=g.getImageData(0,0,320,200).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>100)n++;r(n)})))"
def gerak(pg,n=14):
    for i in range(n):pg.mouse.move(300+i*30,1*(300+(i%5)*24));pg.wait_for_timeout(12)
def kursor(pw):
    b,c=ctx(pw);pg=page(c,'warga');chk('tanpa kartu grafis: memakai pita yang ringan',pg.evaluate("Hidup.gaya()=='cairan'&&Hidup.pakai()=='pita'"));b.close()
    b,c=ctx(pw);c.add_init_script('window.__cairUji=1');pg=page(c,'warga',errs)
    chk('bawaan: cairan',pg.evaluate("Hidup.pakai()")=='cairan');pg.evaluate("Hidup.cairan().tetap=true")
    pg.evaluate(PUTAR);pg.wait_for_timeout(900);pg.screenshot(path=OUT+'/h_cairan.png');chk('cairan: tergambar berwarna, panah kursor terpasang',pg.evaluate(CAIR)>400 and 'svg' in pg.evaluate("getComputedStyle(document.querySelector('#bLogo')).cursor"))
    pg.evaluate('window.__stop=1');pg.wait_for_timeout(3500);chk('cairan: berhenti total saat diam',not pg.evaluate('Hidup.cairan().sibuk()'))
    pg.evaluate("document.querySelector('#kurB [data-k=pita]').click()");chk('ganti ke pita',pg.evaluate('Hidup.pakai()')=='pita');gerak(pg);chk('pita tergambar saat kursor bergerak',pg.evaluate(ADA));pg.screenshot(path=OUT+'/h_pita.png')
    pg.mouse.move(640,640);pg.wait_for_timeout(2500);chk('diam: gambar berhenti, hemat baterai',not pg.evaluate("Hidup.sibuk()"))
    pg.evaluate("go('daftar')");pg.click('#list .lap');pg.wait_for_timeout(500);chk('efek tidak menghalangi klik',pg.locator('#dd').is_visible())
    pg.mouse.move(600,300);pg.mouse.move(640,330);chk('kanvas pindah ke atas dialog',pg.evaluate("document.querySelector('#efek').matches(':popover-open')"));pg.click('#ddX');pg.wait_for_timeout(300)
    for k in ['daun','gelembung']:
        pg.click('nav [data-v=lain]');pg.click(f'#kurB [data-k={k}]');pg.screenshot(path=OUT+'/h_menu.png');pg.click('#dmX');pg.wait_for_timeout(250);gerak(pg);chk(k+': partikel muncul',pg.evaluate("Hidup.partikel()")>2);pg.screenshot(path=OUT+f'/h_{k}.png')
    pg.click('nav [data-v=lain]');pg.click('#kurB [data-k=mati]');pg.click('#dmX');pg.wait_for_timeout(900);gerak(pg);chk('dimatikan: tidak ada efek',not pg.evaluate(ADA))
    pg.reload();pg.wait_for_timeout(900);chk('pilihan kursor diingat',pg.evaluate("Hidup.gaya()")=='mati');b.close()
    b,c=ctx(pw);pg=c.new_page();pg.emulate_media(reduced_motion='reduce');pg.goto(f'http://localhost:{PORT}/index.html?role=warga');pg.wait_for_timeout(900);chk('perangkat minta gerak minim: efek mati sendiri',pg.evaluate("Hidup.gaya()")=='mati');b.close()
def kota(pw):
    b,c=ctx(pw);pg=page(c,'warga',errs);pg.wait_for_timeout(1500)
    chk('langit awal mengikuti jam',pg.evaluate("Hidup.langit()")==pg.evaluate("(h=>h>=5&&h<10?'pagi':h>=10&&h<15?'siang':h>=15&&h<18.5?'sore':'malam')(new Date().getHours()+new Date().getMinutes()/60)"))
    for w in ['pagi','sore','malam']:
        pg.click(f'[data-w={w}]');chk('langit '+w,pg.evaluate("document.body.dataset.langit")==w and pg.get_attribute(f'[data-w={w}]','aria-pressed')=='true')
    pg.wait_for_timeout(2500);pg.screenshot(path=OUT+'/h_malam.png')
    pg.click('#bHujan');pg.wait_for_timeout(800);chk('hujan menyala',pg.locator('#intro.hujan').count()==1);pg.click('[data-w=siang]');pg.click('#bHujan');chk('hujan berhenti: pelangi',pg.locator('#intro.cerah').count()==1)
    pg.mouse.click(640,420);pg.wait_for_timeout(300);chk('klik kota tetap memilih sektor atau laporan',pg.evaluate("$('#kInfo').textContent.length>30"))
    pg.evaluate("City.muat()");pg.wait_for_timeout(700);a=pg.evaluate("City.memori().geometries")
    for _ in range(12):pg.evaluate("City.muat()");pg.wait_for_timeout(120)
    pg.wait_for_timeout(700);z=pg.evaluate("City.memori().geometries");chk(f'memori 3D tidak menumpuk ({a} lalu {z})',z<=a*1.05);b.close()
def isi(pw):
    b,c=ctx(pw);pg=page(c,'warga',errs);pg.wait_for_timeout(900)
    chk('angka utama berakhir tepat',pg.evaluate("[...document.querySelectorAll('#kpi b')].slice(0,3).map(e=>+e.textContent).join()===[R.size,[...R.values()].filter(r=>ACTIVE.includes(r.status)).length,[...R.values()].filter(r=>r.status==='selesai').length].join()"))
    pg.click('#katB [data-kat="Jalan rusak"]');pg.wait_for_timeout(300);chk('tombol jenis menyaring peta',pg.input_value('#fKat')=='Jalan rusak' and pg.evaluate("marks.size===[...R.values()].filter(r=>r.kategori==='Jalan rusak').length"))
    pg.select_option('#fKat','');chk('kotak pilihan dan tombol selaras',pg.locator('#katB [aria-pressed=true]').count()==0)
    warna=set()
    for v in ['peta','lapor','daftar','giat','transparan','notif']:pg.evaluate(f"go('{v}')");pg.wait_for_timeout(750);warna.add(pg.evaluate("getComputedStyle(document.body).backgroundColor"));pg.screenshot(path=OUT+f'/h_v_{v}.png')
    chk('tiap halaman punya warna sendiri',len(warna)==6)
    pg.evaluate("()=>{go('lapor');$('#lJudul').value='Lampu jalan padam';$('#lDesk').value='Lampu jalan padam tiga malam berturut';pin={lat:-6.88,lng:107.55};$('#aProv').value='Jawa Barat';$('#aKota').value='Bandung';$('#aJalan').value='Jalan Riau';return kirim(false)}");pg.wait_for_timeout(350)
    chk('laporan terkirim: konfeti',pg.evaluate("Hidup.partikel()")>50);pg.screenshot(path=OUT+'/h_konfeti.png');b.close()
def hp(pw):
    b,c=ctx(pw,True);pg=page(c,'admin',errs);pg.wait_for_timeout(900)
    for v in ['peta','lapor','daftar','giat','transparan','admin']:pg.evaluate(f"go('{v}')");pg.wait_for_timeout(300);chk('HP tanpa gulir samping: '+v,pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    pg.tap('nav [data-v=lain]');pg.wait_for_timeout(300);pg.screenshot(path=OUT+'/h_hp_menu.png');chk('HP: menu Lainnya muat',pg.evaluate("$('#dm').scrollWidth<=$('#dm').clientWidth"));pg.tap('#dmX');pg.wait_for_timeout(300);pg.evaluate("go('peta')");pg.wait_for_timeout(300)
    pg.tap('[data-w=malam]');chk('HP: ketukan memercik dan mengganti langit',pg.evaluate("Hidup.pakai()==='cairan'?Hidup.cairan().sibuk():Hidup.partikel()>5") and pg.evaluate("Hidup.langit()")=='malam');pg.evaluate("scrollTo(0,650)");pg.wait_for_timeout(300);pg.screenshot(path=OUT+'/h_hp.png');b.close()
srv=serve()
try:
    with sync_playwright() as pw:
        for f in [kursor,kota,isi,hp]:
            if len(sys.argv)<2 or f.__name__ in sys.argv[1:]:f(pw)
finally:srv.kill()
chk('tanpa galat JavaScript',not errs);print(errs[:5]);print(f'{sum(res)}/{len(res)} lolos');sys.exit(0 if all(res) else 1)
