'use strict';
// Riwayat browser: tombol Back kembali ke halaman, dialog, atau langkah form sebelumnya, bukan keluar dari situs.
// Isi history.state: v halaman, dlg jumlah dialog terbuka, no nomor laporan, s langkah form, n dibuat dari langkah sebelumnya, game, y posisi gulir.
const Riwayat=(()=>{
 const TUMPUK=[],STAF=['admin','smart','tugas'];let siap=false,balik=false,diam=false,tuju=null;
 const JUDUL={lapor:'Buat laporan',daftar:'Daftar laporan',giat:'Kegiatan komunitas',transparan:'Transparansi dan dampak',junior:'SORA Junior',notif:'Notifikasi',admin:'Panel admin',smart:'Smart SORA',tugas:'Tugas saya'},AWAL=document.title;
 const st=()=>history.state||{},url=s=>location.pathname+location.search+(s.no?'#laporan='+s.no:s.v&&s.v!=='peta'?'#'+s.v:'');
 const ganti=s=>history.replaceState(s,'',url(s)),dorong=s=>{history.replaceState({...st(),y:scrollY},'');history.pushState(s,'',url(s))};
 function pindah(v,g){document.title=JUDUL[v]?JUDUL[v]+' | SORA':AWAL;if(!siap||balik)return;const s=st(),baru={v};if(v==='lapor'&&step)baru.s=step;
  if(s.v===v&&!s.dlg&&!s.game)return;(g||s.dlg||s.game)?ganti(baru):dorong(baru)}
 function langkah(n,maju){if(!siap||view!=='lapor')return;const s=st();if(maju)dorong({v:'lapor',s:n,n:(s.n||0)+1});else ganti({...s,s:n,n:0})}
 const mundur=()=>{if(st().n&&!st().dlg){history.back();return true}return false};
 // setelah laporan terkirim, langkah form yang sudah lewat tidak perlu dilalui lagi
 function selesaiForm(){const s=st();if(s.v==='lapor'&&s.n)history.go(-s.n);else if(s.v==='lapor')ganti({v:'lapor'})}
 const laporan=no=>{if(st().dlg)ganti({...st(),no})};
 const game=()=>{if(!st().game)dorong({v:'junior',game:1})},keluarGame=()=>{if(st().game){history.back();return true}return false};
 function lanjutStaf(){const v=tuju;tuju=null;if(v&&view==='peta'&&!TUMPUK.length)go(v,true)}
 $$('dialog').forEach(d=>{if(d.open)TUMPUK.push(d);const buka=d.showModal.bind(d);
  d.showModal=()=>{if(d.open)return;buka();TUMPUK.push(d);if(siap&&!diam){const s={...st(),dlg:TUMPUK.length};delete s.no;dorong(s)}};
  d.addEventListener('close',()=>{const i=TUMPUK.indexOf(d);if(i<0||d.open)return;TUMPUK.splice(i,1);const lebih=(st().dlg||0)-TUMPUK.length;if(siap&&lebih>0)history.go(-lebih)})});
 addEventListener('popstate',()=>{if(!siap)return;let s=history.state;
  if(!s){ // alamat diubah langsung, atau Supabase membersihkan token dari alamat
   const h=location.hash.slice(1),m=h.match(/^laporan=(SORA-\d+)$/);ganti({v:view});if(m)openByNo(m[1]);else if(VIEWS.includes(h))go(h);return}
  const buka=s.dlg||0;while(TUMPUK.length>buka)TUMPUK.pop().close();
  if(!s.game&&!$('#gm').hidden)tutupGame();
  balik=true;try{if(s.v!==view){go(s.v);if(view!==s.v){s={v:view};ganti(s)}scrollTo(0,s.y||0)}
   if(s.v==='lapor'&&$('#lDone').hidden){const n=s.s&&($('#lJudul').value.trim().length<5||s.s>1&&!pin)?0:s.s||0;if(n!==step)showStep(n,true)}}finally{balik=false}
  if(buka>TUMPUK.length||s.game&&$('#gm').hidden){ // tombol Forward ke detail laporan: buka lagi pada alamat yang sama
   if(s.no&&buka===1){diam=true;openByNo(s.no);diam=false;if(TUMPUK.length)return}
   s={...s};delete s.dlg;delete s.no;delete s.game;ganti(s)}});
 function mulai(){try{history.scrollRestoration='manual'}catch(e){}const h=HASH_AWAL.slice(1),v=VIEWS.includes(h)?h:'peta';siap=true;
  // token login masih dibaca Supabase dari alamat, jadi alamatnya jangan disentuh dulu
  if(BARU_MASUK)history.replaceState({v:'peta'},'');else ganti({v:'peta'});
  if(TUMPUK.length){dorong({v:'peta',dlg:TUMPUK.length});return}
  if(STAF.includes(v))tuju=v;else if(v!=='peta')go(v,true)}
 return {pindah,langkah,mundur,selesaiForm,laporan,game,keluarGame,lanjutStaf,mulai}})();
