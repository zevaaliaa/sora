'use strict';
const SB_URL='https://nadckwybdxwflkrtrtmb.supabase.co',SB_KEY='sb_publishable_P99aPbn_Wzq8jhCWH1E--g_GxhqqYa6';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ST={diajukan:['Diajukan','#d99a00'],ditinjau:['Sedang ditinjau','#e0821a'],terverifikasi:['Terverifikasi','#f26a1b'],ditugaskan:['Ditugaskan','#2f7bff'],dikerjakan:['Sedang dikerjakan','#7c4dd6'],menunggu_validasi:['Menunggu validasi','#0e8fa8'],selesai:['Selesai','#12a866'],ditolak:['Ditolak','#d6334f'],dibatalkan:['Dibatalkan','#8d857c'],dibuka_kembali:['Dibuka kembali','#c2185b']};
const CATS=['Sampah menumpuk','Jalan rusak','Lampu jalan mati','Saluran tersumbat','Fasilitas rusak','Lingkungan lainnya'];
// warna tiap jenis masalah, dipakai di peta kota, daftar laporan, dan tombol saringan
const KAT_WARNA={'Sampah menumpuk':'#e8590c','Jalan rusak':'#d6336c','Lampu jalan mati':'#f5b301','Saluran tersumbat':'#1c7ed6','Fasilitas rusak':'#7c4dd6','Lingkungan lainnya':'#12a866'};
const PROVS=['Aceh','Sumatera Utara','Sumatera Barat','Riau','Kepulauan Riau','Jambi','Sumatera Selatan','Kepulauan Bangka Belitung','Bengkulu','Lampung','DKI Jakarta','Banten','Jawa Barat','Jawa Tengah','DI Yogyakarta','Jawa Timur','Bali','Nusa Tenggara Barat','Nusa Tenggara Timur','Kalimantan Barat','Kalimantan Tengah','Kalimantan Selatan','Kalimantan Timur','Kalimantan Utara','Sulawesi Utara','Gorontalo','Sulawesi Tengah','Sulawesi Barat','Sulawesi Selatan','Sulawesi Tenggara','Maluku','Maluku Utara','Papua','Papua Barat','Papua Barat Daya','Papua Selatan','Papua Tengah','Papua Pegunungan'];
// dibaca sebelum Supabase menghapusnya dari alamat: tanda baru kembali dari Google atau tautan email
const BARU_MASUK=/[#&]access_token=/.test(location.hash),ALAMAT=location.origin+location.pathname.replace(/index\.html$/,'');
const HASH_AWAL=BARU_MASUK?'':location.hash;
const sb=supabase.createClient(SB_URL,SB_KEY);
let me=null,prof=null,R=new Map(),NT=[],view='peta',mineOnly=false,mapReady=false,EVS=[],PART=[],CNT={};
const isAdmin=()=>!!prof&&prof.role==='admin',isWorker=()=>!!prof&&prof.role==='petugas_lapangan',staff=()=>isAdmin()||isWorker();
const ACTIVE=['diajukan','ditinjau','terverifikasi','ditugaskan','dikerjakan','menunggu_validasi','dibuka_kembali'];
const PRI={rendah:['Prioritas rendah','#8d857c'],sedang:['Prioritas sedang','#d99a00'],tinggi:['Prioritas tinggi','#f26a1b'],kritis:['Prioritas kritis','#d6334f']};
const HOOK={};
const need=async p=>{const {data,error}=await p;if(error)throw error;return data};
const msg=e=>String(e&&e.message||e||'Terjadi kesalahan').replace(/^(LOGIN|BATAS): /,'');
let tt;function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,5000)}
const fdate=d=>new Date(d).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'});
const fotoUrl=p=>p?sb.storage.from('laporan').getPublicUrl(p).data.publicUrl:'';

// ---------- tampilan
const NAVV=['peta','lapor','daftar','giat'];
const VIEWS=$$('main>section').map(s=>s.id.slice(2));
function go(v,ganti){if(!VIEWS.includes(v))v='peta';if((v==='admin'||v==='smart')&&!isAdmin())v='peta';if(v==='tugas'&&!isWorker())v='peta';Riwayat.pindah(v,ganti);view=v;$$('main>section').forEach(s=>s.hidden=s.id!=='v-'+v);const nv=NAVV.includes(v)?v:'lain';$$('nav button').forEach(b=>b.dataset.v===nv?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 if(v==='peta'){initMap();setTimeout(()=>map&&map.invalidateSize(),50)}if(v==='lapor')gate();if(v==='daftar')renderList();if(v==='notif')renderNotif();if(HOOK[v])HOOK[v]();scrollTo(0,0)}
$$('nav button').forEach(b=>b.onclick=()=>b.dataset.v==='lain'?$('#dm').showModal():go(b.dataset.v));
$$('#dm [data-go]').forEach(b=>b.onclick=()=>{$('#dm').close();go(b.dataset.go)});$('#dmX').onclick=()=>$('#dm').close();
const besar=on=>{document.documentElement.classList.toggle('besar',on);$$('[data-besar]').forEach(b=>b.setAttribute('aria-pressed',on))};
$$('[data-besar]').forEach(b=>b.onclick=()=>{const on=!document.documentElement.classList.contains('besar');besar(on);try{localStorage.sb=on?1:''}catch(x){}});
try{if(localStorage.sb)besar(true)}catch(x){}
function ui(){tampilAkun();const n=NT.filter(x=>!x.dibaca).length;$('#bn').textContent=n;$('#bn').hidden=!n;$('#bAkun').classList.toggle('ada',!!me&&n>0);
 $('#mAdmin').hidden=!isAdmin();$('#mTugas').hidden=!isWorker();$('#mSmart').hidden=!isAdmin();$('#bPanel').hidden=!staff();$('#bPanelT').textContent=isAdmin()?'Panel admin':'Tugas saya';$('#bPanelL').textContent=isAdmin()?'ADMIN':'PETUGAS';
 if(view==='lapor'&&$('#lDone').hidden)gate();if((view==='admin'&&!isAdmin())||(view==='tugas'&&!isWorker()))go('peta');if(HOOK.refresh)HOOK.refresh()}

// ---------- akun di navbar
const PERAN={admin:'Admin',petugas_lapangan:'Petugas lapangan'};
const meta=()=>(me&&me.user_metadata)||{},namaku=()=>(prof&&prof.nama)||meta().full_name||meta().name||(me&&me.email||'').split('@')[0]||'Akun';
function isiFoto(el){const inisial=namaku().trim().split(/\s+/).slice(0,2).map(k=>k[0]).join('').toUpperCase(),u=String(meta().avatar_url||meta().picture||'');el.textContent=inisial;
 if(/^https:\/\//.test(u)){const i=new Image();i.alt='';i.referrerPolicy='no-referrer';i.onload=()=>el.replaceChildren(i);i.src=u}}
let akunKe;function tampilAkun(){const b=$('#bAkun'),kunci=me?me.id+namaku():'';if(kunci===akunKe)return;akunKe=kunci;b.classList.toggle('av',!!me);
 if(!me){menuAkun(false);b.textContent='Masuk';b.removeAttribute('aria-label');b.removeAttribute('aria-expanded');return}
 b.innerHTML='<span class="avF"></span>';b.setAttribute('aria-label','Menu akun '+namaku());b.setAttribute('aria-expanded','false');isiFoto(b.firstChild)}
function menuAkun(buka){$('#mAkun').hidden=!buka;if(me)$('#bAkun').setAttribute('aria-expanded',buka);if(buka)$('#mAkun button').focus({preventScroll:true})}
function profil(){$('#dpB').innerHTML=`<span class="avF"></span><h2 id="dpN">${esc(namaku())}</h2><p>${esc(me.email||'')}</p><div class="kv"><span>Peran</span><b>${PERAN[prof&&prof.role]||'Warga'}</b><span>Laporan saya</span><b>${[...R.values()].filter(r=>r.user_id===me.id).length}</b></div>`;isiFoto($('#dpB .avF'));$('#dp').showModal()}
async function keluar(){const {error}=await sb.auth.signOut({scope:'local'});toast(error?'Belum bisa keluar. Periksa internet Anda, lalu coba lagi.':'Anda sudah keluar.')}
const MENU={profil,laporan:()=>{$('#tMine').click();go('daftar')},giat:()=>go('giat'),bantuan:()=>{go('peta');$('#cara').scrollIntoView()},keluar};
$('#bAkun').onclick=()=>me?menuAkun($('#mAkun').hidden):bukaMasuk();
$('#bLogo').onclick=()=>go('peta');$('#dpX').onclick=()=>$('#dp').close();
$('#mAkun').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||'besar' in b.dataset)return;menuAkun(false);if(MENU[b.dataset.m])MENU[b.dataset.m]()});
document.addEventListener('click',e=>{if(!$('#mAkun').hidden&&!e.target.closest('.nbAkun'))menuAkun(false)});
document.addEventListener('keydown',e=>{if($('#mAkun').hidden)return;if(e.key==='Escape'){menuAkun(false);$('#bAkun').focus()}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const a=$$('#mAkun button').filter(b=>!b.hidden),i=a.indexOf(document.activeElement);a[(i+(e.key==='ArrowDown'?1:-1)+a.length)%a.length].focus()}});
$('#bBell').onclick=()=>go('notif');$('#bPanel').onclick=()=>go(isAdmin()?'admin':'tugas');document.addEventListener('click',e=>{const b=e.target.closest('[data-go2]');if(b)go(b.dataset.go2)});
document.addEventListener('click',e=>{if(e.target.closest('[data-login]'))bukaMasuk()});
$('#dlX').onclick=()=>$('#dl').close();$('#ddX').onclick=()=>$('#dd').close();$('#dcX').onclick=()=>$('#dc').close();$('#vX').onclick=()=>$('#dv').close();

// ---------- masuk
const diAplikasi=/FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|Bytedance|; wv\)/i.test(navigator.userAgent);
const pesanMasuk=t=>{$('#gMsg').textContent=t},bukaMasuk=()=>{pesanMasuk('');sibuk(false);if(!$('#dl').open)$('#dl').showModal()};
const sibuk=on=>{$('#bGoogle').disabled=on;$('#bGoogle span').textContent=on?'Membuka Google...':'Lanjutkan dengan Google'};
// kembali dengan tombol Back dari halaman Google: tombolnya harus bisa ditekan lagi
addEventListener('pageshow',e=>{if(e.persisted)sibuk(false)});
$('#bGoogle').onclick=async()=>{
 if(diAplikasi)return pesanMasuk('Google menolak login dari dalam aplikasi seperti Instagram atau TikTok. Buka situs ini di Chrome atau Safari.');
 if(!/^https?:$/.test(location.protocol))return pesanMasuk('Login hanya bisa dari alamat web, bukan dari berkas yang dibuka langsung.');
 pesanMasuk('');sibuk(true);const batal=t=>{sibuk(false);pesanMasuk(t)};
 const c=new AbortController(),tm=setTimeout(()=>c.abort(),10000);
 try{const r=await fetch(SB_URL+'/auth/v1/settings',{headers:{apikey:SB_KEY},signal:c.signal});if(!r.ok)return batal('Server login sedang bermasalah. Coba lagi sebentar.');const s=await r.json();if(s.external&&s.external.google===false)return batal('Login Google belum diaktifkan pengelola. Silakan pakai email.')}
 catch(x){return batal('Server login tidak bisa dihubungi. Periksa internet Anda, lalu coba lagi.')}finally{clearTimeout(tm)}
 try{sessionStorage.soraBalik=view}catch(x){}
 const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:ALAMAT,queryParams:{prompt:'select_account'}}});
 if(error)batal('Masuk dengan Google gagal. Coba lagi sebentar.')};
const GALAT=[[/access_denied.*(cancel|denied)|denied access/i,'Login dibatalkan. Silakan coba lagi.'],[/otp_expired|invalid or has expired/i,'Tautan masuk sudah kedaluwarsa atau sudah dipakai. Minta tautan baru.'],[/exchange external code/i,'Google menolak pengaturan login situs ini. Pengelola perlu memeriksa Client Secret Google di Supabase.'],[/saving new user/i,'Akun baru belum bisa disimpan di server. Hubungi pengelola.'],[/state/i,'Proses login terputus. Silakan coba lagi.']];
{const q=new URLSearchParams(location.search.slice(1)+'&'+location.hash.slice(1)),g=q.get('error_description')||q.get('error');if(g){const semua=[q.get('error'),q.get('error_code'),g].join(' '),k=GALAT.find(x=>x[0].test(semua));history.replaceState(null,'',location.pathname);bukaMasuk();pesanMasuk(k?k[1]:'Gagal masuk: '+g)}}
$('#mf').onsubmit=async e=>{e.preventDefault();const em=$('#mEmail').value.trim(),m=$('#mMsg');m.className='err';if(!/^\S+@\S+\.\S+$/.test(em))return m.textContent='Tulis alamat email yang benar, misalnya nama@email.com';
 m.className='';m.textContent='Mengirim tautan...';const {error}=await sb.auth.signInWithOtp({email:em,options:{emailRedirectTo:ALAMAT}});
 if(error){m.className='err';m.textContent=/rate|seconds/i.test(error.message)?'Terlalu sering meminta tautan. Tunggu satu menit, lalu coba lagi.':'Tautan belum bisa dikirim. Coba lagi sebentar.'}else{m.className='okm';m.textContent='Tautan sudah dikirim ke '+em+'. Buka email Anda dan ketuk tautannya.'}};
// Supabase mengirim SIGNED_IN lagi setiap tab dibuka kembali, jadi hanya pergantian akun yang diproses
let sesiKe,sambut=BARU_MASUK;
async function sesi(u){const id=u?u.id:null;me=u;if(id===sesiKe)return;sesiKe=id;prof=null;NT=[];unsubNotif();ui();if(!u)return;
 if($('#dl').open)$('#dl').close();if(sambut){sambut=false;toast('Berhasil masuk. Selamat datang!');let v;try{v=sessionStorage.soraBalik;delete sessionStorage.soraBalik}catch(x){}if(['lapor','daftar','giat'].includes(v))go(v)}
 let p=null;try{p=await need(sb.from('profiles').select('nama,role').eq('id',id).single())}catch(x){}
 if(sesiKe!==id)return;prof=p;Riwayat.lanjutStaf();subNotif();kirimAntre();await loadNotif()}
const siapHalaman=new Promise(r=>document.readyState==='loading'?addEventListener('DOMContentLoaded',r,{once:true}):r());
sb.auth.onAuthStateChange((ev,s)=>{setTimeout(async()=>{await siapHalaman;sesi(s&&s.user||null)},0)});

// ---------- data laporan dan peta langsung
const COLS='id,no,user_id,judul,kategori,deskripsi,status,prov,kota,jalan,lat_publik,lng_publik,foto_path,foto_selesai,dukungan,created_at,updated_at,prioritas,prioritas_saran,prioritas_skor,prioritas_alasan,deadline,duplikat_dari,reopen_count,selesai_at,terdampak';
let map,cluster,marks=new Map(),live;
function initMap(){if(mapReady)return;mapReady=true;if(typeof L==='undefined'){$('#map').innerHTML='<p class="card">Peta gagal dimuat. Periksa sambungan internet.</p>';return}
 map=L.map('map',{worldCopyJump:true}).setView([-2.5,118],5);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
 cluster=L.markerClusterGroup?L.markerClusterGroup({showCoverageOnHover:false,maxClusterRadius:50}):L.layerGroup();map.addLayer(cluster);drawMarks()}
function icon(r){const c=ST[r.status][1],on=ACTIVE.includes(r.status);return L.divIcon({className:'',html:`<div class="pw ${on?'on':''}" style="--c:${c}"><b class="pin" style="background:${c}"></b></div>`,iconSize:[28,28],iconAnchor:[14,28]})}
function passes(r){const s=$('#fStatus').value,k=$('#fKat').value;return (!s||r.status===s)&&(!k||r.kategori===k)}
function drawMarks(){
  if(!map)return;
  cluster.clearLayers();marks.clear();R.forEach
  (r=>{if(r.lat_publik==null||!passes(r))
    return;const m=L.marker([r.lat_publik,r.lng_publik],
    {icon:icon(r),title:r.judul,alt:r.judul}).on('click',
      ()=>openDetail(r.id));marks.set(r.id,m);cluster.addLayer(m)})}
function stats(){const a=[...R.values()],ak=a.filter(r=>ACTIVE.includes(r.status)).length,sl=a.filter(r=>r.status==='selesai'),avg=sl.length?sl.reduce((t,r)=>t+(new Date(r.updated_at)-new Date(r.created_at)),0)/sl.length/864e5:null;
 $('#kpi').innerHTML=[['Total laporan',a.length],['Sedang diproses',ak],['Selesai',sl.length],['Rata-rata waktu selesai',avg==null?'-':(avg<1?'< 1 hari':Math.round(avg*10)/10+' hari')]].map(k=>`<div class="card kpi"><b>${k[1]}</b>${k[0]}</div>`).join('')}
async function loadReports(){try{(await need(sb.from('reports').select(COLS).order('created_at',{ascending:false}).limit(1000))).forEach(r=>R.set(r.id,r))}catch(e){toast('Data belum bisa dimuat: '+msg(e))}dataSiap=true;stats();drawMarks();renderList();const h=HASH_AWAL.match(/laporan=(SORA-\d+)/);if(h)openByNo(h[1])}
function upsert(r,baru){R.set(r.id,r);stats();if(map){const o=marks.get(r.id);if(o)cluster.removeLayer(o);if(r.lat_publik!=null&&passes(r)){const m=L.marker([r.lat_publik,r.lng_publik],{icon:icon(r),title:r.judul}).on('click',()=>openDetail(r.id));marks.set(r.id,m);cluster.addLayer(m)}}
 if(baru)toast('Laporan baru masuk: '+r.judul);if(view==='daftar')renderList();if(HOOK.refresh)HOOK.refresh()}
live=sb.channel('reports-live').on('postgres_changes',{event:'*',schema:'public',table:'reports'},p=>{if(p.eventType==='DELETE'){const id=p.old.id;R.delete(id);const o=marks.get(id);if(o&&cluster)cluster.removeLayer(o);stats();if(view==='daftar')renderList()}else upsert(p.new,p.eventType==='INSERT')}).subscribe();
Object.entries(ST).forEach(([k,v])=>{$('#fStatus').add(new Option(v[0],k));$('#dSt').add(new Option(v[0],k))});CATS.forEach(c=>{$('#fKat').add(new Option(c,c));$('#dKat').add(new Option(c,c))});$('#fStatus').onchange=$('#fKat').onchange=drawMarks;
async function geocode(q){try{const j=await (await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=id&limit=1&accept-language=id&q='+encodeURIComponent(q))).json();return j[0]?[+j[0].lat,+j[0].lon]:null}catch{return null}}
$('#bCari').onclick=async()=>{const q=$('#qAlamat').value.trim();if(!q)return;const c=await geocode(q);c?map&&map.flyTo(c,13):toast('Tempat tidak ditemukan.')};
$('#qAlamat').onkeydown=e=>{if(e.key==='Enter')$('#bCari').click()};
const GEOERR={1:'Izin lokasi ditolak. Ketuk ikon gembok di samping alamat web, izinkan Lokasi, lalu muat ulang halaman.',2:'Lokasi tidak ditemukan. Nyalakan layanan lokasi di perangkat Anda.',3:'Mencari lokasi terlalu lama. Coba lagi.'};
function locate(ok){if(!navigator.geolocation)return toast('Perangkat tidak mendukung lokasi.');toast('Mencari lokasi Anda...');navigator.geolocation.getCurrentPosition(p=>ok(p.coords),e=>toast(GEOERR[e.code]||'Lokasi gagal diambil.'),{enableHighAccuracy:true,timeout:20000,maximumAge:30000})}
$('#bGps').onclick=()=>locate(c=>map&&map.flyTo([c.latitude,c.longitude],15));
async function openByNo(no){let r=[...R.values()].find(x=>x.no===no);if(!r){try{r=await need(sb.from('reports').select(COLS).eq('no',no).maybeSingle());if(r)R.set(r.id,r)}catch(e){}}r?openDetail(r.id):toast('Nomor laporan tidak ditemukan.')}
$('#bNo').onclick=()=>{const v=$('#qNo').value.trim().toUpperCase();if(/^SORA-\d{6}$/.test(v))openByNo(v);else toast('Format nomor: SORA-000001')};

// ---------- daftar laporan
const KIKON={'Sampah menumpuk':'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>','Jalan rusak':'<path d="M8 3 4 21M16 3l4 18M12 4v3M12 11v3M12 18v3"/>','Lampu jalan mati':'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1 2 1 2h6s0-1 1-2a6 6 0 0 0-4-10Z"/>','Saluran tersumbat':'<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11Z"/>','Fasilitas rusak':'<path d="M4 10h16M4 14h16M6 14v6M18 14v6M6 10V6M18 10V6"/>','Lingkungan lainnya':'<path d="M5 19C5 10 10 5 20 4c0 10-5 15-13 14M5 20c2-5 5-8 9-10"/>'};
const ikonKat=k=>`<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${KIKON[k]||KIKON['Lingkungan lainnya']}</svg>`;
const lalu=d=>{const m=Math.max(0,Math.floor((Date.now()-new Date(d))/6e4));return m<1?'baru saja':m<60?m+' menit lalu':m<1440?Math.floor(m/60)+' jam lalu':m<43200?Math.floor(m/1440)+' hari lalu':new Date(d).toLocaleDateString('id-ID',{dateStyle:'medium'})};
function card(r){const s=ST[r.status],f=r.foto_path||r.foto_selesai,p=ACTIVE.includes(r.status)&&['tinggi','kritis'].includes(r.prioritas);
 return `<button class="item card lap" data-id="${r.id}"><span class="lapF" style="--k:${KAT_WARNA[r.kategori]||'#1c7ed6'}">${ikonKat(r.kategori)}${f?`<img src="${esc(fotoUrl(f))}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`:''}</span><span class="lapT"><span class="lapS"><i style="background:${s[1]}"></i>${s[0]}${p?`<em>${PRI[r.prioritas][0]}</em>`:''}</span><b class="lapJ">${esc(r.judul)}</b><small>${esc([r.jalan,r.kota].filter(Boolean).join(', '))}</small><small>${lalu(r.created_at)} &middot; ${r.dukungan||0} dukungan &middot; ${esc(r.no)}</small></span></button>`}
const PER=20;let tampil=PER;
function saringDaftar(){const kata=$('#dQ').value.toLowerCase().split(/\s+/).filter(Boolean),st=$('#dSt').value,k=$('#dKat').value,u=$('#dUrut').value,w=r=>new Date(r.created_at);
 return [...R.values()].filter(r=>(!mineOnly||(me&&r.user_id===me.id))&&(!st||(st==='aktif'?ACTIVE.includes(r.status):r.status===st))&&(!k||r.kategori===k)&&(!kata.length||(t=>kata.every(x=>t.includes(x)))([r.no,r.judul,r.kategori,r.jalan,r.kota,r.prov].join(' ').toLowerCase())))
  .sort((a,b)=>u==='lama'?w(a)-w(b):u==='dukung'?(b.dukungan||0)-(a.dukungan||0)||w(b)-w(a):w(b)-w(a))}
let dataSiap=false;
function renderList(){const a=saringDaftar(),aktif=$('#dQ').value.trim()||$('#dSt').value||$('#dKat').value;$('#tAll').setAttribute('aria-pressed',!mineOnly);$('#tMine').setAttribute('aria-pressed',mineOnly);
 $('#dInfo').textContent=!dataSiap?'Memuat laporan...':a.length?a.length+' laporan'+(aktif?' cocok':''):'';if(!dataSiap){$('#list').innerHTML='';return}
 $('#list').innerHTML=a.slice(0,tampil).map(card).join('')+(a.length>tampil?`<button class="big" id="dLagi" style="margin-top:12px">Tampilkan ${Math.min(PER,a.length-tampil)} laporan lagi</button>`:'')
  ||(mineOnly&&!me?'<div class="card kosong"><p>Masuk dulu untuk melihat laporan Anda.</p><button class="a" data-login>Masuk</button></div>':aktif?'<div class="card kosong"><p>Tidak ada laporan yang cocok.</p><button id="dReset">Hapus pencarian dan filter</button></div>':`<div class="card kosong"><p>${mineOnly?'Anda belum pernah melapor.':'Belum ada laporan.'}</p><button class="a" data-go2="lapor">Buat laporan</button></div>`)}
const ulangDaftar=()=>{tampil=PER;renderList()};
$('#dQ').oninput=$('#dSt').onchange=$('#dKat').onchange=$('#dUrut').onchange=ulangDaftar;
$('#list').addEventListener('click',e=>{if(e.target.id==='dLagi'){const n=tampil;tampil+=PER;renderList();const b=$$('#list .lap')[n];if(b)b.focus({preventScroll:true})}if(e.target.id==='dReset'){$('#dQ').value=$('#dSt').value=$('#dKat').value='';ulangDaftar()}});
$('#tAll').onclick=()=>{mineOnly=false;$('#tAll').className='p';$('#tMine').className='';ulangDaftar()};$('#tMine').onclick=()=>{mineOnly=true;$('#tMine').className='p';$('#tAll').className='';ulangDaftar()};
document.addEventListener('click',e=>{const b=e.target.closest('.item[data-id]');if(b)openDetail(b.dataset.id)});

// ---------- foto
async function shrink(file){const b=await createImageBitmap(file),k=Math.min(1,1280/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/jpeg',.8))}
let fotoBlob=null,fotoPath=null,fotoKe=0;
function pasangFoto(b){fotoBlob=b;fotoPath=null;const i=$('#lPrev');if(i.src)URL.revokeObjectURL(i.src);if(b)i.src=URL.createObjectURL(b);else i.removeAttribute('src');i.hidden=!b;$('#fAda').hidden=!b;$('#fPilih').hidden=!!b}
async function ambilFoto(e){const f=e.target.files[0];e.target.value='';if(!f)return;const ke=++fotoKe,info=$('#fInfo');info.className='';if(f.type&&!f.type.startsWith('image/')){info.className='err';return info.textContent='Pilih file gambar.'}
 info.textContent='Memproses foto...';$('#lNext').disabled=true;try{const b=await shrink(f);if(ke!==fotoKe)return;if(!b)throw 0;pasangFoto(b);info.textContent=''}catch(x){if(ke===fotoKe){info.className='err';info.textContent='Foto tidak bisa dibaca. Coba foto lain.'}}finally{if(ke===fotoKe)$('#lNext').disabled=false}}
$('#lFoto').onchange=$('#lKam').onchange=ambilFoto;$('#bKam').onclick=()=>$('#lKam').click();$('#bGal').onclick=$('#bFGanti').onclick=()=>$('#lFoto').click();
$('#bFHapus').onclick=()=>{fotoKe++;pasangFoto(null);$('#bGal').focus()};
if(!matchMedia('(any-pointer:coarse)').matches){$('#bKam').hidden=true;$('#bGal span').textContent='Pilih foto dari komputer'}

// ---------- buat laporan (3 langkah)
CATS.forEach(c=>$('#lKat').add(new Option(c,c)));PROVS.forEach(p=>{const o=document.createElement('option');o.value=p;$('#dlProv').append(o)});
let step=0,pmap,pmark,pin=null,userKat=false;
function gate(){updAntre();$('#lGate').hidden=!!me;$('#lf').hidden=!me;$('#lDone').hidden=true;if(me&&!$('#lJudul').value){try{const d=JSON.parse(localStorage.sd||'null');if(d){$('#lKat').value=d.k;$('#lJudul').value=d.j;$('#lDesk').value=d.d}}catch(x){}}}
const KW=[['Sampah menumpuk','sampah|tumpuk'],['Jalan rusak','jalan|lubang|aspal'],['Lampu jalan mati','lampu|gelap'],['Saluran tersumbat','selokan|got|banjir|genang|saluran'],['Fasilitas rusak','taman|bangku|halte|fasilitas']];
function rec(){const x=($('#lJudul').value+' '+$('#lDesk').value).toLowerCase(),m=KW.map(k=>[k[0],(x.match(new RegExp(k[1],'g'))||[]).length]).sort((a,b)=>b[1]-a[1])[0];if(m&&m[1]&&!userKat){$('#lKat').value=m[0];$('#lRec').textContent='Jenis masalah disarankan: '+m[0]}try{localStorage.sd=JSON.stringify({k:$('#lKat').value,j:$('#lJudul').value,d:$('#lDesk').value})}catch(e){}}
$('#lKat').onchange=()=>{userKat=true;$('#lRec').textContent=''};$('#lJudul').oninput=$('#lDesk').oninput=rec;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(SR){$('#bMic').hidden=false;$('#bMic').onclick=()=>{try{const s=new SR();s.lang='id-ID';s.onresult=e=>{$('#lDesk').value=($('#lDesk').value+' '+e.results[0][0].transcript).trim();rec()};s.start();toast('Silakan bicara')}catch(e){toast('Suara tidak tersedia.')}}}
function showStep(n,riw){const maju=n>step;step=n;if(!riw)Riwayat.langkah(n,maju);if(maju&&$('#lf').getBoundingClientRect().top<0)$('#lf').scrollIntoView();$$('#lf fieldset').forEach(f=>f.hidden=+f.dataset.s!==n);$$('.steps i').forEach((i,k)=>i.classList.toggle('on',k<=n));$('#lh').textContent=['Langkah 1 dari 3: Foto dan cerita','Langkah 2 dari 3: Lokasi masalah','Langkah 3 dari 3: Periksa dan kirim'][n];$('#lBack').hidden=!n;$('#lNext').textContent=n<2?'Lanjut':'Kirim laporan';$('#lErr').textContent='';
 if(n===1)initPMap();if(n===2)$('#lSum').innerHTML=`<p><b>${esc($('#lKat').value)}</b><br>${esc($('#lJudul').value)}</p><p>${esc($('#lDesk').value)}</p>${fotoBlob?'<p><small>Foto terlampir.</small></p>':'<p><small>Tanpa foto.</small></p>'}<p>${esc([$('#aJalan').value,$('#aRt').value&&'RT/RW '+$('#aRt').value,$('#aKec').value,$('#aKota').value,$('#aProv').value].filter(Boolean).join(', '))}${$('#aPat').value?'<br>Patokan: '+esc($('#aPat').value):''}</p>`}
function initPMap(){if(typeof L==='undefined'){$('#pmap').innerHTML='<p class="card">Peta gagal dimuat. Tekan Gunakan lokasi saya, lalu isi alamat di bawah.</p>';return}if(!pmap){pmap=L.map('pmap').setView([-2.5,118],5);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(pmap);pmap.on('click',e=>setPin(e.latlng.lat,e.latlng.lng,false))}setTimeout(()=>pmap.invalidateSize(),60)}
async function setPin(lat,lng,fly,acc){pin={lat,lng,acc:acc||null};if(!pmap){}else if(!pmark){pmark=L.marker([lat,lng],{draggable:true}).addTo(pmap);pmark.on('dragend',()=>{const p=pmark.getLatLng();setPin(p.lat,p.lng,false)})}else pmark.setLatLng([lat,lng]);if(fly&&pmap)pmap.flyTo([lat,lng],17);
 $('#pInfo').innerHTML=`<small>Pin: ${lat.toFixed(5)}, ${lng.toFixed(5)}${acc?` (akurasi sekitar ${Math.round(acc)} m)`:''}. Mencari alamat...</small>`;
 try{const a=(await (await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&accept-language=id&zoom=18&lat=${lat}&lon=${lng}`)).json()).address||{};const set=(id,v)=>{const e=$(id);if(v&&(!e.value||e.dataset.auto)){e.value=v;e.dataset.auto=1}};
  set('#aProv',a.state);set('#aKota',a.city||a.town||a.municipality||a.regency||a.county);set('#aKec',[a.village||a.suburb||a.neighbourhood,a.city_district||a.subdistrict].filter(Boolean).join(', '));set('#aJalan',a.road||a.pedestrian||a.residential);
  $('#pInfo').innerHTML=`<small class="okm">Lokasi terkunci. Alamat terisi otomatis, periksa dan lengkapi bila perlu.</small>`}catch(e){$('#pInfo').innerHTML='<small>Lokasi terkunci. Alamat belum bisa dibaca otomatis, silakan isi sendiri.</small>'}}
$$('#lf [id^=a]').forEach(e=>e.addEventListener('input',()=>delete e.dataset.auto));
$('#pGps').onclick=()=>locate(c=>setPin(c.latitude,c.longitude,true,c.accuracy));
$('#pCari').onclick=async()=>{const q=$('#pQ').value.trim();if(!q)return;const c=await geocode(q);c?(pmap&&pmap.flyTo(c,16),setPin(c[0],c[1],false)):toast('Tempat tidak ditemukan.')};
$('#lBack').onclick=()=>{if(!Riwayat.mundur())showStep(step-1)};
$('#lf').onsubmit=async e=>{e.preventDefault();const er=$('#lErr');er.textContent='';
 if(step===0){if($('#lJudul').value.trim().length<5)return er.textContent='Judul minimal 5 huruf.';if($('#lDesk').value.trim().length<10)return er.textContent='Ceritakan masalahnya, minimal 10 huruf.';return showStep(1)}
 if(step===1){if(!pin)return er.textContent='Tandai lokasi dulu: ketuk peta atau tekan Gunakan lokasi saya.';if($('#aProv').value.trim().length<3||$('#aKota').value.trim().length<3||$('#aJalan').value.trim().length<3)return er.textContent='Isi provinsi, kota atau kabupaten, dan nama jalan.';return showStep(2)}
 await kirim(false)};
const isNet=x=>!navigator.onLine||/failed to fetch|networkerror|load failed|network request failed/i.test(String(x&&x.message||x));
async function tarik(id){try{const u=await need(sb.from('reports').select(COLS).eq('id',id).single());R.set(u.id,u);upsert(u,false)}catch(e){}}
async function kirim(paksa){const er=$('#lErr'),b=$('#lNext');b.disabled=true;b.textContent='Mengirim...';
 const args={p_judul:$('#lJudul').value,p_kategori:$('#lKat').value,p_deskripsi:$('#lDesk').value,p_prov:$('#aProv').value,p_kota:$('#aKota').value,p_kec:$('#aKec').value,p_jalan:$('#aJalan').value,p_rt:$('#aRt').value,p_patokan:$('#aPat').value,p_lat:pin.lat,p_lng:pin.lng,p_akurasi:pin.acc,p_terdampak:+$('#lTer').value||null};
 const reset=()=>{try{localStorage.removeItem('sd')}catch(x){}$('#lf').reset();$$('#lf input').forEach(i=>delete i.dataset.auto);pasangFoto(null);$('#fInfo').textContent='';pin=null;if(pmark){pmark.remove();pmark=null}userKat=false;$('#lRec').textContent='';Riwayat.selesaiForm();showStep(0,true);$('#lf').hidden=true};
 try{if(fotoBlob&&!fotoPath){const p=me.id+'/'+crypto.randomUUID()+'.jpg',u=await sb.storage.from('laporan').upload(p,fotoBlob,{contentType:'image/jpeg'});if(u.error)throw u.error;fotoPath=p}
  const r=await need(sb.rpc('buat_laporan',{...args,p_foto:fotoPath,p_paksa:paksa}));
  if(r.duplikat){er.innerHTML=`Laporan serupa sudah ada di sekitar sini (nomor ${esc(r.no)}). Sebaiknya dukung laporan itu agar tidak dobel. <div class="row" style="margin-top:8px"><button type="button" id="bDup">Lihat laporan itu</button><button type="button" id="bPaksa">Tetap kirim laporan saya</button></div>`;$('#bDup').onclick=()=>openByNo(r.no);$('#bPaksa').onclick=()=>kirim(true);return}
  tarik(r.id);reset();const d=$('#lDone');d.hidden=false;d.innerHTML=`<h2>Laporan terkirim</h2><p>Nomor pelacakan Anda:</p><h1>${esc(r.no)}</h1><p>Simpan nomor ini. Admin akan meninjau laporan Anda, dan Anda mendapat kabar setiap ada perkembangan. Titiknya sudah muncul di peta.</p><div class="row"><button class="a" id="dMap">Lihat di peta</button><button id="dNew">Buat laporan lain</button></div>`;
  $('#dMap').onclick=()=>{go('peta');const x=[...R.values()].find(z=>z.no===r.no);x&&map&&x.lat_publik!=null&&map.flyTo([x.lat_publik,x.lng_publik],16)};$('#dNew').onclick=()=>{gate();d.hidden=true;$('#lf').hidden=false}}
 catch(x){if(!isNet(x))er.textContent=msg(x);
  else if(await simpanLaporan({id:crypto.randomUUID(),uid:me&&me.id,p:args,foto:fotoPath?null:fotoBlob,path:fotoPath,t:Date.now()})){reset();updAntre();const d=$('#lDone');d.hidden=false;d.innerHTML='<h2>Tersimpan di perangkat</h2><p>Internet sedang terputus. Laporan Anda sudah tersimpan di perangkat ini dan akan dikirim otomatis saat situs ini dibuka dan internet kembali.</p>'}
  else er.textContent='Laporan BELUM terkirim dan belum bisa disimpan karena penyimpanan perangkat penuh. Jangan tutup halaman ini. Coba lagi saat internet kembali, atau hapus fotonya lalu kirim ulang.'}
 finally{b.disabled=false;b.textContent=step===2?'Kirim laporan':'Lanjut'}}

// ---------- notifikasi
let nch;async function loadNotif(){const id=me&&me.id;let a=[];try{a=await need(sb.from('notifications').select('*').eq('user_id',id).order('created_at',{ascending:false}).limit(40))}catch(e){}if(sesiKe===id){NT=a;ui()}}
function subNotif(){unsubNotif();nch=sb.channel('n-'+me.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:'user_id=eq.'+me.id},p=>{NT.unshift(p.new);ui();toast(p.new.pesan);if(view==='notif')renderNotif()}).subscribe()}
function unsubNotif(){if(nch){sb.removeChannel(nch);nch=null}}
function renderNotif(){$('#nlist').innerHTML=NT.map(n=>`<div class="card" style="margin-top:10px;${n.dibaca?'':'border-left:6px solid var(--ac)'}">${esc(n.pesan)}<br><small>${fdate(n.created_at)}</small></div>`).join('')||'<p class="card">Belum ada notifikasi.</p>'}
$('#bRead').onclick=async()=>{try{await need(sb.from('notifications').update({dibaca:true}).eq('user_id',me.id).eq('dibaca',false));NT.forEach(n=>n.dibaca=true);ui();renderNotif()}catch(e){toast(msg(e))}};

