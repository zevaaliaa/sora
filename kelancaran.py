# Uji kelancaran: antrean offline, situs tanpa 3D, tombol Back, daftar laporan, dan foto pada form.
#   python3 kelancaran.py [antrean|tanpa3d|back|daftar|form]   (tanpa pilihan: semua)
import sys,os,base64
from lib import *
res=[];errs=[]
OUT=os.environ.get('OUT','/tmp')
def chk(n,c):res.append(bool(c));print(('OK   ' if c else 'FAIL ')+n,flush=True)
ISI="()=>{go('lapor');$('#lJudul').value='Lampu jalan padam';$('#lDesk').value='Lampu jalan padam tiga malam berturut';pin={lat:-6.88,lng:107.55};$('#aProv').value='Jawa Barat';$('#aKota').value='Bandung';$('#aJalan').value='Jalan Riau'}"
FOTO="()=>new Promise(r=>{const c=document.createElement('canvas');c.width=900;c.height=600;const g=c.getContext('2d');g.fillStyle='#875';g.fillRect(0,0,900,600);c.toBlob(b=>{pasangFoto(b);r()},'image/jpeg')})"
def tolak(pg,m):pg.evaluate("m=>{const o=sb.rpc;window.__o=o;sb.rpc=(n,a)=>n==='buat_laporan'?Promise.resolve({data:null,error:{message:m}}):o(n,a)}",m)
def antrean(pw):
    b,c=ctx(pw,True);pg=page(c,'warga',errs);pg.evaluate(ISI);pg.evaluate(FOTO)
    pg.evaluate("()=>{window.__offline=true;return kirim(false)}")
    chk('putus: laporan masuk antrean beserta foto',pg.evaluate("antre().length===1&&antre()[0].foto.size>1000") and 'Tersimpan di perangkat' in pg.inner_text('#lDone'))
    pg.evaluate("go('lapor')");pg.screenshot(path=OUT+'/k_antre.png')
    pg.reload();pg.wait_for_timeout(2500)
    chk('dibuka lagi saat online: terkirim sendiri',pg.evaluate("antre().length")==0 and pg.evaluate("__T.reports.filter(r=>r.judul==='Lampu jalan padam').length")==1)
    pg.evaluate(ISI);pg.evaluate("()=>{window.__offline=true;return kirim(false)}");pg.evaluate("window.__offline=false")
    tolak(pg,'BATAS: Maksimal 5 laporan per jam.');pg.evaluate("kirimAntre()");pg.wait_for_timeout(300);pg.evaluate("go('lapor')")
    chk('ditolak server: laporan tetap ada, alasannya terlihat',pg.evaluate("antre().length")==1 and 'Maksimal 5 laporan' in pg.inner_text('#lQueue'));pg.screenshot(path=OUT+'/k_tolak.png')
    pg.evaluate("sb.rpc=__o");pg.click('#bAntre');pg.wait_for_timeout(500);chk('Kirim sekarang: terkirim setelah batas lewat',pg.evaluate("antre().length")==0)
    pg.evaluate(ISI);pg.evaluate("()=>{window.__offline=true;return kirim(false)}");pg.evaluate("window.__offline=false");tolak(pg,'Isi tidak sesuai.')
    pg.evaluate("kirimAntre()");pg.wait_for_timeout(300);pg.evaluate("()=>{window.__k=0;const o=sb.rpc;sb.rpc=(n,a)=>{if(n==='buat_laporan')__k++;return o(n,a)}}");pg.evaluate("kirimAntre()");pg.wait_for_timeout(200)
    chk('ditolak karena isi: tidak dicoba terus-menerus',pg.evaluate("__k")==0 and pg.evaluate("antre().length")==1)
    pg.evaluate("go('lapor')");pg.click('[data-buang]');ada=pg.evaluate("antre().length");pg.click('[data-buang]');pg.wait_for_timeout(200);chk('hapus dari antrean perlu dua ketukan',ada==1 and pg.evaluate("antre().length")==0)
    pg.evaluate("sb.rpc=__o")
    pg.evaluate(ISI);pg.evaluate("()=>{window.__offline=true;window.__p=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=()=>{throw new DOMException('penuh','QuotaExceededError')}}")
    pg.evaluate("kirim(false)");pg.wait_for_timeout(300)
    chk('penyimpanan penuh: jujur dan isi form tidak hilang','BELUM terkirim' in pg.inner_text('#lErr') and pg.input_value('#lJudul')=='Lampu jalan padam' and pg.locator('#lDone').is_hidden())
    pg.evaluate("()=>{IDBObjectStore.prototype.put=__p;window.__offline=false}")
    # laporan sebenarnya sudah sampai sebelum koneksi putus: jangan dobel
    pg.evaluate("()=>{__T.reports.unshift({...__T.reports[0],id:'rx',no:'SORA-000777',user_id:me.id,judul:'Sudah sampai',created_at:new Date().toISOString()});const o=sb.rpc;window.__pk=0;sb.rpc=(n,a)=>{if(n!=='buat_laporan')return o(n,a);if(a.p_paksa)__pk++;return Promise.resolve({data:{duplikat:true,no:'SORA-000777'},error:null})};return simpanLaporan({id:'a',uid:me.id,t:Date.now(),p:{p_judul:'Sudah sampai'}})}")
    pg.evaluate("kirimAntre()");pg.wait_for_timeout(300);chk('kiriman ulang tidak membuat laporan dobel',pg.evaluate("antre().length===0&&__pk===0"))
    pg.evaluate("simpanLaporan({id:'z',uid:'orang-lain',t:1,p:{p_judul:'Milik lain'}})");pg.evaluate("kirimAntre()");pg.wait_for_timeout(200);pg.evaluate("updAntre()")
    chk('laporan akun lain tidak ikut terkirim',pg.evaluate("antre().length")==1 and 'Milik lain' not in pg.inner_text('#lQueue'))
    pg.evaluate("hapusLaporan('z')");pg.evaluate("localStorage.soraAntre=JSON.stringify([{t:5,foto:null,p:{p_judul:'Antrean lama',p_kategori:'Jalan rusak',p_deskripsi:'x',p_lat:-6.1,p_lng:106.1}}])");pg.reload();pg.wait_for_timeout(2500)
    chk('antrean versi lama ikut dipindahkan dan terkirim',pg.evaluate("__T.reports.some(r=>r.judul==='Antrean lama')&&!localStorage.soraAntre"));b.close()
def tanpa3d(pw):
    for nama in('berkas gagal','tanpa WebGL'):
        b,c=ctx(pw,True);e=[]
        if nama=='berkas gagal':c.route('**/three.min.js',lambda r:r.abort())
        else:c.add_init_script("HTMLCanvasElement.prototype.getContext=(f=>function(t,...a){return /webgl/.test(t)?null:f.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)")
        pg=page(c,'warga',e);pg.wait_for_timeout(1500)
        chk(nama+': angka, peta, dan simulasi tetap tampil',pg.locator('#kpi .kpi').count()==4 and pg.locator('#map.leaflet-container').count()==1 and pg.inner_text('#iK')!='' and pg.evaluate("$('#intro').classList.contains('no3d')"))
        chk(nama+': tanpa galat halaman',not [x for x in e if 'PAGEERROR' in x]);pg.screenshot(path=OUT+'/k_no3d.png')
        if nama=='berkas gagal':pg.evaluate("go('junior')");pg.click('#play3d');pg.wait_for_timeout(400);chk('game: pesan jelas jika 3D gagal dimuat','Game belum bisa dimuat' in pg.inner_text('#toast'))
        b.close()
    b,c=ctx(pw,True);c.route('**/supabase.js',lambda r:r.abort());pg=c.new_page();pg.goto(f'http://localhost:{PORT}/index.html');pg.wait_for_timeout(500);chk('pustaka data gagal: ada tombol Muat ulang',pg.locator('#mati').is_visible());b.close()
    b,c=ctx(pw,True);c.route('**/leaflet*.js',lambda r:r.abort());e=[];pg=page(c,'warga',e);pg.evaluate(ISI);pg.evaluate("pin=null");pg.click('#lNext');pg.evaluate("setPin(-6.9,107.6,true,10)");pg.wait_for_timeout(300);chk('peta gagal dimuat: masih bisa melapor lewat GPS',pg.evaluate("pin.lat")==-6.9 and not [x for x in e if 'PAGEERROR' in x]);b.close()
def back(pw):
    b,c=ctx(pw,True);pg=page(c,'warga',errs);w=lambda:pg.wait_for_timeout(250);V=lambda:pg.evaluate("view")
    pg.click('nav [data-v=daftar]');pg.evaluate("scrollTo(0,900)");pg.click('nav [data-v=giat]');pg.go_back();w()
    chk('Back dari Kegiatan ke Laporan, posisi gulir kembali',V()=='daftar' and pg.evaluate("scrollY")>800)
    pg.evaluate("$$('#list .lap')[6].click()");w();chk('detail punya alamat sendiri','#laporan=SORA-' in pg.url)
    pg.go_back();w();chk('Back menutup detail, tetap di Laporan',pg.locator('#dd').is_hidden() and V()=='daftar' and pg.evaluate("scrollY")>800)
    pg.go_forward();w();chk('Forward membuka detail lagi',pg.locator('#dd').is_visible());pg.click('#ddX');w();chk('tombol Tutup: alamat kembali',pg.url.endswith('#daftar') and V()=='daftar')
    pg.go_back();w();chk('Back sekali lagi ke beranda',V()=='peta')
    pg.click('nav [data-v=lain]');w();pg.click('#dm [data-go=transparan]');w();chk('menu Lainnya membuka halaman',V()=='transparan' and pg.locator('#dm').is_hidden());pg.go_back();w();chk('Back dari Transparansi ke beranda',V()=='peta')
    pg.evaluate("ISI=>eval('('+ISI+')')()",ISI);pg.click('#lNext');w();pg.click('#lNext');w();chk('form sampai langkah 3',pg.evaluate("step")==2)
    pg.go_back();w();a=pg.evaluate("step");pg.click('#lBack');w();chk('Back dan Kembali mundur satu langkah, isi tetap ada',a==1 and pg.evaluate("step")==0 and pg.input_value('#lJudul')!='' and V()=='lapor')
    pg.click('#lNext');w();pg.click('#lNext');w();pg.click('#lNext');pg.wait_for_timeout(600);chk('setelah terkirim, nomor tetap tampil','SORA-' in pg.inner_text('#lDone'))
    pg.evaluate("ui()");chk('notifikasi masuk tidak menghapus layar nomor',pg.locator('#lDone').is_visible())
    pg.go_back();w();chk('Back setelah terkirim langsung ke beranda',V()=='peta')
    pg.evaluate("go('junior')");pg.click('#play3d');pg.wait_for_timeout(1500);ada=pg.locator('#gm').is_visible();pg.go_back();w();chk('Back keluar dari game, bukan dari situs',ada and pg.locator('#gm').is_hidden() and V()=='junior')
    pg.evaluate("go('giat')");pg.reload();pg.wait_for_timeout(1200);chk('muat ulang tetap di halaman yang sama',V()=='giat')
    pg.goto('about:blank');pg.goto(f'http://localhost:{PORT}/index.html?role=warga#laporan=SORA-000005');pg.wait_for_timeout(1500);chk('tautan laporan terbuka','SORA-000005' in pg.inner_text('#ddb'));pg.go_back();w();chk('Back dari tautan laporan ke beranda SORA',V()=='peta' and 'index.html' in pg.url and pg.locator('#dd').is_hidden());b.close()
    b,c=ctx(pw);pg=c.new_page();pg.goto(f'http://localhost:{PORT}/index.html?role=admin#admin');pg.wait_for_timeout(1500);chk('admin: muat ulang Panel admin',pg.evaluate("view")=='admin');b.close()
    b,c=ctx(pw);pg=c.new_page();pg.goto(f'http://localhost:{PORT}/index.html?role=warga#admin');pg.wait_for_timeout(1500);chk('warga: alamat Panel admin ditolak',pg.evaluate("view")=='peta');b.close()
def daftar(pw):
    for m in(True,False):
        b,c=ctx(pw,m);n='HP' if m else 'komputer';pg=page(c,'warga',errs);pg.evaluate("()=>{[...R.values()].slice(0,40).forEach((r,i)=>{if(i%3==0)r.foto_path='x.jpg'})}")
        pg.click('nav [data-v=daftar]');pg.wait_for_timeout(300);pg.screenshot(path=OUT+f'/k_daftar_{n}.png')
        chk(n+': 20 kartu pertama dengan foto kecil',pg.locator('#list .lap').count()==20 and pg.locator('#list .lapF img').count()>0)
        pg.click('#dLagi');chk(n+': tampilkan lagi',pg.locator('#list .lap').count()==34)
        pg.fill('#dQ','braga lampu');k=pg.locator('#list .lap').count();chk(n+': pencarian beberapa kata',0<k<34 and all('Braga' in t for t in pg.locator('#list .lap').all_inner_texts()))
        pg.fill('#dQ','');pg.select_option('#dSt','selesai');pg.select_option('#dKat','Jalan rusak');chk(n+': filter status dan jenis',pg.evaluate("saringDaftar().every(r=>r.status==='selesai'&&r.kategori==='Jalan rusak')"))
        pg.fill('#dQ','zzzz');chk(n+': pesan kosong','Tidak ada laporan yang cocok' in pg.inner_text('#list'));pg.click('#dReset');chk(n+': hapus filter',pg.locator('#list .lap').count()==20)
        chk(n+': tanpa gulir samping',pg.evaluate("document.documentElement.scrollWidth<=innerWidth"));b.close()
def form(pw):
    import tempfile;p=os.path.join(tempfile.mkdtemp(),'a.png');open(p,'wb').write(base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='));q=p+'.txt.png';open(q,'w').write('bukan gambar')
    b,c=ctx(pw,True);pg=page(c,'warga',errs);pg.click('nav [data-v=lapor]');pg.wait_for_timeout(200);pg.screenshot(path=OUT+'/k_form.png')
    chk('HP: tombol kamera dan galeri',pg.locator('#bKam').is_visible() and pg.locator('#bGal').is_visible())
    for t in('#bKam','#bGal'):
        with pg.expect_file_chooser() as f:pg.click(t)
        f.value.set_files(p);pg.wait_for_timeout(300);chk(t+': pratinjau tampil',pg.locator('#lPrev').is_visible() and pg.evaluate("!!fotoBlob"))
        if t=='#bKam':pg.click('#bFHapus');chk('hapus foto',pg.locator('#fPilih').is_visible() and pg.evaluate("fotoBlob===null"))
    pg.click('#bFHapus')
    with pg.expect_file_chooser() as f:pg.click('#bGal')
    f.value.set_files(q);pg.wait_for_timeout(300);chk('berkas rusak: pesan jelas, form tetap jalan','tidak bisa dibaca' in pg.inner_text('#fInfo') and pg.locator('#lNext').is_enabled())
    pg.set_viewport_size({'width':320,'height':640});pg.evaluate("besar(true)");chk('HP 320 huruf besar: muat',pg.evaluate("document.documentElement.scrollWidth<=innerWidth"));b.close()
    b,c=ctx(pw);pg=page(c,'warga',errs);pg.click('nav [data-v=lapor]');chk('komputer: hanya tombol pilih foto',pg.locator('#bKam').is_hidden());b.close()
if __name__=='__main__':
    srv=serve()
    try:
        with sync_playwright() as pw:
            for f in(sys.argv[1:] or ['antrean','tanpa3d','back','daftar','form']):globals()[f](pw)
    finally:srv.terminate()
    errs=[x for x in errs if 'QuotaExceededError: penuh' not in x] # galat yang sengaja dibuat pengujian
    if errs:print('GALAT',errs[:8])
    print(sum(res),'dari',len(res),'lolos');sys.exit(0 if all(res) and not errs else 1)
