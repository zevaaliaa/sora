'use strict';
// Kursor cairan: simulasi fluida kecil di WebGL2 (metode stable fluids). Mengembalikan null bila perangkat tidak mendukung.
// Satuan kecepatan: tinggi layar per detik. Tekstur zat: r = panas (1 kuning, turun menjadi ekor), g = variasi warna.
function Cairan(cv,gagal){
 // tanpa kartu grafis simulasi ini membebani prosesor, jadi ditolak sejak awal (__cairUji hanya untuk pengujian)
 const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:!window.__cairUji});
 if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;
 const inf=gl.getExtension('WEBGL_debug_renderer_info'),kartu=String(gl.getParameter(inf?inf.UNMASKED_RENDERER_WEBGL:gl.RENDERER));
 if(!window.__cairUji&&/swiftshader|llvmpipe|softpipe|basic render|software/i.test(kartu))return null;
 const VS=`#version 300 es
 in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,
 KP=`#version 300 es
 precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;uniform sampler2D a,b;uniform vec2 tx;uniform float dt,as;
 `,
 // jarak ke ruas garis gerakan kursor, supaya gerakan cepat tidak terputus-putus
 RUAS=`uniform vec4 sg;uniform float jr;float hr;float ruas(out vec2 dr){vec2 k=vec2(as,1.),q=v*k,s=sg.xy*k,e=sg.zw*k-s;float h=clamp(dot(q-s,e)/max(dot(e,e),1e-7),0.,1.);hr=h;dr=q-s-e*h;return length(dr);}
 `;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},vs=sh(gl.VERTEX_SHADER,VS);
 const prog=f=>{const p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,sh(gl.FRAGMENT_SHADER,KP+f));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'shader');const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return {p,u}};
 let P;try{P={
  adveksi:prog(`uniform float hl;void main(){o=texture(b,v-dt*texture(a,v).xy/vec2(as,1.))*exp(-hl*dt);}`),
  dorong:prog(RUAS+`uniform vec2 f;uniform float ld;void main(){vec2 d;float g=exp(-pow(ruas(d)/jr,2.));vec2 u=texture(a,v).xy;o=vec4(ld>0.?u+normalize(d+1e-5)*g*ld:mix(u,f,g*.85),0.,1.);}`),
  tetes:prog(RUAS+`uniform float wr,aw;void main(){vec2 d;float r=ruas(d)/jr,g=smoothstep(1.,.55,r);vec4 c=texture(a,v);o=vec4(max(c.r,g*mix(aw,1.,hr)),mix(c.g,wr,g),0.,1.);}`),
  pusar:prog(`uniform float ku;float c(vec2 q){return texture(a,q+vec2(tx.x,0.)).y-texture(a,q-vec2(tx.x,0.)).y-texture(a,q+vec2(0.,tx.y)).x+texture(a,q-vec2(0.,tx.y)).x;}
   void main(){float C=c(v),L=abs(c(v-vec2(tx.x,0.))),R=abs(c(v+vec2(tx.x,0.))),B=abs(c(v-vec2(0.,tx.y))),T=abs(c(v+vec2(0.,tx.y)));vec2 n=vec2(T-B,L-R);n/=length(n)+1e-4;o=vec4(clamp(texture(a,v).xy+n*C*ku*dt,-6.,6.),0.,1.);}`),
  beda:prog(`void main(){float L=texture(a,v-vec2(tx.x,0.)).x,R=texture(a,v+vec2(tx.x,0.)).x,B=texture(a,v-vec2(0.,tx.y)).y,T=texture(a,v+vec2(0.,tx.y)).y;o=vec4(.5*(R-L+T-B),0.,0.,1.);}`),
  tekan:prog(`void main(){float L=texture(a,v-vec2(tx.x,0.)).x,R=texture(a,v+vec2(tx.x,0.)).x,B=texture(a,v-vec2(0.,tx.y)).x,T=texture(a,v+vec2(0.,tx.y)).x;o=vec4((L+R+B+T-texture(b,v).x)*.25,0.,0.,1.);}`),
  rapi:prog(`void main(){float L=texture(a,v-vec2(tx.x,0.)).x,R=texture(a,v+vec2(tx.x,0.)).x,B=texture(a,v-vec2(0.,tx.y)).x,T=texture(a,v+vec2(0.,tx.y)).x;o=vec4(texture(b,v).xy-vec2(R-L,T-B),0.,1.);}`),
  tampil:prog(`uniform vec3 w[4];void main(){vec2 c=texture(a,v).xy;float d=c.r;vec2 g=vec2(texture(a,v+vec2(tx.x,0.)).r-texture(a,v-vec2(tx.x,0.)).r,texture(a,v+vec2(0.,tx.y)).r-texture(a,v-vec2(0.,tx.y)).r);
   float t=d+(c.g-.5)*.34*smoothstep(.95,.6,d);vec3 k=mix(w[3],w[2],smoothstep(.1,.34,t));k=mix(k,w[1],smoothstep(.34,.58,t));k=mix(k,w[0],smoothstep(.58,.8,t));
   k+=clamp(dot(g,vec2(-.7,.7))*1.6,-.1,.28)*smoothstep(.95,.7,d);float A=smoothstep(.05,.3,d)*.94;o=vec4(clamp(k,0.,1.)*A,A);}`)}}catch(e){console.warn('cairan',e);return null}
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 let as=1,U,Z,Q,D,W=1,H=1,mutu=matchMedia('(pointer:coarse)').matches?.5:1,jalan=false,lalu=0,akhir=0,tua=0,hitung=0,hidup=true,antre=[],warna=new Float32Array(12);const api={tetap:false};
 const fbo=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const [k,x] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return {t,f,w,h}};
 const ganda=(w,h)=>({a:fbo(w,h),b:fbo(w,h),tukar(){[this.a,this.b]=[this.b,this.a]}}),buang=x=>[x.a,x.b,x].forEach(y=>{if(y&&y.t){gl.deleteTexture(y.t);gl.deleteFramebuffer(y.f)}});
 function lukis(pr,ke,a,b,atur){const {p,u}=P[pr];gl.useProgram(p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,a.t);gl.uniform1i(u.a,0);if(u.b){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,b.t);gl.uniform1i(u.b,1)}if(u.tx)gl.uniform2f(u.tx,1/a.w,1/a.h);if(u.as)gl.uniform1f(u.as,as);if(u.dt)gl.uniform1f(u.dt,lukis.dt);for(const k in atur||{}){const x=atur[k];x.length?gl['uniform'+x.length+'f'](u[k],...x):gl.uniform1f(u[k],x)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,ke?ke.f:null);gl.viewport(0,0,ke?ke.w:cv.width,ke?ke.h:cv.height);gl.drawArrays(gl.TRIANGLES,0,3)}
 function ukur(){W=innerWidth;H=innerHeight;as=W/H;cv.width=Math.round(W*mutu);cv.height=Math.round(H*mutu);[U,Z,Q,D].forEach(x=>x&&buang(x));const n=mutu<1?72:112,m=mutu<1?256:448,l=x=>Math.round(x*Math.min(as,2.4));U=ganda(l(n),n);Q=ganda(l(n),n);D=fbo(l(n),n);Z=ganda(l(m),m)}
 const uv=(x,y)=>[x/W,1-y/H];
 function langkah(t){if(!hidup)return;const mentah=(t-lalu)/1000;lalu=t;const dt=lukis.dt=Math.min(.033,Math.max(.004,mentah)),jr=Math.min(64,Math.max(34,H*.062))/H;
  for(const s of antre.splice(0)){const wr=.5+.5*Math.sin(t/260);if(s.l){const sg=[...uv(s.x,s.y),...uv(s.x,s.y)];lukis('dorong',U.b,U.a,null,{sg,jr:jr*1.5,f:[0,0],ld:1.5});U.tukar();lukis('tetes',Z.b,Z.a,null,{sg,jr:jr*1.15,wr,aw:1});Z.tukar()}
   else{const sg=[...uv(s.x0,s.y0),...uv(s.x,s.y)],k=.75/Math.max(.008,s.dt);let fx=(s.x-s.x0)/H*k,fy=-(s.y-s.y0)/H*k;const c=Math.hypot(fx,fy),z=c>2.6?2.6/c:1;lukis('dorong',U.b,U.a,null,{sg,jr:jr*.8,f:[fx*z,fy*z],ld:0});U.tukar();lukis('tetes',Z.b,Z.a,null,{sg,jr,wr,aw:Math.exp(-2.7*dt)});Z.tukar()}}
  lukis('pusar',U.b,U.a,null,{ku:3.6});U.tukar();lukis('beda',D,U.a);for(let i=0;i<14;i++){lukis('tekan',Q.b,Q.a,D);Q.tukar()}lukis('rapi',U.b,Q.a,U.a);U.tukar();
  lukis('adveksi',U.b,U.a,U.a,{hl:1.6});U.tukar();lukis('adveksi',Z.b,U.a,Z.a,{hl:2.7});Z.tukar();
  gl.useProgram(P.tampil.p);gl.uniform3fv(P.tampil.u.w,warna);lukis('tampil',null,Z.a);
  // perangkat lambat: turunkan mutu sekali, lalu pindah ke efek ringan
  tua+=Math.min(mentah,.25);hitung++;if(hitung>=50||hitung>=10&&tua/hitung>.07){const r=tua/hitung;tua=hitung=0;if(!api.tetap&&r>.03){if(mutu===1&&r<=.07){mutu=.5;ukur()}else{api.padam();gagal();return}}}
  if(t-akhir>2000||document.hidden){gl.clearColor(0,0,0,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clear(gl.COLOR_BUFFER_BIT);for(const x of [U,Z,Q])for(const y of [x.a,x.b]){gl.bindFramebuffer(gl.FRAMEBUFFER,y.f);gl.clear(gl.COLOR_BUFFER_BIT)}jalan=false;return}
  requestAnimationFrame(langkah)}
 const bangun=()=>{akhir=performance.now();if(!jalan&&hidup){jalan=true;lalu=akhir-16;tua=hitung=0;requestAnimationFrame(langkah)}};
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();hidup=false;gagal()});
 ukur();
 return Object.assign(api,{ukur,sapu(x0,y0,x,y,dt){if(antre.length>7)Object.assign(antre[antre.length-1],{x,y});else antre.push({x0,y0,x,y,dt});bangun()},letup(x,y){antre.push({l:1,x,y});bangun()},
  warna(a){a.forEach((h,i)=>{for(let j=0;j<3;j++)warna[i*3+j]=parseInt(h.substr(1+j*2,2),16)/255})},padam(){antre=[];akhir=0},sibuk:()=>jalan})}
