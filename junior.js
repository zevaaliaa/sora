'use strict';
// SORA Junior: game edukasi 3D untuk anak. Data permainan terpisah dari data laporan nyata dan tidak dihitung sebagai dampak.
const ld=(k,d)=>{try{return JSON.parse(localStorage[k])||d}catch(e){return d}},sv=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};
let Q=ld('soraJunior',{});if(!Q||typeof Q.xp!=='number')Q={xp:0,tree:0,sort:0,sungai:0,perbaiki:0,outfit:{c:0,cap:0}};
const lv=()=>Math.floor(Q.xp/100)+1;
function xp(n){Q.xp+=n;sv('soraJunior',Q);jr()}
const ACH=[['Pemula Hijau',()=>Q.xp>0,'Dapatkan XP pertama'],['Pemilah Cilik',()=>Q.sort>=5,'Pilah 5 sampah dengan benar'],['Penanam',()=>Q.tree>=3,'Tanam 3 pohon'],['Penjaga Sungai',()=>(Q.sungai||0)>=3,'Bersihkan 3 sampah di tepi sungai'],['Teknisi Cahaya',()=>(Q.perbaiki||0)>=3,'Perbaiki 3 lampu jalan'],['Level 3',()=>lv()>=3,'Capai level 3']];
function jr(){const B=$('#jBody');if(!B)return;const M=[['Pilah sampah dengan benar',Q.sort,8],['Tanam pohon',Q.tree,3],['Bersihkan sampah sungai',Q.sungai||0,3],['Perbaiki lampu jalan',Q.perbaiki||0,3]];
 B.innerHTML=`<div class="card"><b>Level ${lv()}, ${Q.xp} XP</b><div style="height:10px;border-radius:8px;background:var(--line);margin:8px 0"><div style="height:100%;width:${Q.xp%100}%;border-radius:8px;background:var(--ac)"></div></div><button class="a big" id="play3d">Main EcoQuest 3D</button><p><small>Kontrol: W A S D atau joystick untuk berjalan, E atau tombol Aksi untuk mengambil, membuang, menanam, dan memperbaiki. Geser layar untuk memutar kamera.</small></p></div>
 <div class="grid" style="margin-top:12px"><div class="card"><h3>Misi</h3>${M.map(m=>`<p>${m[0]}: ${Math.min(m[1],m[2])}/${m[2]}<div style="height:8px;border-radius:8px;background:var(--line)"><div style="height:100%;width:${Math.min(100,m[1]/m[2]*100)}%;border-radius:8px;background:var(--ok)"></div></div></p>`).join('')}</div>
 <div class="card"><h3>Pencapaian</h3>${ACH.map(a=>`<p><b style="color:${a[1]()?'var(--ok)':'var(--mute)'}">${a[0]}</b> <small>${a[1]()?'(terbuka)':'('+a[2]+')'}</small></p>`).join('')}</div>
 <div class="card"><h3>Belajar sambil bermain</h3><p><b>Organik:</b> sisa makanan dan daun, bisa jadi kompos.<br><b>Anorganik:</b> plastik, kaleng, kertas, bisa didaur ulang.<br><b>Berbahaya:</b> baterai dan lampu neon, jangan dicampur sampah biasa.<br><b>Sungai:</b> sampah di sungai menyumbat aliran dan memicu banjir.<br><b>Lampu jalan:</b> jalan terang membuat warga lebih aman.</p></div></div>
 <p><small>Data permainan tersimpan di perangkat ini, tidak dikirim ke server, dan tidak terhubung ke laporan atau statistik dampak nyata. Tidak ada data pribadi anak yang dikumpulkan.</small></p>`;
 $('#play3d').onclick=bukaGame}
const OC=[['Hijau kebiruan','#1fa5a8',1],['Oranye','#f26a1b',2],['Hijau daun','#46b978',3],['Biru','#2f7bff',4]];
function game(){
 const T=THREE,R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;$('#gcv').append(R.domElement);
 const sc=new T.Scene();sc.background=new T.Color('#bfe6ff');sc.fog=new T.Fog('#bfe6ff',45,110);
 const cam=new T.PerspectiveCamera(55,1,.1,200);
 sc.add(new T.HemisphereLight(0xffffff,0x88aa77,.9));
 const sun=new T.DirectionalLight(0xfff2d0,.9);sun.position.set(20,30,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,far:90});sc.add(sun,sun.target);
 const M=(g,c,x,y,z,p=sc)=>{const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
 const B=(w,h,d)=>new T.BoxGeometry(w,h,d),Y=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n),O=r=>new T.SphereGeometry(r,12,10),rnd=(a,b)=>a+Math.random()*(b-a);
 const label=(txt,x,y,z)=>{const c=document.createElement('canvas');c.width=256;c.height=64;const q=c.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,256,64);q.fillStyle='#1c1a18';q.font='bold 32px sans-serif';q.textAlign='center';q.fillText(txt,128,44);const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));sp.scale.set(3.2,.8,1);sp.position.set(x,y,z);sc.add(sp)};
 function person(jc,hair){const g=new T.Group(),jm=[];const body=M(B(.9,1,.5),jc,0,1.5,0,g);jm.push(body.material);
  M(B(.8,.8,.8),'#f1c39a',0,2.45,0,g);M(B(.1,.12,.02),'#3a2418',-.18,2.5,.41,g);M(B(.1,.12,.02),'#3a2418',.18,2.5,.41,g);M(B(.18,.06,.02),'#c2603f',0,2.28,.41,g);
  for(let i=0;i<14;i++)M(B(.28,.28,.28),hair,rnd(-.4,.4),2.95+rnd(0,.15),rnd(-.35,.35),g);
  M(B(.7,.8,.25),'#f28c28',0,1.5,-.38,g);const cap=M(B(.86,.2,.9),'#f28c28',0,3,.05,g);cap.visible=false;
  const arms=[-1,1].map(k=>{const a=new T.Group();a.position.set(k*.62,1.9,0);g.add(a);jm.push(M(B(.3,.9,.3),jc,0,-.4,0,a).material);M(B(.28,.28,.28),'#f1c39a',0,-.95,0,a);return a});
  const legs=[-1,1].map(k=>{const l=new T.Group();l.position.set(k*.22,1,0);g.add(l);M(B(.38,.75,.4),'#6b7280',0,-.35,0,l);M(B(.44,.25,.55),'#f3f4f6',0,-.85,.06,l);return l});
  sc.add(g);return {g,jm,cap,arms,legs}}
 function pose(p,sp,t,carry,cel,pl){const w=Math.sin(t*(sp>4?15:10))*Math.min(1,sp/2.5)*.9;p.legs[0].rotation.x=w;p.legs[1].rotation.x=-w;
  if(cel){p.arms.forEach(a=>a.rotation.x=-3);p.g.position.y=Math.abs(Math.sin(t*9))*.6}else{p.g.position.y=0;if(pl>0)p.arms.forEach(a=>a.rotation.x=-.8+Math.sin(t*14)*.6);else if(carry)p.arms.forEach(a=>a.rotation.x=-1.4);else{p.arms[0].rotation.x=-w;p.arms[1].rotation.x=w+Math.sin(t*2)*.04}}}
 const obs=[],sway=[];
 M(B(90,1,90),'#8fd47a',0,-.5,0);
 M(B(90,.2,4.6),'#4cb7e8',0,.02,-14).receiveShadow=true;const rip=[];for(let i=0;i<10;i++)rip.push(M(B(2,.05,.15),'#d9f3ff',-40+i*9,.15,-14+rnd(-1.5,1.5)));
 M(B(4,.3,6),'#a8744a',0,.3,-14);[-1,1].forEach(k=>M(B(.2,.8,6),'#7a5438',k*2,.8,-14));
 M(B(90,.05,5.5),'#4b5563',0,.03,8);for(let x=-40;x<40;x+=5)M(B(2,.02,.2),'#fff',x,.07,8);
 const cars=[['#f59f00',-30,1],['#e5405e',10,1],['#2f7bff',20,-1]].map(([c,x,d])=>{const g=new T.Group();g.position.set(x,0,d>0?9.3:6.7);sc.add(g);M(B(2.4,.8,1.3),c,0,.6,0,g);M(B(1.3,.6,1.2),'#e8f4ff',-.1,1.2,0,g);[-.8,.8].forEach(a=>[-.6,.6].forEach(b=>M(Y(.3,.3,.2),'#222',a,.3,b*1.1,g).rotation.x=Math.PI/2));g.userData.d=d;return g});
 [-24,-17,-10,10,17,24].forEach((x,i)=>{M(B(5,3,4),['#fde68a','#fecaca','#bfdbfe'][i%3],x,1.5,16);M(new T.ConeGeometry(3.8,2,4),'#c8553d',x,4,16).rotation.y=Math.PI/4;M(B(.9,1.6,.1),'#6b4a33',x,.8,18.05);M(B(.9,.9,.1),'#bfe6ff',x-1.5,1.8,18.05);obs.push([x,16,3.4])});
 M(B(12,5,6),'#fff7e0',-18,2.5,-4);M(B(12.8,.6,6.8),'#2f7bff',-18,5.3,-4);M(B(1.6,2.4,.1),'#6b4a33',-18,1.2,-.95);for(let i=-4;i<=4;i+=2)M(B(1,1.1,.1),'#bfe6ff',-18+i,3.2,-.95);label('Sekolah',-18,7,-4);obs.push([-18,-4,7]);
 M(B(8,4,6),'#46b978',22,2,-8);M(B(8.6,.5,6.6),'#1f7a4c',22,4.2,-8);label('Daur ulang',22,6,-8);obs.push([22,-8,5]);
 const bins=[['Organik','#2fa567',14],['Anorganik','#2f7bff',17],['Berbahaya','#e5405e',20]].map(([cat,c,x])=>{M(B(1.8,2,1.8),c,x,1,0);M(B(2,.3,2),'#222',x,2.1,0);label(cat,x,3.3,0);return {x,z:0,cat}});obs.push([14,0,1.4],[17,0,1.4],[20,0,1.4]);
 M(B(.2,3,.2),'#7a5438',-6,1.5,-6);M(B(.2,3,.2),'#7a5438',-3,1.5,-6);M(B(3.2,.2,.2),'#7a5438',-4.5,3,-6);M(B(.8,.15,.4),'#f59f00',-4.5,1,-6);label('Area bermain',-4.5,4.2,-6);
 M(B(1.8,.2,.6),'#a8744a',9,.6,-1);
 const ok=(x,z,r=1)=>Math.abs(z+14)>3.5&&(z<4.5||z>11.8)&&Math.abs(x)<32&&Math.abs(z)<32&&!obs.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+r)&&Math.hypot(x-17,z)>5;
 const tree=(x,z,sk=1)=>{const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(sk);sc.add(g);M(Y(.2,.3,1.6),'#7a5438',0,.8,0,g);M(O(1.2),'#46b978',0,2.4,0,g);M(O(.8),'#67d294',.5,3.2,0,g);return g};
 for(let i=0,n=0;n<34&&i<300;i++){const x=rnd(-30,30),z=rnd(-30,30);if(ok(x,z,1.5)&&Math.hypot(x,z-2)>5){sway.push(tree(x,z,rnd(.8,1.3)));n++}}
 for(let x=-28;x<=28;x+=8){M(Y(.07,.1,3),'#7d879f',x,1.5,5.3);M(O(.3),'#ffe27a',x,3.1,5.3)}
 const clouds=[];for(let i=0;i<7;i++){const g=new T.Group();g.position.set(rnd(-40,40),rnd(18,26),rnd(-30,30));sc.add(g);[0,1.3,-1.3].forEach(o=>{const m=M(O(1.8),'#fff',o,0,0,g);m.castShadow=false});clouds.push(g)}
 const birds=[0,1,2,3].map(i=>{const m=M(B(.6,.12,.3),'#33302d',0,14,0);m.castShadow=false;return m});
 const npcs=[['#e5405e','#222',-20,1],['#8b5cf6','#8a5a30',5,-1],['#f59f00','#222',22,1]].map(([c,h,x,d])=>{const p=person(c,h);p.g.position.set(x,0,6.4);p.d=d;return p});
 const me=person('#1fa5a8','#5b3a22');const P=me.g;P.position.set(0,0,2);const carryG=new T.Group();carryG.position.set(0,1.6,.9);P.add(carryG);
 // game objects
 const WI=[['Kulit pisang','Organik','Sisa makanan bisa dijadikan kompos.'],['Botol plastik','Anorganik','Plastik bisa didaur ulang.'],['Baterai bekas','Berbahaya','Baterai berbahaya, jangan dicampur sampah biasa.'],['Kertas koran','Anorganik','Kertas dikumpulkan untuk didaur ulang.'],['Sisa nasi','Organik','Sisa makanan membusuk alami.'],['Kaleng bekas','Anorganik','Logam bisa didaur ulang.'],['Lampu neon rusak','Berbahaya','Mengandung bahan berbahaya.'],['Daun kering','Organik','Daun bisa menjadi kompos.'],['Botol hanyut di sungai','Anorganik','Sampah plastik di sungai mencemari air dan membahayakan ikan.',1],['Kantong plastik di tepi sungai','Anorganik','Kantong plastik bisa menyumbat aliran sungai dan memicu banjir.',1],['Kulit buah di tepi sungai','Organik','Sisa makanan yang menumpuk di sungai membuat air berbau dan kotor.',1]];
 const CC={Organik:'#2fa567',Anorganik:'#2f7bff',Berbahaya:'#e5405e'};
 let items=[],spots=[],reps=[],carry=null,sorted=0,planted=0,cel=0,plT=0,paused=false,yaw=0,pitch=.55,dist=12,face=0;
 function spawn(){items.forEach(i=>sc.remove(i.m));items=WI.map(w=>{let x,z;do{x=rnd(-28,28);z=w[3]?(Math.random()<.5?-10.3:-17.7):rnd(-11,4)}while(!ok(x,z,2)||Math.hypot(x-17,z)<8);const m=new T.Group();m.position.set(x,0,z);sc.add(m);M(B(.6,.6,.6),CC[w[1]],0,.5,0,m);M(new T.TorusGeometry(.7,.06,6,20),'#ffd23f',0,.1,0,m).rotation.x=Math.PI/2;return {m,name:w[0],cat:w[1],why:w[2],sungai:!!w[3],x,z}});sorted=0}
 function spawnSpots(){spots.forEach(s=>sc.remove(s.m));spots=[[3,-7],[8,-9],[-12,-9]].map(([x,z])=>{const m=new T.Group();m.position.set(x,0,z);sc.add(m);M(Y(.9,1,.2),'#7a5438',0,.1,0,m);return {m,x,z}});planted=0}
 function spawnReps(){reps.forEach(s=>sc.remove(s.m));reps=[-22,-12,-4,8,16,24].sort(()=>Math.random()-.5).slice(0,3).map(x=>{const m=new T.Group();m.position.set(x,0,3.2);sc.add(m);M(Y(.07,.1,3),'#7d879f',0,1.5,0,m);const bulb=M(O(.3),'#555555',0,3.1,0,m);return {m,x,z:3.2,bulb}})}
 spawn();spawnSpots();spawnReps();
 const saplings=[];
 function gt(t){const e=$('#gtoast');e.hidden=false;e.textContent=t;clearTimeout(gt.h);gt.h=setTimeout(()=>e.hidden=true,4200)}
 const gxp=n=>{const a=lv();xp(n);if(lv()>a)gt('Naik ke level '+lv()+'! Cek pakaian baru di menu Jeda.');hud()};
 function hud(){$('#gst').innerHTML=`<b>Level ${lv()}</b>, ${Q.xp} XP<br>Sampah terpilah ${sorted}/${items.length}, pohon ditanam ${planted}/3, sampah sungai ${Q.sungai||0}, lampu diperbaiki ${Q.perbaiki||0}${carry?`<br>Membawa: ${carry.name}`:''}`}
 const near=(o,r)=>Math.hypot(o.x-P.position.x,o.z-P.position.z)<r;
 function act(){
  if(carry){const b=bins.find(b=>near(b,3));if(!b)return gt('Bawa ke tempat sampah yang tepat.');
   if(b.cat==carry.cat){carryG.remove(carry.m);carry.done=true;if(carry.sungai)Q.sungai=(Q.sungai||0)+1;carry=null;sorted++;Q.sort++;gxp(10);cel=1.4;gt('Benar! '+WI.find(w=>w[0]==(items.find(i=>i.done&&!i.t)||{}).name)?.[2]);const d=items.find(i=>i.done&&!i.t);if(d){d.t=1;gt('Benar! '+d.why)}
    if(sorted>=items.length){gxp(20);gt('Semua sampah terpilah! Sampah baru muncul.');spawn()}}
   else gt(`Belum tepat. ${carry.why} Coba tempat lain.`);hud();return}
  const it=items.find(i=>!i.done&&near(i,2.2));if(it){carry=it;carryG.add(it.m);it.m.position.set(0,0,0);hud();return}
  const rp=reps.find(s=>!s.done&&near(s,2.4));if(rp){rp.done=true;plT=1;rp.bulb.material.color.set('#ffe27a');Q.perbaiki=(Q.perbaiki||0)+1;gxp(8);gt('Lampu jalan diperbaiki. Jalan yang terang lebih aman bagi warga.');if(reps.every(s=>s.done)){gxp(10);gt('Semua lampu diperbaiki! Lampu rusak baru muncul.');spawnReps()}hud();return}
  const sp=spots.find(s=>!s.done&&near(s,2.4));if(sp){sp.done=true;plT=1;const t=tree(sp.x,sp.z,.1);saplings.push([t,0]);planted++;Q.tree++;gxp(5);gt('Pohon ditanam. Pohon menyerap udara kotor dan memberi teduh.');if(planted>=3){gxp(15);gt('Misi menanam selesai! Tempat tanam baru muncul.');spawnSpots()}hud()}
 }
 function prompt(){let t='';if(carry)t=bins.some(b=>near(b,3))?`Tekan E: buang ${carry.name}`:'Bawa ke tempat sampah berwarna';else if(items.some(i=>!i.done&&near(i,2.2)))t='Tekan E: ambil sampah';else if(spots.some(s=>!s.done&&near(s,2.4)))t='Tekan E: tanam pohon';else if(reps.some(s=>!s.done&&near(s,2.4)))t='Tekan E: perbaiki lampu jalan';const e=$('#gprompt');e.hidden=!t;e.textContent=t}
 function outfit(){const o=Q.outfit||{c:0,cap:0};me.jm.forEach(m=>m.color.set(OC[o.c][1]));me.cap.visible=!!o.cap&&lv()>=2}
 function menu(){const o=Q.outfit||{c:0,cap:0};$('#gp').innerHTML=`<h3>Jeda</h3><p>Pakaian</p>${OC.map((c,i)=>`<button data-c="${i}" ${lv()<c[2]?'disabled':''} class="${o.c==i?'on':''}">${c[0]}${lv()<c[2]?' (level '+c[2]+')':''}</button> `).join('')}<p><button data-cap="1" ${lv()<2?'disabled':''}>Topi ${o.cap?'(dipakai)':lv()<2?'(level 2)':''}</button></p><p><button class="p" id="gres">Lanjut main</button> <button id="gx">Keluar</button></p>`}
 function pause(v){paused=v;$('#gp').hidden=!v;if(v)menu()}
 $('#gp').onclick=e=>{const d=e.target.dataset;if(d.c!==undefined){Q.outfit={c:+d.c,cap:(Q.outfit||{}).cap};sv('soraJunior',Q);outfit();menu()}if(d.cap){Q.outfit={c:(Q.outfit||{c:0}).c,cap:+!(Q.outfit||{}).cap};sv('soraJunior',Q);outfit();menu()}if(e.target.id=='gres')pause(false);if(e.target.id=='gx'){pause(false);if(!Riwayat.keluarGame())tutupGame()}};
 $('#gpause').onclick=()=>pause(!paused);$('#gact').onclick=()=>G.on&&!paused&&act();
 $('#gstart').onclick=()=>{$('#gt').hidden=true;paused=false;try{localStorage.soraGT=1}catch(e){}};
 const K={};addEventListener('keydown',e=>{if(!G.on)return;const k=e.key.toLowerCase();K[k]=1;if(k=='escape'&&$('#gt').hidden)pause(!paused);if(k=='e'&&!paused)act()});addEventListener('keyup',e=>K[e.key.toLowerCase()]=0);
 let jx=0,jy=0,jp=null,dp=null;const joy=$('#joy');
 joy.onpointerdown=e=>{jp=e.pointerId;joy.setPointerCapture(jp);mv(e)};joy.onpointermove=e=>{if(e.pointerId==jp)mv(e)};joy.onpointerup=joy.onpointercancel=()=>{jp=null;jx=jy=0;$('#knob').style.transform=''};
 function mv(e){const b=joy.getBoundingClientRect();let dx=(e.clientX-b.left-60)/50,dy=(e.clientY-b.top-60)/50;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}jx=dx;jy=-dy;$('#knob').style.transform=`translate(${dx*40}px,${dy*40}px)`}
 const cv=R.domElement;cv.onpointerdown=e=>{dp=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(!dp)return;yaw-=(e.clientX-dp[0])*.006;pitch=Math.max(.2,Math.min(1.2,pitch+(e.clientY-dp[1])*.004));dp=[e.clientX,e.clientY]};cv.onpointerup=cv.onpointercancel=()=>dp=null;
 cv.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(6,Math.min(22,dist+e.deltaY*.01))},{passive:false});
 const G={on:false,start(){this.on=true;pause(false);hud();outfit();let seen;try{seen=localStorage.soraGT}catch(e){}if(!seen){paused=true;$('#gt').hidden=false}}};
 let last=0,sp=0;const cur=new T.Vector3();
 (function loop(ms){requestAnimationFrame(loop);if(!G.on)return;const t=ms/1000,dt=Math.min(.05,t-last);last=t;
  const w=$('#gm').clientWidth,h=$('#gm').clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  if(!paused){
   let ix=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0)+jx,iy=(K.w||K.arrowup?1:0)-(K.s||K.arrowdown?1:0)+jy;const m=Math.hypot(ix,iy);if(m>1){ix/=m;iy/=m}
   const run=K.shift||m>.9&&jp!==null,v=(run?8:4.5)*Math.min(1,m);
   const fx=-Math.sin(yaw),fz=-Math.cos(yaw),vx=(fx*iy-fz*ix)*v,vz=(fz*iy+fx*ix)*v;sp=Math.hypot(vx,vz);
   if(cel<=0&&plT<=0){const ox=P.position.x,oz=P.position.z;P.position.x+=vx*dt;P.position.z+=vz*dt;
    if(Math.abs(P.position.z+14)<2.6&&Math.abs(P.position.x)>2.2)P.position.z=oz;
    obs.forEach(o=>{const dx=P.position.x-o[0],dz=P.position.z-o[1],d=Math.hypot(dx,dz);if(d<o[2]){P.position.x=o[0]+dx/d*o[2];P.position.z=o[1]+dz/d*o[2]}});
    P.position.x=Math.max(-36,Math.min(36,P.position.x));P.position.z=Math.max(-36,Math.min(36,P.position.z));
    if(sp>.1){let a=Math.atan2(vx,vz)-face;a=Math.atan2(Math.sin(a),Math.cos(a));face+=a*Math.min(1,dt*12);P.rotation.y=face}}else sp=0;
   cel-=dt;plT-=dt;pose(me,sp,t,!!carry,cel>0,plT);
   cars.forEach(c=>{c.position.x+=c.userData.d*5*dt;if(Math.abs(c.position.x)>45)c.position.x=-45*c.userData.d;c.rotation.y=c.userData.d>0?0:Math.PI});
   npcs.forEach(n=>{n.g.position.x+=n.d*1.4*dt;if(Math.abs(n.g.position.x)>26)n.d*=-1;n.g.rotation.y=n.d>0?Math.PI/2:-Math.PI/2;pose(n,2,t,false,false,0)});
   sway.forEach((g,i)=>g.rotation.z=Math.sin(t+i)*.03);saplings.forEach(s=>{s[1]=Math.min(1,s[1]+dt*.4);s[0].scale.setScalar(.1+.9*s[1])});
   rip.forEach((r,i)=>{r.position.x+=dt*2;if(r.position.x>42)r.position.x=-42});clouds.forEach(c=>{c.position.x+=dt*.8;if(c.position.x>46)c.position.x=-46});
   birds.forEach((b,i)=>{const a=t*.5+i*1.6;b.position.set(Math.cos(a)*(10+i*2),13+Math.sin(t*3+i),Math.sin(a)*(10+i*2));b.rotation.z=Math.sin(t*12)*.4});
   items.forEach(i=>{if(!i.held&&i!==carry)i.m.position.y=Math.abs(Math.sin(t*2+i.x))*.25});
   prompt();sun.position.set(P.position.x+20,30,P.position.z+10);sun.target.position.copy(P.position)}
  cur.lerp(new T.Vector3(P.position.x,1.8,P.position.z),.15);cam.position.set(cur.x+Math.sin(yaw)*Math.cos(pitch)*dist,cur.y+Math.sin(pitch)*dist,cur.z+Math.cos(yaw)*Math.cos(pitch)*dist);cam.lookAt(cur);
  R.render(sc,cam)})(0);
 outfit();hud();
 return G}

let GM=null;
const tutupGame=()=>{if(GM)GM.on=false;$('#gp').hidden=true;$('#gm').hidden=true};
async function bukaGame(){const b=$('#play3d');if(b)b.disabled=true;const ada=await muat3D();if(b)b.disabled=false;if(!ada)return toast('Game belum bisa dimuat. Periksa internet Anda, lalu coba lagi.');if(view!=='junior')return;$('#gm').hidden=false;try{if(!GM)GM=game();GM.start();Riwayat.game()}catch(e){$('#gm').hidden=true;toast('Perangkat ini belum mendukung game 3D.')}}
HOOK.junior=jr;
