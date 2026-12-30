'use strict';
// Laporan yang belum terkirim disimpan di IndexedDB, dan baru dihapus setelah server menerimanya atau pemiliknya menghapusnya.
let AN=[],anDb;const antre=()=>AN;
const bukaDb=()=>anDb=anDb||new Promise((ok,gagal)=>{const q=indexedDB.open('sora',1);q.onupgradeneeded=()=>q.result.createObjectStore('antrean',{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onerror=()=>gagal(q.error);q.onblocked=()=>gagal(new Error('terkunci'))}).catch(e=>{anDb=null;throw e});
const dbAntre=async(mode,f)=>{const db=await bukaDb();return new Promise((ok,gagal)=>{const t=db.transaction('antrean',mode),q=f(t.objectStore('antrean'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>gagal(t.error||new Error('gagal'))})};
const milikku=it=>!it.uid||!!me&&it.uid===me.id;
async function simpanLaporan(it){try{await dbAntre('readwrite',s=>s.put(it));AN=AN.filter(x=>x.id!==it.id).concat(it);return true}catch(e){console.error(e);return false}}
async function hapusLaporan(id){await dbAntre('readwrite',s=>s.delete(id));AN=AN.filter(x=>x.id!==id)}
async function muatAntre(){
 try{AN=(await dbAntre('readonly',s=>s.getAll())).sort((a,b)=>a.t-b.t)}catch(e){console.error(e)}
 // pindahkan antrean versi lama dari localStorage
 try{const lama=JSON.parse(localStorage.soraAntre||'[]');let semua=true;for(const x of lama){const it={id:'lama-'+x.t,uid:null,p:x.p,foto:x.foto?await (await fetch(x.foto)).blob():null,t:x.t};if(!AN.some(a=>a.id===it.id)&&!await simpanLaporan(it))semua=false}if(semua)localStorage.removeItem('soraAntre')}catch(e){console.error(e)}
 updAntre();kirimAntre()}
function updAntre(){const a=AN.filter(milikku),lain=AN.length-a.length,q=$('#lQueue');q.hidden=!a.length&&!lain;
 q.innerHTML=(a.length?`<b>${a.length} laporan belum terkirim</b><br><small>Tersimpan di perangkat ini. Dikirim otomatis saat situs dibuka dan internet tersedia.</small><div class="antL">${a.map(x=>`<div><b>${esc(x.p.p_judul)}</b>${x.galat?`<p class="err">Ditolak server: ${esc(x.galat)}</p>`:'<p><small>Menunggu internet.</small></p>'}<button type="button" data-buang="${esc(x.id)}">Hapus</button></div>`).join('')}</div><button type="button" class="a" id="bAntre">Kirim sekarang</button>`:'')
 +(lain?`<p><small>${lain} laporan dari akun lain masih tersimpan. Masuk dengan akun itu untuk mengirimnya.</small></p>`:'')}
$('#lQueue').onclick=async e=>{const b=e.target;if(b.id==='bAntre'){if(!me)return bukaMasuk();if(!navigator.onLine)return toast('Internet belum tersedia.');b.disabled=true;await kirimAntre(true);updAntre()}
 if(b.dataset.buang){if(b.dataset.yakin){try{await hapusLaporan(b.dataset.buang)}catch(x){toast('Belum bisa dihapus. Coba lagi.')}updAntre()}else{b.dataset.yakin=1;b.textContent='Ketuk lagi untuk menghapus'}}};
async function kirimSatu(it){
 if(it.foto&&!it.path){const p=me.id+'/'+crypto.randomUUID()+'.jpg',u=await sb.storage.from('laporan').upload(p,it.foto,{contentType:'image/jpeg'});if(u.error)throw u.error;it.path=p;await simpanLaporan(it)}
 const arg={...it.p,p_foto:it.path||null};let r=await need(sb.rpc('buat_laporan',{...arg,p_paksa:false}));
 if(r.duplikat){ // bisa jadi laporan ini sendiri, yang sudah sampai sebelum koneksi putus
  let d=null;try{d=await need(sb.from('reports').select('id,no,user_id,judul,created_at').eq('no',r.no).maybeSingle())}catch(e){if(isNet(e))throw e}
  if(d&&d.user_id===me.id&&d.judul.trim()===it.p.p_judul.trim()&&new Date(d.created_at)>=it.t-3e5)return d;
  r=await need(sb.rpc('buat_laporan',{...arg,p_paksa:true}))}
 return r}
async function kirimAntre(paksa){if(!me||!navigator.onLine||!AN.some(milikku)||kirimAntre.j)return;kirimAntre.j=1;let n=0,tolak=0;const uid=me.id;
 const jalan=async()=>{for(const it of AN.filter(milikku)){if(!me||me.id!==uid)break;if(it.galat&&!it.batas&&paksa!==true)continue; // ditolak karena isinya: jangan dicoba terus
  try{if(!(await dbAntre('readonly',s=>s.get(it.id)))){AN=AN.filter(x=>x!==it);continue}const r=await kirimSatu(it);await hapusLaporan(it.id);n++;tarik(r.id)}
  catch(e){if(isNet(e))break;tolak++;it.galat=msg(e);it.batas=/^BATAS/.test(e&&e.message||'');await simpanLaporan(it);if(it.batas)break}}};
 try{await (navigator.locks?navigator.locks.request('sora-antrean',jalan):jalan())}catch(e){console.error(e)}finally{kirimAntre.j=0}
 updAntre();if(n)toast(n+' laporan tersimpan berhasil terkirim.'+(tolak?' Sisanya masih tersimpan.':''));else if(tolak)toast('Laporan belum diterima server. Laporan tetap tersimpan, lihat halaman Lapor.')}
addEventListener('online',()=>kirimAntre());
setInterval(()=>kirimAntre(),6e5);
