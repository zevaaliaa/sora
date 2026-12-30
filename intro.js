// Pembuka: kota 3D dengan simulasi alur pelaporan
(()=>{const cv=document.getElementById('iv');if(!cv||!window.THREE)return;const T=THREE;let R;
try{R=new T.WebGLRenderer({canvas:cv,antialias:true})}catch(e){return}
R.setPixelRatio(Math.min(devicePixelRatio,1.75));
const S=new T.Scene();S.background=new T.Color(0x0b1f3a);S.fog=new T.Fog(0x0b1f3a,45,80);
const C=new T.PerspectiveCamera(42,1,.1,200);
S.add(new T.HemisphereLight(0xffffff,0x0b1f3a,.85));const L=new T.DirectionalLight(0xffffff,.6);L.position.set(8,20,6);S.add(L);
const mat=c=>new T.MeshLambertMaterial({color:c});
const box=(w,h,d,c,x,y,z,p=S)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);p.add(m);return m};
box(40,.4,40,0x000000,0,-.2,0);
const warna=[0xffffff,0xdfe5ef,0x8fa0bd,0x23406e];let n=7;
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){box(3.6,.15,3.6,0x1a2f52,i*5,.08,j*5);if(i===1&&j===1)continue;
 for(let k=0;k<2;k++){n=(n*73+41)%101;const h=1+n%50/10;box(1.4,h,2.6,warna[n%4],i*5-.8+k*1.6,h/2,j*5)}}
// lokasi masalah, pin, dan mobil petugas
const P=new T.Vector3(5,0,5),sampah=new T.Group();[[0,0],[.6,.3],[-.5,.4],[.1,-.5]].forEach(a=>box(.55,.55,.55,0x6b7280,P.x+a[0],.4,P.z+a[1],sampah));S.add(sampah);
const pin=new T.Group(),kepala=new T.Mesh(new T.SphereGeometry(.7,20,16),mat(0xffffff)),ekor=new T.Mesh(new T.ConeGeometry(.5,1.2,20),mat(0xffffff));ekor.rotation.x=Math.PI;ekor.position.y=-.9;pin.add(kepala,ekor);S.add(pin);
const cincin=new T.Mesh(new T.RingGeometry(1,1.25,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,side:T.DoubleSide}));cincin.rotation.x=-Math.PI/2;cincin.position.set(P.x,.3,P.z);S.add(cincin);
const mobil=new T.Group();box(1.6,.8,1,0xffffff,0,.7,0,mobil);box(.6,.6,1,0x8fa0bd,1.1,.6,0,mobil);S.add(mobil);
const K=['Warga memotret tumpukan sampah dan menandai lokasinya.','Admin memeriksa dan memverifikasi laporan.','Petugas menuju lokasi dan membersihkannya.','Masalah selesai dan warga mendapat kabar.'];
const li=document.querySelectorAll('#iL li'),ket=document.getElementById('iK'),diam=matchMedia('(prefers-reduced-motion:reduce)').matches;
let tahap=-1,t=0,lalu=0,tampak=true;
new IntersectionObserver(e=>tampak=e[0].isIntersecting).observe(cv);
function frame(ms){requestAnimationFrame(frame);const dt=Math.min((ms-lalu)/1000,.05);lalu=ms;if(!tampak)return;
 const w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.floor(w*R.getPixelRatio())||cv.height!==Math.floor(h*R.getPixelRatio())){R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()}
 if(!diam)t+=dt;const u=diam?13:t%14,s=Math.min(3,Math.floor(u/3.5));
 if(s!==tahap){tahap=s;li.forEach((e,i)=>e.classList.toggle('on',i<=s));ket.textContent=K[s]}
 const jatuh=Math.min(u/1.2,1);pin.position.set(P.x,3+(1-jatuh*jatuh)*10+Math.sin(t*3)*.2,P.z);
 const j=Math.max(0,Math.min((u-7)/2.2,1));mobil.position.set(-17+j*19,0,7.5);
 sampah.visible=u<10;cincin.visible=u>1.2&&s<3;const d=(t*1.2)%1;cincin.scale.setScalar(1+d*2);cincin.material.opacity=1-d;
 const a=.7+Math.sin(t*.12)*.35,r=w<600?36:29;C.position.set(Math.sin(a)*r,r*.8,Math.cos(a)*r);C.lookAt(2,w<600?2:1,2);
 R.render(S,C)}
requestAnimationFrame(frame)})();
