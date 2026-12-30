'use strict';
// Efek kursor, langit kota, dan sentuhan interaktif. Berdiri sendiri: jika gagal, fitur utama tetap jalan.
const Hidup=(()=>{
 const WARNA=['#ffd43b','#ff7a45','#f0467a','#7c4dd6','#1c9cf0','#12b76a'],GAYA=['cairan','pita','daun','gelembung','mati'],diam=matchMedia('(prefers-reduced-motion: reduce)');
 const simpan=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage[k]=v}catch(e){}},baca=k=>{try{return localStorage[k]}catch(e){}};
 let gaya=GAYA.includes(baca('soraEfek'))?baca('soraEfek'):diam.matches?'mati':'cairan';

 // ---------- kursor cairan; warnanya mengikuti halaman dan langit kota. Tanpa dukungan WebGL2 atau terlalu berat: pakai pita
 const kc=document.createElement('canvas');kc.id='cair';kc.setAttribute('aria-hidden','true');document.body.append(kc);let cair,cairT=0;
 const CW={peta:['#ffd43b','#ff7a45','#f0467a','#7c4dd6'],malam:['#ffe45c','#ff6fae','#8b6cf6','#2fa8ff'],lapor:['#ffd43b','#ff8a3d','#ee3b4b','#c2257a'],daftar:['#ffd43b','#4fd08a','#1c9cf0','#5b4ddb'],giat:['#ffd43b','#9bd64a','#12b76a','#0b8fa8'],transparan:['#ffd43b','#ff7ab0','#b04de0','#5b4ddb'],notif:['#ffd43b','#ff7a45','#f0467a','#a3286f']};
 const cairWarna=()=>{if(cair)cair.warna(CW[view==='peta'&&document.body.dataset.langit==='malam'?'malam':view]||CW.peta)};
 function siapCair(){if(cair===undefined){cair=Cairan(kc,()=>{cair=null;kc.remove();pasang()});cairWarna()}return cair}
 // yang benar-benar dipakai: pilihan pengunjung, atau pita bila cairan tidak bisa jalan
 const pakai=()=>gaya==='cairan'&&!siapCair()?'pita':gaya;
 function pasang(){document.documentElement.classList.toggle('kCair',pakai()==='cairan')}
 // di atas halaman terang warnanya menyatu seperti tinta, jadi tulisan tetap terbaca
 const baur=el=>{const m=el&&el.closest&&el.closest('#intro,.nb')&&!el.closest('.mA')?'normal':'multiply';if(kc.style.mixBlendMode!==m)kc.style.mixBlendMode=m};

 // ---------- kanvas efek
 const cv=document.createElement('canvas'),g=cv.getContext('2d');cv.id='efek';cv.setAttribute('aria-hidden','true');document.body.append(cv);
 let W=0,H=0,dpr=1,jalan=false,lalu=0,mx=-99,my=-99,tikus=false,target=null,bulat=8,jejak=[],isi=[],sisaJarak=0;
 const cin={x:-99,y:-99,w:34,h:34,r:17,a:0},acak=(a,b)=>a+Math.random()*(b-a),pilih=a=>a[Math.floor(Math.random()*a.length)];
 function ukur(){dpr=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;if(cair)cair.ukur();bangun()}
 // dialog memakai lapisan teratas browser, jadi kanvas dipindah lagi ke atasnya setiap ada dialog dibuka
 if(cv.showPopover){kc.popover=cv.popover='manual';const naik=()=>[kc,cv].forEach(c=>{try{if(c.matches(':popover-open'))c.hidePopover();c.showPopover()}catch(e){}});naik();new MutationObserver(naik).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})}
 const boleh=()=>gaya!=='mati'&&$('#gm').hidden;
 function bangun(){if(jalan||document.hidden)return;jalan=true;lalu=performance.now();requestAnimationFrame(gambar)}
 function tambah(o){if(isi.length<260)isi.push(Object.assign({u:0,vx:0,vy:0,g:0,p:acak(0,6.3),vp:acak(-5,5),c:pilih(WARNA)},o))}
 function daun(s){g.beginPath();g.moveTo(-s,0);g.quadraticCurveTo(0,-s*.9,s,0);g.quadraticCurveTo(0,s*.9,-s,0);g.fill()}
 function gambar(t){const dt=Math.min(.04,(t-lalu)/1000);lalu=t;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  if(!boleh()){jejak=[];isi=isi.filter(o=>o.pesta);if(!isi.length){jalan=false;return}}
  // pita warna di belakang kursor
  jejak=jejak.filter(p=>t-p.t<420);
  if(pakai()==='pita'&&jejak.length>2){g.lineCap='round';for(let i=1;i<jejak.length;i++){const a=jejak[i-1],b=jejak[i],u=1-(t-b.t)/420;g.globalAlpha=Math.max(0,u)*.9;g.lineWidth=1+u*8;g.strokeStyle=WARNA[b.k%WARNA.length];g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}}
  // partikel: daun, gelembung, percikan klik, konfeti
  isi=isi.filter(o=>(o.u+=dt)<o.l);
  for(const o of isi){o.vy+=o.g*dt;o.vx*=1-1.6*dt;o.x+=o.vx*dt+(o.b==='daun'?Math.sin(o.u*5+o.p)*26*dt:0);o.y+=o.vy*dt;o.p+=o.vp*dt;const u=o.u/o.l;g.globalAlpha=u<.6?1:(1-u)/.4;g.fillStyle=g.strokeStyle=o.c;
   if(o.b==='gelembung'){g.lineWidth=2;g.beginPath();g.arc(o.x,o.y,o.s*(.6+u*.7),0,6.3);g.stroke();g.globalAlpha*=.22;g.fill()}
   else{g.save();g.translate(o.x,o.y);g.rotate(o.p);if(o.b==='daun')daun(o.s);else if(o.b==='kertas'){g.scale(1,Math.cos(o.u*9+o.vp));g.fillRect(-o.s,-o.s*.6,o.s*2,o.s*1.2)}else{g.beginPath();g.arc(0,0,o.s*(1-u*.7),0,6.3);g.fill()}g.restore()}}
  // cincin: mengikuti kursor, lalu memeluk tombol yang ditunjuk
  let diamDulu=true;
  if(tikus&&boleh()){const fl=pakai()==='cairan';let k={x:mx,y:my,w:34,h:34,r:17,a:fl?0:1};if(target==='teks')k.a=0;else if(target){const b=target.isConnected?target.getBoundingClientRect():null;if(b&&b.width){if(b.width<=480&&b.height<=130)k={x:b.left+b.width/2,y:b.top+b.height/2,w:b.width+10,h:b.height+10,r:Math.min(bulat+5,(b.height+10)/2),a:1};else if(!fl)k={...k,w:52,h:52,r:26}}else target=null}
   const e=1-Math.exp(-dt*(target?20:16));for(const q in cin){const d=k[q]-cin[q];cin[q]+=d*e;if(Math.abs(d)>(q==='a'?.02:.3))diamDulu=false}}
  else cin.a=0;
  if(cin.a>.02){g.globalAlpha=cin.a;g.lineWidth=3;g.strokeStyle='#ff5a36';g.beginPath();const w=Math.max(1,cin.w),h=Math.max(1,cin.h);if(g.roundRect)g.roundRect(cin.x-w/2,cin.y-h/2,w,h,Math.max(0,Math.min(cin.r,w/2,h/2)));else g.arc(cin.x,cin.y,17,0,6.3);g.stroke()}
  g.globalAlpha=1;
  // berhenti total saat tidak ada yang bergerak, supaya hemat baterai
  if(document.hidden||(diamDulu&&!isi.length&&!jejak.length)){jalan=false;return}requestAnimationFrame(gambar)}
 const TOMBOL='button,a[href],select,summary,.leaflet-marker-icon,input[type=checkbox]';let kw=0,jw=0;
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'){tikus=false;return}if(!boleh())return;if(!tikus){cin.x=e.clientX;cin.y=e.clientY;cin.w=cin.h=34;cin.r=17}else{const d=Math.hypot(e.clientX-mx,e.clientY-my);sisaJarak+=d;jw+=d;if(jw>70){jw=0;kw++}}
  if(pakai()==='cairan'){const s=performance.now(),d=(s-cairT)/1000;baur(e.target);if(tikus&&d<.12)cair.sapu(mx,my,e.clientX,e.clientY,d);else cair.sapu(e.clientX,e.clientY,e.clientX,e.clientY,.016);cairT=s}
  tikus=true;mx=e.clientX;my=e.clientY;const t=performance.now();
  if(pakai()==='pita')jejak.push({x:mx,y:my,t,k:kw});
  if(sisaJarak>22){sisaJarak=0;if(gaya==='daun')tambah({b:'daun',x:mx,y:my,s:acak(6,11),l:acak(.9,1.5),vx:acak(-30,30),vy:acak(10,40),g:60,c:pilih(['#12b76a','#5cc96b','#0b8f55','#ffb020','#ff7a45'])});if(gaya==='gelembung')tambah({b:'gelembung',x:mx+acak(-6,6),y:my,s:acak(4,12),l:acak(.8,1.4),vx:acak(-20,20),vy:acak(-90,-40)})}
  bangun()},{passive:true,capture:true});
 addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!e.target.closest)return;const n=e.target.closest(TOMBOL),tk=!n&&e.target.closest('input,textarea');target=n&&!n.disabled?n:tk?'teks':null;if(target&&target!=='teks'){const r=getComputedStyle(target).borderTopLeftRadius;bulat=r.includes('%')?999:parseFloat(r)||0}},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{tikus=false;bangun()});
 addEventListener('scroll',()=>{if(tikus&&target)bangun()},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)bangun()});
 addEventListener('resize',ukur);ukur();
 // percikan saat klik atau ketukan (bukan klik dari keyboard)
 addEventListener('click',e=>{if(!e.detail||!boleh()||e.target.closest&&e.target.closest('input,textarea,select'))return;if(pakai()==='cairan'){baur(e.target);cair.letup(e.clientX,e.clientY);return}for(let i=0;i<14;i++){const a=i/14*6.28+acak(-.2,.2),v=acak(120,260),b=pakai()==='pita'?'titik':gaya;tambah({b,x:e.clientX,y:e.clientY,s:b==='titik'?acak(3,6):acak(5,9),l:acak(.45,.8),vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:b==='gelembung'?-80:320})}bangun()},{capture:true,passive:true});
 function konfeti(){if(diam.matches||gaya==='mati')return;for(let i=0;i<150;i++){const ki=i%2;tambah({b:'kertas',pesta:1,x:ki?0:W,y:H*.7,s:acak(4,8),l:acak(1.8,3),vx:(ki?1:-1)*acak(200,1100),vy:acak(-950,-350),g:900})}bangun()}
 const tandai=()=>$$('#kurB button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===gaya));
 $('#kurB').onclick=e=>{const k=e.target.dataset.k;if(!k)return;gaya=k;simpan('soraEfek',k);jejak=[];isi=[];if(cair)cair.padam();pasang();tandai();bangun()};tandai();pasang();

 // ---------- langit kota: mengikuti jam perangkat sampai pengunjung memilih sendiri
 const jam=()=>{const h=new Date().getHours()+new Date().getMinutes()/60;return h>=5&&h<10?'pagi':h>=10&&h<15?'siang':h>=15&&h<18.5?'sore':'malam'};
 let langit,pelangiT;
 function setLangit(w,awal){if(w===langit)return;const L=$('#langit');if(!awal){L.style.setProperty('--dari',getComputedStyle(L).backgroundImage);L.classList.remove('ganti');void L.offsetWidth;L.classList.add('ganti')}
  langit=w;document.body.dataset.langit=w;cairWarna();City.langit(w);$$('#lgB [data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===w))}
 const pilihan=()=>{let v;try{v=sessionStorage.soraLangit}catch(e){}return ['pagi','siang','sore','malam'].includes(v)?v:jam()};
 $('#lgB').onclick=e=>{const b=e.target.closest('button');if(!b)return;const I=$('#intro');if(b.id==='bHujan'){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);I.classList.toggle('hujan',on);City.hujan(on);clearTimeout(pelangiT);I.classList.toggle('cerah',!on&&langit!=='malam');if(!on)pelangiT=setTimeout(()=>I.classList.remove('cerah'),7000);return}
  try{sessionStorage.soraLangit=b.dataset.w}catch(x){}if(b.dataset.w==='malam')I.classList.remove('cerah');setLangit(b.dataset.w)};
 setLangit(pilihan(),true);setInterval(()=>setLangit(pilihan()),6e4);

 // ---------- warna halaman dan penanda navbar
 const NAV=$('.nb nav'),G=document.createElement('i'),NW={peta:'#1d5fd6',lapor:'#c2410c',daftar:'#1d5fd6',giat:'#0b7a49',lain:'#a3286f'};G.className='nbG';NAV.prepend(G);
 function geser(b){b=b||NAV.querySelector('[aria-current=page]');if(!b)return;const w=b.offsetWidth-8;if(w<1)return;G.style.width=w+'px';G.style.transform=`translateX(${b.offsetLeft+4}px)`;G.style.backgroundColor=NW[b.dataset.v]}
 geser();requestAnimationFrame(()=>requestAnimationFrame(()=>G.classList.add('siap')));if(window.ResizeObserver){const ro=new ResizeObserver(()=>geser());ro.observe(NAV);NAV.querySelectorAll('button').forEach(b=>ro.observe(b))}
 NAV.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')geser(e.target.closest('button'))});NAV.addEventListener('pointerleave',()=>geser());
 const goAsli=go;go=(v,ganti)=>{goAsli(v,ganti);document.body.dataset.v=view;cairWarna();target=null;geser()};document.body.dataset.v=view;

 // ---------- angka menghitung naik
 const nilai=[];const statsAsli=stats;stats=()=>{statsAsli();saringan();const K=$('#kpi'),b=[...K.querySelectorAll('b')];if(!dataSiap||diam.matches||document.hidden)return;
  const t0=performance.now(),aktif=b.map((e,i)=>{const n=/^\d+$/.test(e.textContent)?+e.textContent:null,dr=nilai[i]||0;nilai[i]=n;return n!=null&&n!==dr?[e,dr,n]:null}).filter(Boolean);if(!aktif.length)return;
  K.setAttribute('aria-busy','true');aktif.forEach(([e,d])=>e.textContent=d);(function maju(){const u=Math.min(1,(performance.now()-t0)/800),k=1-Math.pow(1-u,3);aktif.forEach(([e,d,n])=>e.textContent=Math.round(d+(n-d)*k));if(u<1&&aktif[0][0].isConnected)requestAnimationFrame(maju);else if(u>=1)K.removeAttribute('aria-busy')})()};

 // ---------- tombol jenis masalah, menyaring peta
 $('#katB').innerHTML=CATS.map(c=>`<button data-kat="${esc(c)}" aria-pressed="false" style="--k:${KAT_WARNA[c]}"><span>${ikonKat(c)}</span><b>${esc(c)}</b><small></small></button>`).join('');
 function saringan(){const n={};R.forEach(r=>n[r.kategori]=(n[r.kategori]||0)+1);$$('#katB button').forEach(b=>{b.lastChild.textContent=dataSiap?(n[b.dataset.kat]||0)+' laporan':'';b.setAttribute('aria-pressed',$('#fKat').value===b.dataset.kat)})}
 $('#fKat').addEventListener('change',saringan);
 $('#katB').onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=$('#fKat');s.value=s.value===b.dataset.kat?'':b.dataset.kat;s.dispatchEvent(new Event('change'));
  if(!map||!marks.size)return s.value&&dataSiap?toast('Belum ada laporan '+s.value.toLowerCase()+' di peta.'):0;const t=[...marks.values()].map(m=>m.getLatLng());map.fitBounds(L.latLngBounds(t),{padding:[40,40],maxZoom:14,animate:!diam.matches});$('#map').scrollIntoView({block:'center',behavior:diam.matches?'auto':'smooth'})};

 // ---------- kartu miring mengikuti kursor
 $$('#hmCards article').forEach(k=>{k.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||diam.matches||gaya==='mati')return;const b=k.getBoundingClientRect();k.style.setProperty('--ry',((e.clientX-b.left)/b.width-.5)*9+'deg');k.style.setProperty('--rx',(.5-(e.clientY-b.top)/b.height)*9+'deg')});k.addEventListener('pointerleave',()=>{k.style.removeProperty('--rx');k.style.removeProperty('--ry')})});

 // ---------- konfeti saat laporan terkirim atau pendaftaran relawan berhasil
 new MutationObserver(()=>{const d=$('#lDone');if(!d.hidden&&$('#dMap')&&!d.dataset.pesta){d.dataset.pesta=1;konfeti()}if(d.hidden)delete d.dataset.pesta}).observe($('#lDone'),{childList:true,attributes:true,attributeFilter:['hidden']});
 const toastAsli=toast;toast=t=>{toastAsli(t);if(/^Pendaftaran berhasil/.test(t))konfeti()};
 saringan();
 return {konfeti,gaya:()=>gaya,pakai,cairan:()=>cair,langit:()=>langit,sibuk:()=>jalan,partikel:()=>isi.length}})();
