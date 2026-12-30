'use strict';
// SORA Community: kegiatan, relawan, konfirmasi kehadiran oleh penyelenggara, bukti, dan moderasi.
let EVID=[],VI=null;
const hariIni=()=>new Date().toISOString().slice(0,10);
const tglId=d=>new Date(d+'T00:00').toLocaleDateString('id-ID',{dateStyle:'full'});
HOOK.giat=()=>loadEvents();
async function loadEvents(){
 try{EVS=await need(sb.from('community_events').select('*').order('tanggal',{ascending:true}));CNT={};(await need(sb.rpc('jumlah_peserta'))).forEach(c=>CNT[c.event_id]=+c.n);
  PART=me?await need(sb.from('event_participants').select('id,event_id,user_id,no,nama,pekerjaan,peran,kota,wa,hadir').limit(500)):[];
  EVID=await need(sb.from('event_evidence').select('event_id,path,catatan'))}catch(e){toast(msg(e))}
 renderEvents()}
function renderEvents(){
 const t=hariIni(),mineP=v=>me&&PART.find(p=>p.event_id===v.id&&p.user_id===me.id);
 const rem=EVS.filter(v=>mineP(v)&&!v.selesai&&v.tanggal>=t&&(new Date(v.tanggal+'T00:00')-new Date(t+'T00:00'))/864e5<=1);
 $('#evs').innerHTML=(rem.length?`<div class="card warn" style="grid-column:1/-1"><b>Pengingat</b><br>${rem.map(v=>`${esc(v.judul)}: ${v.tanggal===t?'hari ini':'besok'}, ${esc(v.lokasi)}`).join('<br>')}</div>`:'')+
 (EVS.map(v=>{const my=mineP(v),org=me&&(v.dibuat_oleh===me.id||isAdmin()),ls=PART.filter(p=>p.event_id===v.id),past=v.tanggal<=t,ph=EVID.filter(x=>x.event_id===v.id);
  return `<div class="card"><h3>${esc(v.judul)}</h3>${v.selesai?'<span class="chip" style="background:var(--ok)">Selesai</span> ':''}${v.status!=='aktif'?'<span class="chip" style="background:var(--bad)">Disembunyikan</span> ':''}<p>${tglId(v.tanggal)}<br>${esc(v.lokasi)}</p><p><small>${CNT[v.id]||0} relawan terdaftar</small></p>
  ${v.selesai?`<p>${esc(v.catatan_selesai||'')}</p>${ph.map(x=>`<img class="f" src="${esc(fotoUrl(x.path))}" alt="Dokumentasi kegiatan">`).join('')}`:''}
  ${my?`<p class="okm">Terdaftar: ${esc(my.nama)} (${esc(my.no)})</p>${my.hadir?`<button class="a" data-ce="${v.id}">Lihat sertifikat</button>`:past?'<p><small>Menunggu konfirmasi kehadiran dari penyelenggara.</small></p>':'<p><small>Datang sesuai jadwal. Kehadiran dikonfirmasi penyelenggara setelah kegiatan.</small></p>'}`
   :(!v.selesai&&v.tanggal>=t?`<button class="a" data-reg="${v.id}">Daftar jadi relawan</button>`:'')}
  ${me&&!org?`<p><button data-lapor="${v.id}" style="min-height:40px">Laporkan kegiatan ini</button></p>`:''}
  ${org?`<details><summary>Kelola kegiatan (${ls.length} peserta)</summary>
   ${ls.map(p=>`<p><small>${esc(p.no)} ${esc(p.nama)}, ${esc(p.pekerjaan)}, ${esc(p.peran)}, ${esc(p.kota)}<br>WA ${esc(p.wa.slice(0,4))}****${esc(p.wa.slice(-3))} &middot; ${p.hadir?'<b class="okm">Hadir</b>':'belum dikonfirmasi'}</small>${past?` <button style="min-height:36px" data-hd="${p.id}" data-v="${!p.hadir}">${p.hadir?'Batalkan':'Konfirmasi hadir'}</button>`:''}</p>`).join('')||'<p><small>Belum ada peserta.</small></p>'}
   ${!v.selesai?`<hr><label>Foto bukti kegiatan<input type="file" accept="image/*" data-bf="${v.id}"></label><label>Keterangan foto<input data-bn="${v.id}" maxlength="300"></label><p><button data-bk="${v.id}">Unggah bukti</button></p>
   ${past?`<label>Ringkasan kegiatan<textarea data-fn="${v.id}" rows="2" maxlength="500"></textarea></label><p><button class="a" data-fin="${v.id}">Tandai kegiatan selesai</button></p><small>Syarat: minimal satu foto bukti dan ringkasan.</small>`:'<small>Penyelesaian bisa dicatat pada hari kegiatan atau sesudahnya.</small>'}`:''}</details>`:''}</div>`}).join('')||'<p class="card">Belum ada kegiatan. Buat yang pertama di bawah.</p>')}
$('#eT').min=hariIni();
$('#evs').onclick=async e=>{const d=e.target.dataset,b=e.target;
 try{
  if(d.reg){if(!me)return $('#dl').showModal();VI=d.reg;$('#vf').reset();$('#vErr').textContent='';$('#vn').value=(prof&&prof.nama)||'';$('#vt').textContent=EVS.find(x=>x.id===VI).judul;$('#dv').showModal()}
  else if(d.hd){b.disabled=true;await need(sb.rpc('konfirmasi_hadir',{p_peserta:d.hd,p_hadir:d.v==='true'}));toast('Kehadiran diperbarui.');loadEvents()}
  else if(d.bk){const f=document.querySelector(`[data-bf="${d.bk}"]`).files[0];if(!f)return toast('Pilih foto dulu.');b.disabled=true;const path=await uploadFoto(f);await need(sb.rpc('tambah_bukti_kegiatan',{p_id:d.bk,p_path:path,p_catatan:document.querySelector(`[data-bn="${d.bk}"]`).value}));toast('Bukti diunggah.');loadEvents()}
  else if(d.fin){b.disabled=true;await need(sb.rpc('selesaikan_kegiatan',{p_id:d.fin,p_catatan:document.querySelector(`[data-fn="${d.fin}"]`).value}));toast('Kegiatan ditandai selesai.');loadEvents()}
  else if(d.lapor){await need(sb.from('event_reports').insert({event_id:d.lapor}));toast('Terima kasih. Kegiatan ditandai untuk ditinjau admin.')}
  else if(d.ce){const v=EVS.find(x=>x.id===d.ce),p=PART.find(x=>x.event_id===d.ce&&x.user_id===me.id);$('#cb').innerHTML=`<div class="cert"><p>SERTIFIKAT PARTISIPASI</p><p>Diberikan kepada</p><h1>${esc(p.nama)}</h1><p>atas partisipasi dalam kegiatan</p><h3>${esc(v.judul)}</h3><p>${esc(v.lokasi)}, ${new Date(v.tanggal+'T00:00').toLocaleDateString('id-ID',{dateStyle:'long'})}</p><p><small>Nomor ${esc(p.no)} &middot; Kehadiran dikonfirmasi penyelenggara &middot; Tercatat di SORA</small></p></div>`;$('#dc').showModal()}
 }catch(x){toast(x.code==='23505'?'Anda sudah melakukan ini.':msg(x));if(b)b.disabled=false}};
$('#vf').onsubmit=async e=>{e.preventDefault();const v=id=>$('#'+id).value.trim(),wa=v('vw').replace(/[\s-]/g,''),er=m=>$('#vErr').textContent=m,u=+v('va');
 if(v('vn').length<3)return er('Tulis nama lengkap, minimal 3 huruf.');if(!(u>=10&&u<=90))return er('Usia harus antara 10 dan 90 tahun.');if(v('vp').length<3)return er('Isi pekerjaan Anda, misalnya Pelajar.');
 if(!/^(\+62|62|0)8[1-9][0-9]{7,11}$/.test(wa))return er('Nomor WhatsApp tidak valid. Contoh: 081234567890');if(v('vk').length<3)return er('Isi kota atau kabupaten tempat tinggal.');if(!$('#vc').checked)return er('Centang persetujuan untuk melanjutkan.');
 try{const no='REL-'+crypto.getRandomValues(new Uint32Array(1))[0].toString().slice(-6).padStart(6,'0');await need(sb.from('event_participants').insert({event_id:VI,no,nama:v('vn'),usia:u,pekerjaan:v('vp'),wa,kota:v('vk'),peran:$('#vr').value,alasan:v('vm')||null}));$('#dv').close();toast(`Pendaftaran berhasil. Nomor: ${no}${u<17?'. Peserta di bawah 17 tahun perlu izin orang tua.':''}`);loadEvents()}catch(x){er(x.code==='23505'?'Anda sudah terdaftar pada kegiatan ini.':msg(x))}};
$('#ef').onsubmit=async e=>{e.preventDefault();const er=$('#eErr');er.textContent='';if(!me)return $('#dl').showModal();const n=$('#eN').value.trim(),t=$('#eT').value,l=$('#eL').value.trim();
 if(n.length<5)return er.textContent='Nama kegiatan minimal 5 huruf.';if(!t)return er.textContent='Pilih tanggal.';if(t<hariIni())return er.textContent='Tanggal tidak boleh sebelum hari ini.';if(l.length<3)return er.textContent='Isi lokasi kegiatan.';
 try{await need(sb.from('community_events').insert({judul:n,tanggal:t,lokasi:l}));e.target.reset();toast('Kegiatan ditambahkan.');loadEvents()}catch(x){er.textContent=msg(x)}};
