// Supabase tiruan khusus pengujian lokal. Data hanya contoh uji, bukan data nyata.
(function(){
 const P=new URLSearchParams(location.search),role=P.get('role')||'warga',uid={admin:'u9',petugas_lapangan:'u3',warga:'u1'}[role];
 let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
 const day=864e5,now=Date.now(),iso=t=>new Date(t).toISOString();
 const CATS=['Sampah menumpuk','Jalan rusak','Lampu jalan mati','Saluran tersumbat','Fasilitas rusak','Lingkungan lainnya'];
 const STS=['diajukan','ditinjau','terverifikasi','ditugaskan','dikerjakan','menunggu_validasi','selesai','selesai','selesai','terverifikasi','ditugaskan','dikerjakan'];
 const JALAN=['Jalan Merdeka','Jalan Braga','Jalan Dago','Jalan Cihampelas','Jalan Asia Afrika','Jalan Riau'];
 const CL=[[-6.9175,107.6191],[-6.9040,107.6000],[-6.9330,107.6400],[-6.9100,107.6350]];
 const R=[];
 for(let i=1;i<=34;i++){const c=CL[i%4],st=i<=2?'diajukan':STS[i%STS.length],cat=CATS[(i*7+i%3)%6],age=Math.floor(rnd()*60)+1;
  const lat=c[0]+(rnd()-.5)*.012,lng=c[1]+(rnd()-.5)*.012,dl=['ditugaskan','dikerjakan','menunggu_validasi'].includes(st)?new Date(now+((i%5)-2)*day).toISOString().slice(0,10):null;
  R.push({id:'r'+i,no:'SORA-'+String(i).padStart(6,'0'),user_id:i%3?'u1':'u2',judul:cat+' dekat '+JALAN[i%6].replace('Jalan ',''),kategori:cat,deskripsi:'Warga melaporkan '+cat.toLowerCase()+' yang mengganggu aktivitas di sekitar '+JALAN[i%6]+'.',status:st,prov:'Jawa Barat',kota:'Kota Bandung',jalan:JALAN[i%6],lat_publik:+lat.toFixed(3),lng_publik:+lng.toFixed(3),foto_path:null,foto_selesai:null,dukungan:Math.floor(rnd()*14),created_at:iso(now-age*day),updated_at:iso(now-Math.floor(age/2)*day),prioritas:pick(['rendah','sedang','sedang','tinggi','kritis']),prioritas_saran:'tinggi',prioritas_skor:3+Math.floor(rnd()*9),prioritas_alasan:'Jenis masalah '+cat+' (+3); sudah lebih dari 7 hari (+1)',deadline:dl,duplikat_dari:i===12?'r3':null,reopen_count:i===9?1:0,selesai_at:st==='selesai'?iso(now-Math.max(1,age-3)*day):null,terdampak:pick([null,5,30,100])})}
 R[11].kategori=R[2].kategori;R[11].lat_publik=R[2].lat_publik+.0002;R[11].lng_publik=R[2].lng_publik;R[11].deskripsi=R[2].deskripsi;
 const T={reports:R,profiles:[{id:uid,nama:'Uji '+role,role}],notifications:[{id:1,user_id:uid,pesan:'Laporan SORA-000003 kini ditugaskan ke petugas',dibaca:false,created_at:iso(now)}],
  community_events:[{id:'e1',judul:'Kerja bakti bersihkan selokan',tanggal:new Date(now+day).toISOString().slice(0,10),lokasi:'Balai warga RW 05',dibuat_oleh:'u2',status:'aktif',selesai:false},{id:'e2',judul:'Tanam pohon di taman kampung',tanggal:new Date(now-3*day).toISOString().slice(0,10),lokasi:'Taman lingkungan',dibuat_oleh:'u1',status:'aktif',selesai:true,catatan_selesai:'Seratus bibit ditanam bersama warga.'}],
  event_participants:[{id:'p1',event_id:'e1',user_id:'u5',no:'REL-123456',nama:'Budi Santoso',pekerjaan:'Mahasiswa',peran:'Menanam',kota:'Bandung',wa:'081234567890',hadir:false}],event_evidence:[],report_evidence:[],report_supports:[],report_abuse:[],event_reports:[],audit_log:[{waktu:iso(now),peran:'admin',aksi:'ubah_status',entitas:'laporan',entitas_id:'r3',detail:{ke:'ditinjau'}}],
  report_private:R.map(r=>({report_id:r.id,lat:r.lat_publik,lng:r.lng_publik,akurasi:20,kec:'Sukajadi',rt:'03/05',patokan:'depan warung'})),
  officer_assignments:R.filter(r=>['ditugaskan','dikerjakan','menunggu_validasi'].includes(r.status)).map(r=>({report_id:r.id,worker_id:'u3',deadline:r.deadline,catatan:'Mohon segera',aktif:true,diterima_at:null,created_at:r.created_at,checklist:[{teks:'Tiba di lokasi dan foto kondisi awal',selesai:true},{teks:'Lakukan pekerjaan sesuai laporan',selesai:false},{teks:'Foto kondisi sesudah',selesai:false}]})),
  report_status_history:R.flatMap(r=>{const o=['diajukan','ditinjau','terverifikasi','ditugaskan','dikerjakan','menunggu_validasi','selesai'],k=Math.max(0,o.indexOf(r.status)),h=[];for(let j=0;j<=k;j++)h.push({report_id:r.id,status:o[j],catatan:j?null:'Laporan diterima',created_at:iso(new Date(r.created_at).getTime()+j*day*.6)});return h}),
  report_feedback:[{report_id:'r7',user_id:'u1',rating:5,komentar:'Cepat ditangani'}]};
 function q(table){const st={t:table,f:[],o:null,lim:1e9,mode:'many'};
  const run=()=>{let d=(T[table]||[]).slice();for(const [op,c,v] of st.f)d=d.filter(r=>op==='eq'?r[c]===v:op==='in'?v.includes(r[c]):op==='neq'?r[c]!==v:op==='lt'?r[c]<v:true);if(st.o)d.sort((a,b)=>(a[st.o[0]]>b[st.o[0]]?1:-1)*(st.o[1]?1:-1));d=d.slice(0,st.lim);
   if(st.sel&&st.sel!=='*'&&!st.sel.includes('*')&&st.mode==='many'&&false)d=d;return {data:st.mode==='many'?d:(d[0]||null),error:null}};
  const b=new Proxy({},{get(_,k){if(k==='then')return res=>res(run());
   if(k==='eq'||k==='in'||k==='neq'||k==='lt')return (c,v)=>{st.f.push([k,c,v]);return b};
   if(k==='order')return (c,o)=>{st.o=[c,!(o&&o.ascending===false)];return b};if(k==='limit')return n=>{st.lim=n;return b};
   if(k==='single'||k==='maybeSingle')return ()=>{st.mode='one';return b};
   if(k==='select')return s=>{st.sel=s;return b};
   if(k==='insert')return row=>{(T[table]=T[table]||[]).push(Object.assign({id:'n'+Math.random()},row));return Promise.resolve({data:null,error:null})};
   if(k==='update')return v=>{const w=b;st.upd=v;return new Proxy({},{get(_,kk){if(kk==='then')return res=>{(T[table]||[]).forEach(r=>{if(st.f.every(([op,c,val])=>r[c]===val))Object.assign(r,v)});res({data:null,error:null})};return (c,val)=>{st.f.push(['eq',c,val]);return this}}})};
   if(k==='delete')return ()=>{const w=new Proxy({},{get(_,kk){if(kk==='then')return res=>{T[table]=(T[table]||[]).filter(r=>!st.f.every(([op,c,val])=>r[c]===val));res({data:null,error:null})};return (c,val)=>{st.f.push(['eq',c,val]);return w}}});return w};
   return ()=>b}});return b}
 const ok=d=>({data:d,error:null}),bad=m=>({data:null,error:{message:m}});
 const rpc=async(n,a)=>{a=a||{};if(window.__offline)throw new TypeError('Failed to fetch');
  if(n==='beri_penilaian'){T.report_feedback.push({report_id:a.p_id,user_id:uid,rating:a.p_nilai,komentar:a.p_komentar});return ok(null)}
  if(n==='statistik_publik'){const v=R.filter(r=>!['ditolak','dibatalkan'].includes(r.status)),sl=v.filter(r=>r.status==='selesai'),cnt=k=>Object.entries(v.reduce((m,r)=>(m[r[k]]=(m[r[k]]||0)+1,m),{})).map(([nama,n])=>({nama,n})).sort((x,y)=>y.n-x.n);
   return ok({diterima:R.length,terverifikasi:v.filter(r=>!['diajukan','ditinjau'].includes(r.status)).length,diproses:v.filter(r=>['ditugaskan','dikerjakan','menunggu_validasi'].includes(r.status)).length,selesai:sl.length,dibuka_kembali:1,rata_jam:52.4,kategori:cnt('kategori'),provinsi:cnt('prov'),tren:[0,1,2,3,4,5].map(i=>({bulan:iso(now-(5-i)*30*day).slice(0,7),masuk:4+i*2,selesai:1+i})),wilayah_berulang:3,kota_terlayani:1,provinsi_terlayani:1,relawan:7,peserta_hadir:4,kegiatan_selesai:1,kegiatan_total:2})}
  if(n==='insight_wilayah'){const m={};R.filter(r=>!['ditolak','dibatalkan'].includes(r.status)).forEach(r=>{const k=r.lat_publik.toFixed(2)+'|'+r.lng_publik.toFixed(2)+'|'+r.kategori;(m[k]=m[k]||[]).push(r)});return ok(Object.entries(m).filter(([k,v])=>v.length>=2).map(([k,v])=>{const [la,ln,kt]=k.split('|');return {lat:la,lng:ln,kategori:kt,aktif:v.filter(r=>!['selesai'].includes(r.status)).length,total:v.length,terakhir:v[0].created_at,berulang:v.length>=3}}))}
  if(n==='daftar_pengguna')return ok([{id:'u3',nama:'Petugas Satu',role:'petugas_lapangan',email:'p@contoh.id',tugas_aktif:3},{id:'u1',nama:'Warga Satu',role:'warga',email:'w@contoh.id',tugas_aktif:0},{id:'u9',nama:'Admin',role:'admin',email:'a@contoh.id',tugas_aktif:0}]);
  if(n==='jumlah_peserta')return ok([{event_id:'e1',n:3},{event_id:'e2',n:12}]);
  if(n==='statistik_kepuasan')return ok({rata:4.5,jumlah:2});
  if(n==='transisi'){const r=R.find(x=>x.id===a.p_id);if(!r)return bad('Laporan tidak ditemukan.');if(a.p_ke==='ditolak'&&!(a.p_catatan||'').trim())return bad('Alasan atau catatan wajib diisi (minimal 5 huruf).');r.status=a.p_ke;r.updated_at=iso(now);T.report_status_history.push({report_id:r.id,status:a.p_ke,catatan:a.p_catatan,created_at:iso(now)});if(a.p_ke==='ditugaskan'){r.deadline=a.p_opsi.deadline;T.officer_assignments.push({report_id:r.id,worker_id:a.p_opsi.worker,deadline:r.deadline,aktif:true,checklist:[{teks:'Tiba di lokasi',selesai:false}]})}return ok(null)}
  if(n==='buat_laporan'){if(!a.p_paksa&&R.some(r=>r.kategori===a.p_kategori&&Math.abs(r.lat_publik-a.p_lat)<.0006&&Math.abs(r.lng_publik-a.p_lng)<.0006))return ok({duplikat:true,id:'r3',no:'SORA-000003'});const i=R.length+1,r=Object.assign({},R[0],{id:'r'+i,no:'SORA-'+String(i).padStart(6,'0'),user_id:uid,judul:a.p_judul,kategori:a.p_kategori,deskripsi:a.p_deskripsi,status:'diajukan',lat_publik:+a.p_lat.toFixed(3),lng_publik:+a.p_lng.toFixed(3),jalan:a.p_jalan,kota:a.p_kota,prov:a.p_prov,created_at:iso(now)});R.unshift(r);return ok({id:r.id,no:r.no})}
  if(n==='centang_tugas'){const as=T.officer_assignments.find(x=>x.report_id===a.p_report);if(as)as.checklist[a.p_idx].selesai=a.p_selesai;return ok(null)}
  if(n==='eskalasi_terlambat')return ok(2);
  if(n==='laporan_operasional')return ok({masuk:R.length,per_status:{selesai:9},per_kategori:{'Jalan rusak':6},terlambat:2,rata_jam_selesai:52,dibuka_kembali:1,per_petugas:[{nama:'Petugas Satu',tugas:8,selesai:5}]});
  return ok(1)};
 let auCb=()=>{};
 const sb={auth:{onAuthStateChange(cb){auCb=cb;setTimeout(()=>cb(role==='publik'?'SIGNED_OUT':'SIGNED_IN',role==='publik'?null:{user:{id:uid,email:uid+'@contoh.id'}}),30);return {}},signInWithOtp:async()=>({error:null}),signInWithOAuth:async()=>({error:null}),signOut:async()=>{auCb('SIGNED_OUT',null);return {error:null}}},
  from:q,rpc,channel(){const c={on(){return c},subscribe(){return c}};return c},removeChannel(){},
  storage:{from:()=>({getPublicUrl:p=>({data:{publicUrl:'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260"><rect width="400" height="260" fill="%23cdd5df"/><text x="200" y="135" text-anchor="middle" font-size="20" fill="%23556">foto uji</text></svg>'}}),upload:async()=>{if(window.__offline)throw new TypeError('Failed to fetch');return {data:{},error:null}}})}};
 window.supabase={createClient:()=>sb};window.__T=T;
})();
