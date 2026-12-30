'use strict';
// SORA Digital City: diorama kota 3D. Dekorasi kota hanya hiasan; posisi pin dan statistik sektor berasal dari database.
const VERIF=['terverifikasi','ditugaskan','dikerjakan','menunggu_validasi','selesai','dibuka_kembali'];
const KAT_LING=['Sampah menumpuk','Saluran tersumbat','Lingkungan lainnya'],KAT_INFRA=['Jalan rusak','Lampu jalan mati','Fasilitas rusak'];
const SEK=['A1','A2','A3','B1','B2','B3','C1','C2','C3'];
const KALUR=['Warga memotret sampah dan menandai lokasinya.','Admin memverifikasi laporan.','Petugas menuju lokasi dan membersihkannya.','Selesai. Warga mendapat kabar.'];
// pustaka 3D dimuat terpisah, supaya peta dan data laporan tidak menunggu atau ikut gagal
let tigaD;const muat3D=()=>window.THREE?Promise.resolve(true):tigaD=tigaD||new Promise(r=>{const s=document.createElement('script');s.src='vendor/three.min.js';s.onload=()=>r(!!window.THREE);s.onerror=()=>{tigaD=null;s.remove();r(false)};document.head.append(s)});
const City=(()=>{
 let T,rd,sc,cam,pins,hotG,selG,ray,box,ok=false,mode='normal',th=.785,el=.62,dist=84,tg,allArea=[],bb=null,stat=[],pts=new Map(),pgap=0,down=null,moved=0,evs=[],selSek=null;
 const LANGIT={pagi:{h:0xfff1dc,g:0xb7a68a,hi:.78,s:0xffd2a1,si:.6,p:[34,20,10],f:'#ffdcb0',n:0},siang:{h:0xeaf4ff,g:0x9aa78a,hi:.82,s:0xfff1d6,si:.66,p:[26,38,16],f:'#a9e0fb',n:0},sore:{h:0xffd9bf,g:0x9a7a78,hi:.72,s:0xff9a5c,si:.75,p:[-34,18,14],f:'#ffb566',n:.35},malam:{h:0x7f9fe0,g:0x26304f,hi:.55,s:0x9db8ff,si:.28,p:[-20,34,18],f:'#16325c',n:1}};
 let waktu='siang',langitNow,hemi,sun,lampu,hujan=null,hujanOn=false;const nyala=[],lompat=[];
 const blds=[],cars=[],npcs=[],clouds=[],waters=[],occ=[],texC={};let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const Q={hemat:{pr:1,sh:0,n:70},normal:{pr:1.5,sh:1024,n:130},tinggi:{pr:2,sh:2048,n:190}};
 let qual=(()=>{try{const s=localStorage.q3d;if(Q[s])return s}catch(e){}return matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator.hardwareConcurrency||4)<=4?'hemat':'normal'})();
 const M=(g,c,x,y,z,p,o)=>{const m=new T.Mesh(g,new T.MeshLambertMaterial(Object.assign({color:c},o||{})));m.position.set(x,y,z);m.castShadow=Q[qual].sh>0;m.receiveShadow=true;(p||sc).add(m);return m};
 const B=(w,h,d)=>new T.BoxGeometry(w,h,d),Cy=(a,b,h,n)=>new T.CylinderGeometry(a,b,h,n||12),Sp=r=>new T.SphereGeometry(r,12,8);
 const pk=a=>a[Math.floor(rnd()*a.length)];
 function facade(base,lit){const k=base+lit;if(texC[k])return texC[k];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,64,64);for(let y=6;y<64;y+=16)for(let x=6;x<64;x+=16){g.fillStyle=rnd()<lit?'#ffe7a0':'#6f9bc2';g.fillRect(x,y,9,9);g.fillStyle='#ffffff30';g.fillRect(x,y,9,2)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;const d=g.getImageData(0,0,64,64),q=d.data;for(let i=0;i<q.length;i+=4)if(!(q[i]>245&&q[i+1]>215&&q[i+2]>140&&q[i+2]<195))q[i]=q[i+1]=q[i+2]=0;const e=document.createElement('canvas');e.width=e.height=64;e.getContext('2d').putImageData(d,0,0);t.lampu=new T.CanvasTexture(e);t.lampu.wrapS=t.lampu.wrapT=T.RepeatWrapping;return texC[k]=t}
 function bld(x,z,w,d,h,base,tipe,lit){const f0=facade(base,lit||.35),t=f0.clone();t.needsUpdate=true;t.repeat.set(Math.max(1,w/2.2),Math.max(1,h/2.1));const m=M(B(w,h,d),'#ffffff',x,h/2,z,null,{map:t,emissiveMap:f0.lampu,emissive:'#000000'});nyala.push(m.material);m.userData={tipe};blds.push(m);occ.push([x-w/2-.2,z-d/2-.2,x+w/2+.2,z+d/2+.2]);const rf=M(B(w+.2,.25,d+.2),'#4d5b6b',x,h+.12,z);rf.userData={tipe};blds.push(rf);m.userData.g=rf.userData.g=[[m,h/2],[rf,h+.12]];return m}
 function house(x,z){const cols=['#f6d9b0','#f2c6c0','#cfe3f5','#e6e9bd'],roofs=['#c8553d','#b4492f','#d9703d'],w=1.9,d=1.7,h=1.1,f0=facade(pk(cols),.2),t=f0.clone();t.needsUpdate=true;t.repeat.set(1,.6);const b=M(B(w,h,d),'#ffffff',x,h/2,z,null,{map:t,emissiveMap:f0.lampu,emissive:'#000000'});nyala.push(b.material);b.userData={tipe:'Perumahan'};blds.push(b);const r=M(new T.ConeGeometry(1.5,.9,4),pk(roofs),x,h+.45,z);r.rotation.y=Math.PI/4;r.scale.set(1.05,1,.95);r.userData={tipe:'Perumahan'};blds.push(r);b.userData.g=r.userData.g=[[b,h/2],[r,h+.45]];M(B(.4,.7,.06),'#7a5438',x,.35,z+d/2+.01);occ.push([x-1.1,z-1,x+1.1,z+1])}
 const flat=(x,z,w,d,c,y,h)=>M(B(w,h||.06,d),c,x,(y||0)+(h||.06)/2,z);
 function mkWater(w,d,x,z,y,c){const cv=document.createElement('canvas');cv.width=128;cv.height=32;const g=cv.getContext('2d');g.fillStyle=c;g.fillRect(0,0,128,32);g.strokeStyle='#ffffff66';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();for(let k=0;k<=128;k+=4)g.lineTo(k,4+i*8+Math.sin(k/10+i)*2);g.stroke()}const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w/6,d/3);const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;sc.add(m);waters.push(t);return m}
 function car(col,x,z,ax,dir,sp,big){const g=new T.Group(),L=big?2.2:1.2;M(B(L,.45,.7),col,0,.4,0,g);if(!big)M(B(.7,.38,.64),'#dff1ff',-.05,.8,0,g);else M(B(L-.2,.5,.66),'#e9f2fb',0,.85,0,g);[-.4,.4].forEach(a=>[-.34,.34].forEach(b=>M(Cy(.16,.16,.12,10),'#222',a*(L/1.2),.18,b,g).rotation.x=Math.PI/2));g.position.set(x,0,z);g.rotation.y=ax==='x'?(dir>0?0:Math.PI):(dir>0?-Math.PI/2:Math.PI/2);sc.add(g);cars.push({g,ax,dir,sp,lim:19.5})}
 function npc(x,z,ax,len){const g=new T.Group();M(Cy(.12,.14,.45,8),pk(['#e5405e','#2f90ff','#f26a1b','#12a866','#8b5cf6']),0,.4,0,g);M(Sp(.12),'#e8b890',0,.76,0,g);g.position.set(x,0,z);sc.add(g);npcs.push({g,ax,o:ax==='x'?x:z,len,ph:rnd()*6,sp:.5+rnd()*.4,d:rnd()<.5?1:-1})}
 function build(){
  M(B(41,.7,41),'#b8b09f',0,-1.15,0);M(B(39,1.2,39),'#dcd5c6',0,-.6,0);
  const grass='#a8d996',paving='#e9e3d7';flat(0,5.3,38,27.4,grass,0,.08);flat(0,-15,38,8,grass,0,.08);
  mkWater(38,3.2,0,-10,.05,'#5fb4e0');flat(0,-8.3,38,.35,'#98a2ad',0,.28);flat(0,-11.7,38,.35,'#98a2ad',0,.28);
  const road=(x,z,w,d)=>{flat(x,z,w+1.1*(w<d?1:0),d+1.1*(w>=d?1:0),'#efe9df',.08,.04);return flat(x,z,w,d,'#4b5563',.1,.04)};
  const dash=(x,z,ax,len)=>{for(let k=-len/2+.6;k<len/2;k+=1.7)M(B(ax==='x'?.8:.14,.02,ax==='x'?.14:.8),'#f1f1f1',ax==='x'?x+k:x,.145,ax==='x'?z:z+k)};
  road(0,0,38,2.4);dash(0,0,'x',38);road(0,9,38,2.4);dash(0,9,'x',38);road(0,4.8,2.4,27.6);road(-9,13.5,2.4,9.4);road(9,13.5,2.4,9.4);road(0,-15,2.4,8);
  for(let z=-8;z<18;z+=1.7)M(B(.14,.02,.8),'#f1f1f1',0,.145,z+.3);
  M(B(2.8,.35,4),'#8a93a0',0,.12,-10);M(B(2.4,.06,4),'#4b5563',0,.31,-10);[-1.3,1.3].forEach(s=>M(B(.12,.55,4),'#d1d5db',s,.55,-10));[-1.2,1.2].forEach(s=>[-1.4,1.4].forEach(t=>M(Cy(.2,.25,1.6,8),'#8a93a0',s,-.7,-10+t)));
  M(B(1.4,.18,4),'#a8744a',10,.14,-10);[-.6,.6].forEach(s=>M(B(.08,.4,4),'#7a5438',10+s,.45,-10));
  flat(-9.7,-4.8,15.5,6.4,'#8fd081',.08,.04);flat(-9.7,-4.8,14,.6,'#efe6d3',.12,.03);flat(-9.7,-6.3,.6,2.6,'#efe6d3',.12,.03);flat(-9.7,-3.4,.6,2.6,'#efe6d3',.12,.03);
  mkWater(3.6,2.6,-13.5,-5,.13,'#7cc8ee');M(Cy(1.9,2,.12,24),'#c9c2b2',-13.5,.1,-5).scale.set(1,1,.75);
  {const x=-6,z=-4.4;[-.9,.9].forEach(a=>[-.9,.9].forEach(b=>M(Cy(.08,.08,1.6,6),'#f1f5f9',x+a,.85,z+b)));const r=M(new T.ConeGeometry(1.6,.7,4),'#f26a1b',x,1.9,z);r.rotation.y=Math.PI/4;blds.push(r);r.userData={tipe:'Taman Kota (gazebo)'}}
  {const x=-3.6,z=-2.6;[-.7,.7].forEach(s=>M(B(.08,1.4,.08),'#7a5438',x+s,.7,z));M(B(1.6,.08,.08),'#7a5438',x,1.4,z);M(B(.4,.06,.2),'#f5b301',x,.6,z)}
  [[-10.4,-2.3],[-8.8,-7.3]].forEach(([x,z])=>M(B(1.4,.18,.4),'#a8744a',x,.3,z));[['#2fa567',-3.1],['#2f90ff',-2.6],['#e5405e',-2.1]].forEach(([c,x])=>M(B(.4,.6,.4),c,x,.38,-1.9));
  occ.push([-17.5,-8.2,-2.4,-1.4]);
  flat(10,-4.8,15,6.4,'#dbe9d0',.08,.04);bld(12,-5.6,5.6,3,2.8,'#cfe8d6','Pusat Daur Ulang',.15);[['#2fa567',11],['#2f90ff',12.2],['#e5405e',13.4]].forEach(([c,x])=>{M(B(1,1.2,.9),c,x,.6,-2.9);M(B(1.1,.12,1),'#222',x,1.26,-2.9)});
  for(let i=0;i<5;i++)M(B(1,.05,.6),'#1e3a5f',10+i*1.05,3.05,-5.6).rotation.x=-.3;
  M(B(2.4,.9,1),'#f26a1b',5.5,.55,-6.4);house(3.5,-3.4);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)house(-16+i*2.7,2.4+j*2.9);
  bld(-6.3,2.8,2.2,2.2,11,'#7fa6cf','Perkantoran',.4);bld(-3.4,3,2.4,2.4,15,'#5f86b3','Perkantoran',.45);bld(-6,6.2,2.6,2.2,7,'#9fb8d6','Perkantoran',.3);bld(-2.6,6.4,2.2,2,5,'#d6c9b4','Perkantoran',.25);
  bld(2.4,2.8,2.4,2.4,9,'#6f9bc2','Perkantoran',.4);bld(5.8,3,2.2,2.2,12,'#8bb2d8','Perkantoran',.4);bld(2.6,6.4,2.4,2,6,'#e0c9a8','Perkantoran',.3);bld(6,6.3,2.4,2.2,4.5,'#c9d9c2','Perkantoran',.25);
  [['#f2b8a0',11.4,2.7,3.4],['#f6d48a',14.4,2.8,3],['#b9d6a4',17,2.9,2.4],['#a9c7ec',11.6,6.2,2.6],['#f2a4b8',14.6,6.2,3.4]].forEach(([c,x,z,h])=>{bld(x,z,2.5,2.3,h,c,'Area Perdagangan',.25);M(B(2.6,.14,.7),pk(['#e5405e','#2f90ff','#12a866','#f5b301']),x,1.1,z+1.4)});
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){house(-16+i*2.7,11.4+j*2.9);house(11.2+i*2.7,11.4+j*2.9)}
  flat(-4.5,13.8,6.6,7,'#d7e5c8',.08,.04);bld(-6.4,11.6,4.6,1.8,3,'#f3e3b8','Sekolah',.1);bld(-2.9,13,1.8,4.4,3,'#f3e3b8','Sekolah',.1);flat(-5.4,15.7,2.6,2,'#6aa7e8',.1,.03);M(Cy(.04,.04,3,6),'#cbd5e1',-3.6,1.6,16.4);M(B(.7,.45,.04),'#e5405e',-3.25,2.8,16.4);
  flat(4.5,13.8,6.6,7,paving,.08,.04);bld(3.2,12,3.6,2.4,3.2,'#f4f7fb','Fasilitas Umum (puskesmas)',.15);M(B(1,.22,.08),'#e5405e',3.2,3.2,13.25);M(B(.22,1,.08),'#e5405e',3.2,3.2,13.25);bld(6.4,15.2,2.8,2.4,4,'#e9d9bf','Fasilitas Umum (balai warga)',.15);
  const N=Q[qual].n,ins=(g,col,n)=>{const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:col}),n);m.castShadow=Q[qual].sh>0;sc.add(m);return m};
  const trunk=ins(Cy(.1,.14,.9,6),'#7a5438',N),crown=ins(new T.IcosahedronGeometry(.8,0),'#4fb673',N),crown2=ins(new T.ConeGeometry(.7,1.5,7),'#2f9a5f',N);
  const zones=[[-17.5,-8,-2.2,-1.5],[-17.5,-17.5,17.5,-12],[-17.5,-17.5,17.5,-12],[2.6,-8,17.8,-6.2],[-7.8,10.3,-1.2,17.5],[-17.8,16.6,-10.4,17.9],[10.4,16.6,17.8,17.9]];
  const free=(x,z)=>!occ.some(o=>x>o[0]&&x<o[2]&&z>o[1]&&z<o[3])&&Math.abs(z)>1.8&&Math.abs(z-9)>1.8&&!(Math.abs(x)<1.8&&z>-8.6)&&!(Math.abs(x+9)<1.8&&z>0)&&!(Math.abs(x-9)<1.8&&z>0)&&!(z<-8.2&&z>-11.8)&&Math.hypot(x+13.5,z+5)>2.6;
  let ti=0,tries=0;const dm=new T.Object3D(),setI=(m,i,x,y,z,s)=>{dm.position.set(x,y,z);dm.scale.setScalar(s);dm.updateMatrix();m.setMatrixAt(i,dm.matrix)};
  while(ti<N&&tries<4000){tries++;const zn=pk(zones),x=zn[0]+rnd()*(zn[2]-zn[0]),z=zn[1]+rnd()*(zn[3]-zn[1]);if(Math.abs(x)>18||Math.abs(z)>18||!free(x,z))continue;const s=.8+rnd()*.7;setI(trunk,ti,x,.45*s,z,s);if(rnd()<.6){setI(crown,ti,x,1.3*s,z,s);setI(crown2,ti,0,-50,0,.01)}else{setI(crown2,ti,x,1.5*s,z,s);setI(crown,ti,0,-50,0,.01)}ti++}
  trunk.count=crown.count=crown2.count=ti;
  const lampP=ins(Cy(.05,.07,2.2,6),'#7d879f',40),lampB=ins(Sp(.2),'#ffe27a',40);lampB.material.emissive=new T.Color('#b59b30');lampu=lampB.material;let li=0;
  for(let x=-16;x<=16;x+=4){if(Math.abs(x)<1.5)continue;[-1.8,1.8].forEach(s=>{if(li<40){setI(lampP,li,x,1.1,s,1);setI(lampB,li,x,2.3,s,1);li++}})}lampP.count=lampB.count=li;
  [['#e5405e',-14,-.6,1],['#f5b301',-5,-.6,1],['#2f90ff',8,-.6,1],['#12a866',14,.6,-1],['#f26a1b',3,.6,-1],['#e5e7eb',-8,.6,-1]].forEach(([c,x,z,d],i)=>car(c,x,z,'x',d,2.2+i*.12));
  [['#8b5cf6',-12,8.4,1],['#2f90ff',7,8.4,1],['#e5405e',-4,9.6,-1],['#f5b301',13,9.6,-1]].forEach(([c,x,z,d],i)=>car(c,x,z,'x',d,2+i*.1));
  [['#f26a1b',-.6,5,1],['#12a866',.6,12,-1],['#2f90ff',-.6,-5,1],['#e5405e',.6,16,-1]].forEach(([c,x,z,d],i)=>car(c,x,z,'z',d,1.8+i*.15));
  car('#2f90ff',-20,.6,'x',-1,1.6,true);
  for(let i=0;i<10;i++){const ax=i%2?'x':'z';npc(ax==='x'?-14+rnd()*28:(i%4<2?-1.9:1.9),ax==='x'?(i%3?1.9:-1.9):-2+rnd()*8,ax,14)}
  for(let i=0;i<7;i++){const g=new T.Group();[0,1.3,-1.2].forEach(o=>{const m=M(Sp(1.6-Math.abs(o)*.3),'#ffffff',o,0,0,g);m.castShadow=false;m.material.transparent=true;m.material.opacity=.92});const a=rnd()*6.28,r=50+rnd()*10;g.position.set(Math.cos(a)*r,14+rnd()*6,Math.sin(a)*r);g.userData={a,r};sc.add(g);clouds.push(g)}
 }
 function mapProj(r){return [(r.lng_publik-bb.cLo)/bb.span*28,-(r.lat_publik-bb.cLa)/bb.span*28]}
 function sekIdx(x,z){return (z<-6?0:z<6?1:2)*3+(x<-6?0:x<6?1:2)}
 function init(){if(ok)return true;box=$('#kBox');T=window.THREE;if(!T){fallback(true,true);return false}
  try{rd=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});if(!rd.getContext())throw 0}catch(e){fallback(true,true);return false}
  rd.setPixelRatio(Math.min(devicePixelRatio,Q[qual].pr));rd.shadowMap.enabled=Q[qual].sh>0;rd.shadowMap.type=T.PCFSoftShadowMap;box.append(rd.domElement);
  sc=new T.Scene();sc.fog=new T.Fog('#a9e0fb',150,290);cam=new T.PerspectiveCamera(30,1,1,300);tg=new T.Vector3();ray=new T.Raycaster();
  hemi=new T.HemisphereLight(0xeaf4ff,0x9aa78a,.8);sc.add(hemi);sun=new T.DirectionalLight(0xfff1d6,.62);sun.position.set(26,38,16);if(Q[qual].sh){sun.castShadow=true;sun.shadow.mapSize.set(Q[qual].sh,Q[qual].sh);Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:5,far:120})}sc.add(sun);
  pins=new T.Group();hotG=new T.Group();selG=new T.Group();sc.add(pins,hotG,selG);build();cahaya(1);
  const E=rd.domElement;E.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
  E.onpointerdown=e=>{E.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);down=[e.clientX,e.clientY,e.button,e.shiftKey];moved=0;pgap=0};
  E.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o){hover(e);return}pts.set(e.pointerId,e);const dx=e.clientX-o.clientX,dy=e.clientY-o.clientY;
   if(pts.size===2){const [a,b]=[...pts.values()],g=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pgap)dist=Math.max(30,Math.min(135,dist*pgap/g));pgap=g;moved=99}
   else if(down&&(down[2]===2||down[3])){const k=dist*.0016;tg.x-=Math.cos(th)*dx*k+Math.sin(th)*dy*k;tg.z+=Math.sin(th)*dx*k-Math.cos(th)*dy*k;tg.x=Math.max(-14,Math.min(14,tg.x));tg.z=Math.max(-14,Math.min(14,tg.z));moved+=Math.abs(dx)+Math.abs(dy)}
   else{th-=dx*.006;if(e.pointerType==='mouse')el=Math.max(.25,Math.min(1.3,el+dy*.004));moved+=Math.abs(dx)+Math.abs(dy)}};
  E.onpointerup=E.onpointercancel=e=>{pts.delete(e.pointerId);if(e.type==='pointerup'&&moved<6&&down)klik(e);down=null};
  E.oncontextmenu=e=>e.preventDefault();E.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();dist=Math.max(30,Math.min(135,dist*(e.deltaY>0?1.1:.9)))},{passive:false});
  const sim=simulasi();const calm=()=>window.calm||matchMedia('(prefers-reduced-motion: reduce)').matches;let last=0;
  (function loop(ms){requestAnimationFrame(loop);if(view!=='peta'||document.hidden||box.hidden)return;const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;
   if(E.width!==Math.round(w*rd.getPixelRatio())){rd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
   const dd=dist*Math.max(1,0.9/cam.aspect);cam.position.set(tg.x+Math.sin(th)*Math.cos(el)*dd,tg.y+Math.sin(el)*dd,tg.z+Math.cos(th)*Math.cos(el)*dd);cam.lookAt(tg.x,tg.y+6,tg.z);
   const t=ms/1000,dt=Math.min(.05,t-(last||t));last=t;
   if(!calm()){waters.forEach(x=>x.offset.x+=dt*.03);cars.forEach(c=>{const p=c.ax==='x'?'x':'z';c.g.position[p]+=c.dir*c.sp*dt;if(Math.abs(c.g.position[p])>c.lim)c.g.position[p]=-c.dir*c.lim});
    npcs.forEach(n=>{n.o+=n.d*n.sp*dt;if(n.ax==='x'){n.g.position.x=n.o;if(Math.abs(n.o)>n.len)n.d*=-1}else{n.g.position.z=n.o;if(n.o>9||n.o<-6)n.d*=-1}n.g.position.y=Math.abs(Math.sin(t*6+n.ph))*.04});
    clouds.forEach(c=>{const u=c.userData;u.a+=dt*.015;c.position.x=Math.cos(u.a)*u.r;c.position.z=Math.sin(u.a)*u.r});pins.children.forEach((g,i)=>{if(g.userData.on&&g.children[1])g.children[1].scale.setScalar(1+Math.sin(t*3+i)*.1)})}
   if(langitNow!==waktu)cahaya(calm()?1:Math.min(1,dt*2.6));pantul(dt);gerimis(dt,calm());sim(dt,calm());rd.render(sc,cam)})(0);
  ok=true;return true}
 // cahaya berpindah halus ke waktu yang dipilih; jendela dan lampu jalan menyala saat malam
 let kini;function cahaya(k){const L=LANGIT[waktu],c=x=>new T.Color(x);if(!kini)kini={n:L.n,sisa:0};if(kini.w!==waktu){kini.w=waktu;kini.sisa=2.2}kini.sisa-=k;if(kini.sisa<=0||k===1)k=1;
  hemi.color.lerp(c(L.h),k);hemi.groundColor.lerp(c(L.g),k);hemi.intensity+=(L.hi-hemi.intensity)*k;sun.color.lerp(c(L.s),k);sun.intensity+=(L.si-sun.intensity)*k;sun.position.lerp(new T.Vector3(...L.p),k);sc.fog.color.lerp(c(L.f),k);kini.n+=(L.n-kini.n)*k;
  nyala.forEach(m=>m.emissive.setScalar(kini.n*.95));pinTerang();lampu.emissive.set('#b59b30').lerp(c('#ffe27a'),kini.n);if(k===1)langitNow=waktu}
 // pin laporan tetap terbaca di kota yang gelap
 function pinTerang(){pins.traverse(o=>{if(o.material&&o.material.emissive){o.material.emissive.copy(o.material.color);o.material.emissiveIntensity=kini.n*.6}})}
 function pantul(dt){for(let i=lompat.length-1;i>=0;i--){const o=lompat[i];o.t+=dt;const s=o.t>1.1?1:1+Math.sin(o.t*15)*.22*Math.exp(-o.t*4);o.g.forEach(([m,y])=>{m.scale.y=s;m.position.y=y*s});if(s===1&&o.t>1.1)lompat.splice(i,1)}}
 function gerimis(dt,diam){if(!hujanOn){if(hujan)hujan.visible=false;return}
  if(!hujan){const n=qual==='hemat'?220:420,a=new Float32Array(n*6);for(let i=0;i<n;i++){const x=(Math.random()-.5)*48,y=Math.random()*30,z=(Math.random()-.5)*48;a.set([x,y,z,x+.12,y+1.3,z],i*6)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));hujan=new T.LineSegments(g,new T.LineBasicMaterial({color:0xe6f5ff,transparent:true,opacity:.75}));hujan.frustumCulled=false;sc.add(hujan)}
  hujan.visible=true;if(diam)return;const p=hujan.geometry.attributes.position,a=p.array;for(let i=1;i<a.length;i+=6){const d=dt*30;a[i]-=d;a[i+3]-=d;if(a[i]<0){a[i]+=30;a[i+3]+=30}}p.needsUpdate=true}
 // Simulasi alur pelaporan di layar awal (bukan data asli)
 function simulasi(){const P=3,sampah=new T.Group(),pin=new T.Group(),mobil=new T.Group();
  [[0,0],[.6,.2],[-.6,.3],[.1,.6]].forEach(([x,z])=>M(B(.6,.6,.6),'#4b5563',P+x,.4,10.4+z,sampah));
  M(Sp(1),'#ffffff',0,0,0,pin);M(new T.ConeGeometry(.7,1.7,16),'#ffffff',0,-1.3,0,pin).rotation.x=Math.PI;M(Sp(.4),'#0b1f3a',0,0,.75,pin);
  M(B(2.2,1,.9),'#ffffff',0,.8,0,mobil);M(B(.8,.8,.9),'#0b1f3a',1.5,.7,0,mobil);
  const ring=new T.Mesh(new T.RingGeometry(1.2,1.6,36),new T.MeshBasicMaterial({color:0xffffff,transparent:true,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(P,.3,10.4);sc.add(sampah,pin,mobil,ring);
  const K=KALUR,li=$$('#iL li');let t=0,tahap=-1;
  return (dt,diam)=>{if(!diam)t+=dt;const u=diam?13:t%14,s=Math.min(3,Math.floor(u/3.5));
   if(s!==tahap){tahap=s;li.forEach((e,i)=>e.classList.toggle('on',i<=s));$('#iK').textContent=K[s]}
   const j=Math.min(u/1.2,1);pin.position.set(P,4+(1-j*j)*12+Math.sin(t*3)*.2,10.4);
   mobil.position.set(-18+Math.max(0,Math.min((u-7)/2.5,1))*(P+18),0,9.3);sampah.visible=u<10.5;ring.visible=s<3;
   const d=(t*1.2)%1;ring.scale.setScalar(1+d*2);ring.material.opacity=1-d}}
 function hover(e){if(!rd)return;const h=cast(e),tip=$('#kTip');if(!h){tip.hidden=true;return}let txt='';if(h.pin){const r=R.get(h.pin);txt=r?`${r.no}: ${r.judul}`:''}else if(h.bld)txt=`${h.bld} (hiasan, coba klik)`;else txt='Sektor '+SEK[sekIdx(h.p.x,h.p.z)];
  const b=box.getBoundingClientRect();tip.textContent=txt;tip.hidden=!txt;tip.style.left=Math.max(4,Math.min(e.clientX-b.left+14,b.width-190))+'px';tip.style.top=Math.max(4,e.clientY-b.top+14)+'px';box.style.cursor=h.pin?'pointer':'grab'}
 function cast(e){const b=rd.domElement.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam);
  const hp=ray.intersectObjects(pins.children,true)[0];if(hp){let o=hp.object;while(o&&!o.userData.id)o=o.parent;if(o)return {pin:o.userData.id,p:hp.point}}
  const hb=ray.intersectObjects(blds,false)[0];if(hb)return {bld:hb.object.userData.tipe,g:hb.object.userData.g,p:hb.point};
  const v=new T.Vector3();if(ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),v)&&Math.abs(v.x)<19&&Math.abs(v.z)<19)return {p:v};return null}
 function klik(e){const h=cast(e);if(!h)return;if(h.g&&!lompat.some(o=>o.g===h.g)&&!matchMedia('(prefers-reduced-motion: reduce)').matches)lompat.push({g:h.g,t:0});if(h.pin){const r=R.get(h.pin);info(h.pin);if(r)toast(r.no+': '+r.judul);return}sektor(sekIdx(h.p.x,h.p.z),h.bld)}
 // geometri dan bahan dibuang dari memori GPU, supaya kota tidak makin berat setiap data berubah
 const dispose=g=>{while(g.children.length){const a=g.children[0];g.remove(a);a.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}};let hotKe=0;
 function terpilih(){const k=$('#kKat').value,s=$('#kSt').value,p=+$('#kPer').value,lim=p?Date.now()-p*864e5:0;
  return allArea.filter(r=>(!k||r.kategori===k)&&(s===''||(s==='aktif'?ACTIVE.includes(r.status):r.status==='selesai'))&&(!lim||new Date(r.created_at)>=lim)&&(mode!=='lingkungan'||KAT_LING.includes(r.kategori))&&(mode!=='infra'||KAT_INFRA.includes(r.kategori)))}
 function hitung(L){stat=SEK.map(()=>({aktif:0,selesai:0,total:0,telat:0,kat:{},L:[]}));if(!bb)return;L.forEach(r=>{const [x,z]=mapProj(r),s=stat[sekIdx(x,z)];s.total++;s.L.push(r);if(r.status==='selesai')s.selesai++;else if(ACTIVE.includes(r.status))s.aktif++;if(typeof telat==='function'&&telat(r))s.telat++;s.kat[r.kategori]=(s.kat[r.kategori]||0)+1})}
 function muat(){if(!ok&&!init()){fallbackIsi();return}
  dispose(pins);dispose(hotG);dispose(selG);const L=terpilih();hitung(L);
  if(bb&&mode!=='komunitas'){const cell={};L.forEach(r=>{const [x0,z0]=mapProj(r),k=r.lat_publik.toFixed(3)+','+r.lng_publik.toFixed(3),i=cell[k]=(cell[k]||0)+1,a=i*2.4,rr=i>1?.9+.2*i:0,g=new T.Group();g.position.set(x0+Math.cos(a)*rr,0,z0+Math.sin(a)*rr);
   const done=r.status==='selesai',act=ACTIVE.includes(r.status),late=typeof telat==='function'&&telat(r),dim=mode==='bersih'&&!done,k2=dim?.55:1,col=dim?'#9aa3ad':ST[r.status][1];g.userData={id:r.id,on:act&&!dim};g.scale.setScalar(1.45);
   const head=new T.Group();g.add(head);M(Cy(.06,.06,3.4,6),col,0,1.7,0,g);
   if(done){M(B(1.1,.7,.07),'#12a866',.6,3.1,0,head);M(Cy(.5,.55,.12,16),KAT_WARNA[r.kategori]||'#888',0,.06,0,g)}
   else{const c=M(new T.ConeGeometry(.5*k2,1.1*k2,12),col,0,3.6,0,head);c.rotation.x=Math.PI;M(Sp(.55*k2),col,0,4.4*k2+.2,0,head);M(Cy(.5,.5,.1,16),KAT_WARNA[r.kategori]||'#888',0,.05,0,g)}
   if(mode==='infra'&&late){const rg=M(new T.TorusGeometry(1.2,.12,8,28),'#d6334f',0,.2,0,g);rg.rotation.x=Math.PI/2}
   pins.add(g)});pinTerang();heat();hot()}
  panel();if(selSek!=null&&mode!=='komunitas')sektor(selSek)}
 function heat(){if(mode==='normal'||mode==='komunitas')return;const f=s=>mode==='bersih'?s.selesai:mode==='infra'?s.telat*2+s.aktif:s.aktif,mx=Math.max(1,...stat.map(f));
  stat.forEach((s,i)=>{const v=f(s);if(!v)return;const c=mode==='bersih'?'#12a866':mode==='infra'?'#f26a1b':'#d6334f',m=new T.Mesh(new T.BoxGeometry(11.6,.05,11.6),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.12+.4*v/mx}));m.position.set((i%3-1)*12,.35,(Math.floor(i/3)-1)*12);hotG.add(m)})}
 async function hot(){const ke=++hotKe;if(!bb||mode==='normal'||mode==='komunitas'||mode==='bersih')return;try{const rows=await need(sb.rpc('insight_wilayah'));if(!hotG||ke!==hotKe)return;rows.forEach(x=>{const [px,pz]=mapProj({lat_publik:+x.lat,lng_publik:+x.lng});if(Math.abs(px)>17||Math.abs(pz)>17)return;const m=new T.Mesh(new T.TorusGeometry(1+Math.min(x.total,6)*.25,.1,8,32),new T.MeshBasicMaterial({color:x.berulang?0xd6334f:0xf5b301,transparent:true,opacity:.85}));m.rotation.x=Math.PI/2;m.position.set(px,.5,pz);hotG.add(m)})}catch(e){}}
 function rekom(s){if(typeof Smart!=='undefined'&&Smart.rekomSektor)return Smart.rekomSektor(s);const d=Object.entries(s.kat).sort((a,b)=>b[1]-a[1])[0];if(!s.total)return 'Belum ada laporan di sektor ini.';if(s.telat)return 'Periksa tugas yang melewati tenggat di sektor ini.';if(d&&d[1]>=3)return `Masalah "${d[0]}" berulang. Pertimbangkan pemeriksaan berkala.`;return 'Pantau perkembangan laporan aktif.'}
 function sektor(i,tipe){selSek=i;if(selG){dispose(selG);const m=new T.Mesh(new T.BoxGeometry(11.6,.08,11.6),new T.MeshBasicMaterial({color:0x2f90ff,transparent:true,opacity:.22}));m.position.set((i%3-1)*12,.4,(Math.floor(i/3)-1)*12);selG.add(m);const ed=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(11.6,.1,11.6)),new T.LineBasicMaterial({color:0x2f90ff}));ed.position.copy(m.position);selG.add(ed)}
  const s=stat[i]||{aktif:0,selesai:0,total:0,telat:0,kat:{},L:[]},dom=Object.entries(s.kat).sort((a,b)=>b[1]-a[1])[0];
  $('#kInfo').innerHTML=`<h3>Sektor ${SEK[i]}</h3>${tipe?`<p><small>Bangunan yang diketuk: ${esc(tipe)} (hiasan, bukan data)</small></p>`:''}<div class="kv"><b>Laporan aktif</b><span>${s.aktif}</span><b>Laporan selesai</b><span>${s.selesai}</span><b>Terlambat</b><span>${s.telat}</span><b>Masalah dominan</b><span>${dom?esc(dom[0])+' ('+dom[1]+')':'-'}</span></div><p><b>Rekomendasi:</b> ${esc(rekom(s))}</p>${s.L.slice(0,6).map(r=>`<button class="item card" data-id="${r.id}" style="margin-top:6px;padding:8px 12px"><span class="chip" style="background:${ST[r.status][1]}">${ST[r.status][0]}</span> ${esc(r.judul)}</button>`).join('')}<p><small>Angka dihitung dari laporan yang tampil sesuai penyaring di atas.</small></p>`}
 function info(id){const r=R.get(id);if(!r)return;const s=ST[r.status];$('#kInfo').innerHTML=`<span class="chip" style="background:${s[1]}">${s[0]}</span> ${ACTIVE.includes(r.status)?`<span class="chip" style="background:${PRI[r.prioritas][1]}">${PRI[r.prioritas][0]}</span>`:''} <small>${esc(r.no)}</small><h3>${esc(r.judul)}</h3><p><small>${esc(r.kategori)} &middot; ${esc(r.jalan)}, ${esc(r.kota)} &middot; ${fdate(r.created_at)}</small></p><button class="a" id="kOpen">Buka detail laporan</button>`;$('#kOpen').onclick=()=>openDetail(id)}
 function panel(){const L=terpilih(),sel=L.filter(r=>r.status==='selesai').length,akt=L.filter(r=>ACTIVE.includes(r.status)).length;
  $('#kSum').innerHTML=`<b>${L.length} laporan</b> pada tampilan ini: ${akt} aktif, ${sel} selesai.`;
  if(mode==='komunitas'){const up=evs.filter(e=>!e.selesai).slice(0,6);$('#kInfo').innerHTML=`<h3>Kegiatan komunitas</h3>${up.map(e=>`<p><b>${esc(e.judul)}</b><br><small>${new Date(e.tanggal+'T00:00').toLocaleDateString('id-ID',{dateStyle:'full'})} &middot; ${esc(e.lokasi)}</small></p>`).join('')||'<p>Belum ada kegiatan mendatang.</p>'}<button class="a" id="kGiat">Buka Pusat Kegiatan</button><p><small>Kegiatan belum memiliki koordinat, jadi ditampilkan sebagai daftar, bukan titik di kota.</small></p>`;$('#kGiat').onclick=()=>go('giat')}
  else if(selSek==null)$('#kInfo').innerHTML=`Ketuk pin laporan atau area kota untuk melihat sektornya. ${L.length?'':'Belum ada laporan terverifikasi untuk penyaring ini.'}`}
 function fallback(on,paksa){$('#kFallback').hidden=!on;if(box)box.hidden=on;if(paksa){tanpa3D();$('#kFallbackNote').textContent='Perangkat ini belum mendukung 3D, jadi ditampilkan versi 2D.'}$('#k2d').textContent=on?'Tampilan 3D':'Tampilan 2D';if(on)fallbackIsi()}
 // tanpa 3D: gambar kota diam, tetapi simulasi alurnya tetap berjalan
 function tanpa3D(){$('#intro').classList.add('no3d');if(tanpa3D.j)return;tanpa3D.j=1;const li=$$('#iL li');let s=matchMedia('(prefers-reduced-motion: reduce)').matches?3:0;const isi=()=>{li.forEach((e,i)=>e.classList.toggle('on',i<=s));$('#iK').textContent=KALUR[s]};isi();if(s!==3)setInterval(()=>{s=(s+1)%4;isi()},3500)}
 function fallbackIsi(){hitung(terpilih());$('#kGrid').innerHTML=stat.map((s,i)=>`<button class="card" data-sek="${i}" style="text-align:left;min-height:84px"><b>Sektor ${SEK[i]}</b><br><small>${s.aktif} aktif &middot; ${s.selesai} selesai${s.telat?' &middot; '+s.telat+' terlambat':''}</small></button>`).join('');panel()}
 return {init,muat,langit:w=>{if(LANGIT[w])waktu=w},hujan:on=>{hujanOn=on},memori:()=>rd?rd.info.memory:null,mode:m=>{mode=m;selSek=null;if(selG)dispose(selG);muat()},fallback,atur:()=>{if(ok){th=.785;el=.62;dist=84;tg.set(0,0,0)}},rot:d=>{th+=d},zoom:f=>{dist=Math.max(30,Math.min(135,dist*f))},qual:()=>qual,
  setQual:q=>{qual=q;try{localStorage.q3d=q}catch(e){}toast('Kualitas disimpan. Muat ulang halaman untuk menerapkannya.')},
  data:(kota,events)=>{if(events)evs=events;allArea=[...R.values()].filter(r=>VERIF.includes(r.status)&&r.lat_publik!=null&&(!kota||r.kota===kota));
   if(allArea.length){const la=allArea.map(r=>r.lat_publik),lo=allArea.map(r=>r.lng_publik);bb={cLa:(Math.max(...la)+Math.min(...la))/2,cLo:(Math.max(...lo)+Math.min(...lo))/2,span:Math.max(.012,Math.max(...la)-Math.min(...la),Math.max(...lo)-Math.min(...lo))*1.25}}else bb=null;
   selSek=null;muat()},sektor,stat:()=>stat,ok:()=>ok}})();
HOOK.kota=async()=>{const sel=$('#kArea'),c={};[...R.values()].filter(r=>VERIF.includes(r.status)&&r.lat_publik!=null).forEach(r=>c[r.kota]=(c[r.kota]||0)+1);const ks=Object.entries(c).sort((a,b)=>b[1]-a[1]),cur=sel.value;
 sel.innerHTML=ks.map(([k,n])=>`<option value="${esc(k)}">${esc(k)} (${n})</option>`).join('')||'<option value="">Belum ada data</option>';if(cur&&c[cur])sel.value=cur;
 let ev=[];try{ev=await need(sb.from('community_events').select('judul,tanggal,lokasi,selesai').order('tanggal'))}catch(e){}
 City.init();City.data(sel.value||null,ev)};
HOOK.refresh=(f=>()=>{f&&f();if(view==='peta'&&City.ok())City.data($('#kArea').value||null)})(HOOK.refresh);
$('#kArea').onchange=()=>City.data($('#kArea').value||null);
['kKat','kSt','kPer'].forEach(i=>$('#'+i).onchange=()=>City.muat());
$('#kModes').onclick=e=>{const m=e.target.dataset.m;if(!m)return;$$('#kModes button').forEach(b=>b.className=b.dataset.m===m?'p':'');City.mode(m)};
$('#kCtl').onclick=e=>{const a=e.target.dataset.a;if(a==='reset')City.atur();if(a==='zi')City.zoom(.8);if(a==='zo')City.zoom(1.25);if(a==='rl')City.rot(-.4);if(a==='rr')City.rot(.4)};
$('#k2d').onclick=()=>City.fallback($('#kFallback').hidden);
$('#kGrid').onclick=e=>{const b=e.target.closest('[data-sek]');if(b)City.sektor(+b.dataset.sek)};
$('#kQ').value=City.qual();$('#kQ').onchange=e=>City.setQual(e.target.value);
$('#kInfo').addEventListener('click',e=>{const b=e.target.closest('.item[data-id]');if(b)openDetail(b.dataset.id)});
