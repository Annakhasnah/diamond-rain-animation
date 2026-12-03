'use strict';
const $=i=>document.getElementById(i);
if(typeof THREE==='undefined'){$('msg').textContent='Three.js gagal dimuat. Periksa koneksi internet lalu muat ulang.'}
else try{init()}catch(e){$('msg').textContent='Error: '+e.message;console.error(e)}

function init(){
const TAU=Math.PI*2,lp=(a,b,u)=>a+(b-a)*u,sm=u=>u*u*(3-2*u),cl=(u,a=0,b=1)=>Math.min(b,Math.max(a,u)),V=(a,b,u)=>a.map((v,i)=>lp(v,b[i],u));
const mob=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||innerWidth<700;
let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const END=66.6;
// ===== TIMESTAMP (estimasi) awal tiap scene, bisa diubah lewat tombol ⚙ =====
const DEF=[0,4.7,7.5,11.5,15.4,18.2,22.8,26.4,30.7,33.6,38.2,42.8,45.7,48.6,50.7,53.6,56.1,60.4,63.3];
let ST=DEF.slice();
try{const s=JSON.parse(localStorage.getItem('dr_st'));if(Array.isArray(s)&&s.length==19&&s.every(Number.isFinite))ST=s}catch(e){}
const A=$('a');let tt=0,cr=12,dim=1;

const rd=new THREE.WebGLRenderer({canvas:$('c'),antialias:!mob,powerPreference:'high-performance'});
rd.setPixelRatio(Math.min(devicePixelRatio,mob?1.5:2));rd.outputEncoding=THREE.sRGBEncoding;
rd.toneMapping=THREE.ACESFilmicToneMapping;rd.toneMappingExposure=1.1;rd.localClippingEnabled=true;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.05,2500);sc.background=new THREE.Color(0);
sc.add(new THREE.AmbientLight(0x3a4a77,.6));
const G={},grp=(n,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);sc.add(g);G[n]=g;return g};

// ===== helper tekstur =====
function cv(w,h,f,enc){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(enc)t.encoding=THREE.sRGBEncoding;return t}
const glowTex=cv(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.3,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const cloudTex=cv(128,128,g=>{for(let i=0;i<40;i++){const x=64+(R()-.5)*60,y=64+(R()-.5)*60,r=14+R()*26,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}});
const rayTex=cv(32,128,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(0,0,0,1)');v.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=v;g.fillRect(0,0,w,h)});
function planetTex(c1,c2,seed,spot){const old=sd;sd=seed;const t=cv(512,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,c2);q.addColorStop(.5,c1);q.addColorStop(1,c2);g.fillStyle=q;g.fillRect(0,0,w,h);
for(let i=0;i<100;i++){g.fillStyle=`rgba(${R()>.5?'255,255,255':'0,20,60'},${.03+R()*.07})`;g.fillRect(0,R()*h,w,2+R()*14)}
for(let i=0;i<70;i++){g.fillStyle='rgba(255,255,255,.08)';g.beginPath();g.ellipse(R()*w,R()*h,20+R()*50,2+R()*4,0,0,TAU);g.fill()}
if(spot){g.fillStyle='rgba(5,20,80,.55)';g.beginPath();g.ellipse(150,150,34,20,0,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.ellipse(196,146,24,3,0,0,TAU);g.fill()}},true);sd=old;return t}
const spr=(tex,col,s,op,add)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:col,transparent:true,opacity:op,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));o.scale.set(s,s,1);return o};

// ===== environment map untuk kilau berlian/logam =====
const pm=new THREE.PMREMGenerator(rd),es=new THREE.Scene();es.background=new THREE.Color(0x02030a);
[[0x66ccff,[0,5,0]],[0xff66cc,[5,0,2]],[0xffffaa,[-5,2,-3]],[0xffffff,[0,-3,5]],[0x66ff99,[3,3,-5]],[0xaa88ff,[-4,-2,4]]].forEach(([c,p])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(4),side:2}));m.position.set(...p);m.lookAt(0,0,0);es.add(m)});
const env=pm.fromScene(es).texture;

// ===== berlian =====
const dgeo=new THREE.LatheGeometry([[0,-1],[.95,.12],[.88,.28],[.5,.46],[0,.46]].map(p=>new THREE.Vector2(p[0],p[1])),8);
const dmat=new THREE.MeshStandardMaterial({color:0xdff6ff,metalness:1,roughness:.06,envMap:env,envMapIntensity:1.7,flatShading:true,emissive:0x0a2a55,emissiveIntensity:.6});
const mkD=(s)=>{const m=new THREE.Mesh(dgeo,dmat);m.scale.setScalar(s);return m};

// ===== bintang & matahari =====
{const g=grp('space'),n=mob?1800:3000,p=new Float32Array(n*3),c=new Float32Array(n*3);
for(let i=0;i<n;i++){const a=R()*TAU,b=Math.acos(2*R()-1),r=900,k=.4+R()*.6,w=R();p.set([r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a)],i*3);c.set([k*(.8+.2*w),k*.9,k*(1-.2*w)],i*3)}
const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(p,3));ge.setAttribute('color',new THREE.BufferAttribute(c,3));
g.add(new THREE.Points(ge,new THREE.PointsMaterial({size:2.2,sizeAttenuation:false,vertexColors:true,fog:false,map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));
const dl=new THREE.DirectionalLight(0xfff2e0,2.6);dl.position.set(30,20,80);g.add(dl)}
{const g=grp('sun',60,15,420),a=spr(glowTex,0xffe2b0,170,1,1),b=spr(glowTex,0xffffff,34,1,1);a.material.fog=b.material.fog=false;g.add(a,b)}

// ===== planet =====
function planet(rad,tex,gc){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.SphereGeometry(rad,mob?48:64,mob?32:48),new THREE.MeshStandardMaterial({map:tex,roughness:.85}));g.add(m);
const a=new THREE.Mesh(new THREE.SphereGeometry(rad*1.1,32,24),new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(gc)}},vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying vec3 n;void main(){float i=pow(max(0.,.72-dot(n,vec3(0,0,1))),3.);gl_FragColor=vec4(c*i*2.4,i);}',side:THREE.BackSide,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));
g.add(a);g.m=m;return g}
const PL=grp('planets'),U=planet(3,planetTex('#9fe3ea','#6bbfd0',3,0),0x7fe8ff),N=planet(2.9,planetTex('#2d62e8','#1a3aa8',9,1),0x4f8cff);
U.position.set(-6,0,-20);U.rotation.z=1.71;N.position.set(7,0,-22);N.rotation.z=.5;
[[4.2,4.9,.4],[5.2,5.5,.25]].forEach(([a,b,o])=>{const r=new THREE.Mesh(new THREE.RingGeometry(a,b,96),new THREE.MeshBasicMaterial({color:0xbfd6dd,transparent:true,opacity:o,side:2,depthWrite:false,blending:THREE.AdditiveBlending}));r.rotation.x=Math.PI/2;U.add(r)});
PL.add(U,N);
const gm=new THREE.MeshStandardMaterial({color:0x9a9fa8,roughness:.9}),moons=[[U,6.2,.5,0],[U,8,.35,2],[N,6.5,-.45,1]].map(([p,r,s,ph])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),gm);PL.add(m);return{m,c:p.position,r,s,p:ph}});

// ===== molekul =====
const mC=new THREE.MeshStandardMaterial({color:0x22262e,roughness:.35,metalness:.4,envMap:env}),mH=new THREE.MeshStandardMaterial({color:0xf2f6ff,roughness:.25,metalness:.1,envMap:env}),mHe=new THREE.MeshStandardMaterial({color:0xffd36b,roughness:.25,metalness:.2,envMap:env}),mB=new THREE.MeshStandardMaterial({color:0xbfc8d6,metalness:.6,roughness:.3,envMap:env});
const sph=(r,m)=>new THREE.Mesh(new THREE.SphereGeometry(r,24,16),m),bgeo=new THREE.CylinderGeometry(.09,.09,1,10),Yv=new THREE.Vector3(0,1,0),_a=new THREE.Vector3(),_o=new THREE.Vector3();
function setB(m,p,q,th){_a.copy(q).sub(p);const L=_a.length()||.001;m.visible=th>.02;m.position.copy(p).addScaledVector(_a,.5);m.quaternion.setFromUnitVectors(Yv,_a.normalize());m.scale.set(th,L,th)}
const TD=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(a=>new THREE.Vector3(...a).normalize());
function methane(s){const g=new THREE.Group();g.add(sph(.5*s,mC));const hs=[],bs=[];TD.forEach(()=>{const h=sph(.28*s,mH),b=new THREE.Mesh(bgeo,mB);g.add(h,b);hs.push(h);bs.push(b)});
g.set=(d,j,th)=>TD.forEach((v,i)=>{const p=v.clone().multiplyScalar(d*s).add(new THREE.Vector3(Math.sin(tt*37+i*5)*j,Math.cos(tt*41+i*3)*j,Math.sin(tt*29+i)*j));hs[i].position.copy(p);setB(bs[i],_o.set(0,0,0),p,th*s)});g.set(1.4,0,1);return g}
const mH2=new THREE.Group();{const a=sph(.3,mH),b=sph(.3,mH),c=new THREE.Mesh(bgeo,mB);a.position.x=-.45;b.position.x=.45;setB(c,a.position,b.position,.9);mH2.add(a,b,c)}
const mHeA=sph(.42,mHe),mCH=methane(1.1);
{const g=grp('atmo',0,100,0);mH2.position.set(-1.2,.3,10);mHeA.position.set(1.2,0,7);mCH.position.set(0,0,3);g.add(mH2,mHeA,mCH);
const l=new THREE.PointLight(0x9fd0ff,1.8,40);l.position.set(0,3,8);g.add(l);G.atmo.lg=l}
const cls=[];{const g=grp('clouds');for(let i=0;i<(mob?45:70);i++){const s=spr(cloudTex,new THREE.Color().setHSL(.58+R()*.05,.7,.45+R()*.2),9+R()*12,.5,0);s.position.set((R()-.5)*30,55+R()*58,(R()-.5)*26+8);s.b=s.position.clone();s.k=R()-.5;g.add(s);cls.push(s)}}
const m6=methane(.8);grp('mol6',4.5,.3,-10).add(m6);

// ===== zona kedalaman (y=-100) =====
{const g=grp('deep',0,-100,0);
const l1=new THREE.PointLight(0xff7a2a,2.6,60),l2=new THREE.PointLight(0x6fb0ff,1.8,60);l2.position.set(6,5,9);g.add(l1,l2);G.deep.l1=l1;
for(let i=0;i<26;i++){const s=spr(cloudTex,new THREE.Color().setHSL(.02+R()*.08,.5,.12+R()*.1),14+R()*10,.35,0);s.position.set((R()-.5)*40,(R()-.5)*20,(R()-.5)*30-6);s.k=R()-.5;g.add(s)}}
{const g=grp('earth',0,-100,0),e=new THREE.Mesh(new THREE.SphereGeometry(.7,32,24),new THREE.MeshStandardMaterial({map:planetTex('#2f6fe0','#2f9a5a',5,0),roughness:.7}));e.scale.setScalar(.6);g.add(e);g.e=e}
const crN=500,crD=[],crP=new Float32Array(crN*3);for(let i=0;i<crN;i++){const a=R()*TAU,b=Math.acos(2*R()-1);crD.push([Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a),.6+.4*R()])}
const crG=new THREE.BufferGeometry();crG.setAttribute('position',new THREE.BufferAttribute(crP,3));
grp('crush',0,-100,0).add(new THREE.Points(crG,new THREE.PointsMaterial({size:.22,map:glowTex,color:0xaad4ff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));
const pl=[];{const g=grp('plasma',0,-100,0);for(let i=0;i<(mob?90:130);i++){const s=spr(glowTex,new THREE.Color().setHSL(.02+R()*.08,1,.5),2,.5,1);s.q=[R(),R(),R(),R()];g.add(s);pl.push(s)}}
const m10=methane(1.6);grp('mol10',0,-100,0).add(m10);
const shock=spr(glowTex,0xffffff,1,0,1);grp('shock',0,-100,0).add(shock);
// lattice karbon -> kristal
const LAT=[],LB=[];[-1,1].forEach(x=>[-1,1].forEach(y=>[-1,1].forEach(z=>LAT.push(new THREE.Vector3(x,y,z)))));[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach(a=>LAT.push(new THREE.Vector3(...a)));
const LS=LAT.map(()=>new THREE.Vector3((R()-.5)*14,(R()-.5)*14,(R()-.5)*14)),latG=grp('lattice',0,-100,0),atoms=new THREE.Group(),cryst=mkD(1);
const LA=LAT.map(()=>{const m=sph(.34,mC);atoms.add(m);return m});LAT.forEach((p,i)=>{if(i>=8)LAT.forEach((q,j)=>{if(j<8&&p.distanceTo(q)<1.8){const b=new THREE.Mesh(bgeo,mB);atoms.add(b);LB.push([b,i,j])}})});
latG.add(atoms,cryst);
const hero=mkD(1.3);grp('hero').add(hero);
// hujan berlian (instanced, posisi dunia)
const NR=mob?220:420,rs=[];for(let i=0;i<NR*4;i++)rs.push(R());
const rain=new THREE.InstancedMesh(dgeo,dmat,NR),dm=new THREE.Object3D(),tc=new THREE.Color();rain.frustumCulled=false;
for(let i=0;i<NR;i++)rain.setColorAt(i,tc.setHSL(.5+R()*.2,.5,.8+R()*.2));grp('rain').add(rain);
function rainUpd(mode,n,cx,cy,cz,spd,spr_,sz){rain.count=n;for(let i=0;i<n;i++){const a=rs[i*4],b=rs[i*4+1],c=rs[i*4+2],d=rs[i*4+3];
if(mode==0){const H=30,y=((a*H-spd*tt*(.6+d*.8))%H+H)%H-H/2;dm.position.set(cx+(b-.5)*spr_,cy+y,cz+(c-.5)*spr_*.8)}
else{const f=(tt*.16*(.6+d)+a)%1,ang=b*TAU,r0=spr_*(.35+c*.65),k=1-f;dm.position.set(cx+Math.cos(ang)*r0*k,cy+(d-.5)*spr_*.9*k,cz-Math.abs(Math.sin(ang))*r0*k)}
dm.rotation.set(tt*d*2,tt*c*2+a*6,0);dm.scale.setScalar(sz*(.5+b));dm.updateMatrix();rain.setMatrixAt(i,dm.matrix)}rain.instanceMatrix.needsUpdate=true}
// sinar cahaya
const rays=[];{const g=grp('rays',0,-100,0);for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.5+R()*2,36),new THREE.MeshBasicMaterial({map:rayTex,color:0xbfe0ff,transparent:true,opacity:.1,depthWrite:false,blending:THREE.AdditiveBlending,side:2}));m.position.set((i-3.5)*3.6,2,-7);m.rotation.z=.25;m.k=R()*6;g.add(m);rays.push(m)}}

// ===== potongan planet (y=-300) =====
const clip=new THREE.Plane(new THREE.Vector3(0,0,-1),0);
{const g=grp('cut',0,-300,0);[[7.5,0x2f6bff,.22],[6.2,0x4fa6d8,.28],[3.8,0x2a4aa0,.4]].forEach(([r,c,o])=>g.add(new THREE.Mesh(new THREE.SphereGeometry(r,48,32),new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:o,side:2,depthWrite:false,roughness:.5,clippingPlanes:[clip]}))));
const core=new THREE.Mesh(new THREE.SphereGeometry(1.2,32,24),new THREE.MeshStandardMaterial({color:0xff9a3a,emissive:0xff6a10,emissiveIntensity:1.6,clippingPlanes:[clip]}));g.add(core,spr(glowTex,0xff9a3a,9,.9,1));
const l=new THREE.PointLight(0xaaccff,2.2,50);l.position.set(0,0,14);g.add(l)}

// ===== laboratorium (x=600) =====
const lab={};{const g=grp('lab',600,0,0),metal=new THREE.MeshStandardMaterial({color:0x8a94a3,metalness:1,roughness:.22,envMap:env}),cyl=(a,b,h,y,m)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,40),m||metal);o.position.y=y;g.add(o);return o};
const fl=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({color:0x0b1018,metalness:.9,roughness:.25,envMap:env}));fl.rotation.x=-Math.PI/2;g.add(fl);
cyl(1.8,2.2,.9,.45);cyl(.12,1.1,1,1.4);cyl(1.1,.12,1,2.42);cyl(.9,.9,1.4,3.6);cyl(.25,.25,6,6.5);
const bm=new THREE.MeshBasicMaterial({color:0x66aaff,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false});
lab.b=[-1,1].map(s=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,10,8),bm.clone());b.rotation.z=Math.PI/2;b.position.set(s*5.4,1.91,0);g.add(b);return b});
lab.s=spr(glowTex,0xffb060,.9,1,1);lab.s.position.set(0,1.91,0);g.add(lab.s);lab.c=mkD(.001);lab.c.position.set(0,1.91,0);g.add(lab.c);
lab.r=new THREE.Mesh(new THREE.TorusGeometry(5,.08,12,90),new THREE.MeshBasicMaterial({color:0x4fa0ff}));lab.r.position.set(0,4,-9);g.add(lab.r);
for(let i=0;i<5;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(3,2,.2),new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(.55+i*.02,.8,.25)}));p.position.set((i-2)*4,3,-12);g.add(p)}
for(let i=0;i<24;i++){const s=spr(glowTex,0x66ccff,.6+R()*1.4,.5,1);s.position.set((R()-.5)*30,R()*8,-6-R()*8);g.add(s)}
const l=new THREE.PointLight(0x7fb8ff,2.6,28);l.position.set(0,3.5,3);const l2=new THREE.PointLight(0xffc890,1.4,25);l2.position.set(-6,4,6);g.add(l,l2)}

// ===== wahana =====
const probe=new THREE.Group();{const gold=new THREE.MeshStandardMaterial({color:0xd8b25a,metalness:1,roughness:.3,envMap:env}),pn=new THREE.MeshStandardMaterial({color:0x1a2a5a,metalness:.7,roughness:.35,envMap:env});
const b=new THREE.Mesh(new THREE.BoxGeometry(.8,.5,.5),gold),d=new THREE.Mesh(new THREE.ConeGeometry(.55,.3,28,1,true),metal0());d.rotation.z=-Math.PI/2;d.position.x=.55;
function metal0(){return new THREE.MeshStandardMaterial({color:0xdddddd,metalness:1,roughness:.2,envMap:env,side:2})}
probe.add(b,d);[-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.1,1.4,.5),pn);p.position.set(-.1,s*1.1,0);probe.add(p)});grp('probe').add(probe)}

// ===== DEFINISI 19 SCENE: s=objek tampil, bg=warna latar, c=kamera(u)->[pos,lookAt,fov], u=animasi objek =====
const W=(a,b)=>a;const orb=(c,r,a,h)=>[c[0]+Math.sin(a)*r,c[1]+h,c[2]+Math.cos(a)*r];
const SD=[
{s:['space','sun','planets'],bg:[0x000003],c:u=>{u=sm(u);return[[0,2,lp(330,60,u)],[lp(0,-6,u),0,lp(400,-20,u)],50]}},
{s:['space','planets','hero'],bg:[0x000003],fx:'#fff',c:u=>[[lp(-1,-5,u),1,lp(-2,-10,u)],[-6,0,-20],lp(55,45,u)],u:u=>{G.hero.visible=u>.45;hero.scale.setScalar(.35);hero.position.set(lp(2.2,-1.6,u),.3-u*.4,lp(-6,-9.5,u));hero.rotation.set(u*6,u*9,.4)}},
{s:['space','planets'],bg:[0x000003],c:u=>{const a=lp(-.5,.5,sm(u));return[orb([0,0,-21],17,a,2),[lp(-6,7,sm(u)),0,lp(-20,-22,u)],50]}},
{s:['space','planets'],bg:[0x000003],c:u=>[V([5,2,2],[38,9,115],sm(u)),[0,0,-21],lp(50,55,u)]},
{s:['atmo','clouds'],bg:[0x0a3470],fog:.022,fx:'#2a6fd0',c:u=>{const T=[[-1.2,100.3,10],[-1.2,100.3,10],[1.2,100,7],[0,100,3]],w=u*2.999,i=w|0;return[[lp(.6,-.2,u),100.5,lp(22,7,u)],V(T[i],T[i+1],sm(w-i)),50]}},
{s:['space','planets','mol6'],bg:[0x000003],fx:'#2a6fd0',c:u=>{u=sm(u);return[V([4.7,.5,-7.8],[12,6,22],u),V([4.5,.3,-10],[0,0,-21],u),55]}},
{s:['atmo','clouds'],bg:[0x0a3470,0x010308],fog:.04,fx:'#2a6fd0',sh:.25,c:u=>{const y=lp(106,66,u);return[[Math.sin(u*9)*.4,y,lp(2,-3,u)],[0,y-9,lp(-4,-6,u)],lp(55,70,u)]}},
{s:['deep','crush','earth'],bg:[0x1a0508],fog:.02,sh:.08,c:u=>[[0,-100,lp(14,22,u)],[0,-100,0],lp(70,28,u)],u:u=>{cr=lp(13,4.5,sm(u));G.earth.e.rotation.y=tt}},
{s:['deep','plasma'],bg:[0x2a0800],fog:.025,fx:'#ff6a20',c:u=>{const a=lp(0,1.6,u);return[orb([0,-100,0],12,a,lp(-2,3,u)),[0,-99,0],65]}},
{s:['deep','mol10','shock'],bg:[0x1a0508],fog:.02,c:u=>[orb([0,-100,0],7,u*2.6,1.5),[0,-100,0],50],u:u=>{const b=cl((u-.3)/.45);m10.set(lp(1.4,7,b*b),.03+.3*u*u,1-b*1.1);m10.rotation.y=tt*.5;const f=cl((u-.3)/.25);shock.scale.setScalar(.1+f*22);shock.material.opacity=f>0&&f<1?(1-f)*.9:0}},
{s:['deep','lattice'],bg:[0x1a0508],fog:.02,fx:'#fff',c:u=>[orb([0,-100,0],lp(9,6,u),u*3,1+u),[0,-100,0],50],u:u=>{const p=sm(cl(u/.6)),k=sm(cl((u-.62)/.3)),ak=1-sm(cl((u-.75)/.2));
LAT.forEach((q,i)=>{LA[i].position.lerpVectors(LS[i],q,p);LA[i].position.x+=Math.sin(tt*9+i)*.06*(1-p)});LB.forEach(([b,i,j])=>setB(b,LA[i].position,LA[j].position,p>.75?.09*ak:0));atoms.scale.setScalar(Math.max(.001,ak));atoms.visible=ak>.01;cryst.scale.setScalar(Math.max(.001,k*1.9));cryst.rotation.y=tt*.8;latG.rotation.y=tt*.3}},
{s:['deep','hero','crush'],bg:[0x1a0508],fog:.025,c:u=>[[0,-100+lp(1.5,-2,u),9],[0,-100-u*2.5,0],55],u:u=>{hero.scale.setScalar(1.3);hero.position.set(0,-100-u*2.5,0);hero.rotation.set(.2,tt*1.2,0)}},
{s:['deep','rain','crush'],bg:[0x1a0508],fog:.03,c:u=>[[lp(-2,2,u),-100-u*3,12],[0,-100-u*3-1,0],55],u:u=>rainUpd(0,120,0,-100,0,2.2,14,.3)},
{s:['cut','rain'],bg:[0x02050c],fx:'#fff',c:u=>[V([0,-300,30],[0,-300,13],sm(u)),[0,-300,0],lp(60,50,u)],u:u=>rainUpd(1,mob?200:260,0,-300,0,0,6.4,.28)},
{s:['deep','rain','rays','crush'],bg:[0x0a1020],fog:.015,fx:'#fff',c:u=>[orb([0,-100,0],15,lp(-.5,.5,u),lp(-9,5,sm(u))),[0,-100,0],55],u:u=>{rainUpd(0,NR,0,-100,0,1.6,26,.32);rays.forEach(m=>m.material.opacity=.07+.05*Math.sin(tt*.8+m.k))}},
{s:['space','planets','probe'],bg:[0x000003],c:u=>[V([0,1,12],[-2,0,2],sm(u)),[0,0,-21],50],u:u=>{probe.scale.setScalar(.5);probe.position.set(lp(-12,12,u),2.5,-5);probe.rotation.set(tt*.3,.6,0)}},
{s:['lab'],bg:[0x02050a],fx:'#6fb0ff',c:u=>[V([588,3.2,11],[600.3,2.0,3.2],sm(u)),[600,1.9,0],lp(50,35,u)],u:u=>{const p=.6+.4*Math.sin(tt*14);lab.b.forEach(b=>{b.material.opacity=.4+.5*p});lab.s.scale.setScalar(.6+.5*p+u);lab.c.scale.setScalar(.001+sm(cl((u-.55)/.4))*.2);lab.c.rotation.y=tt*2;lab.r.rotation.z=tt*.3}},
{s:['space','planets','probe'],bg:[0x000003],fx:'#2a6fd0',c:u=>[V([5,0,-6],[14,3,12],sm(u)),[7,0,-22],lp(40,50,u)],u:u=>{probe.scale.setScalar(.35);probe.position.set(3.8,-.6,-12-u);probe.rotation.set(tt*.2,.5,tt*.1)}},
{s:['deep','rain','hero'],bg:[0x010204],fog:.03,c:u=>[[0,-100-u*8+1.2,7],[0,-100-u*8,0],45],u:u=>{dim=lp(1,.15,u);hero.scale.setScalar(.5*(1-.2*u));hero.position.set(0,-100-u*8,0);hero.rotation.set(.2,tt,0);rainUpd(0,28,0,-100,0,.7,16,.25)}}
];

// ===== ambient animasi tiap frame =====
function amb(){const t=tt;U.m.rotation.y=t*.06;N.m.rotation.y=t*.09;
moons.forEach(o=>o.m.position.set(o.c.x+Math.cos(t*o.s+o.p)*o.r,o.c.y+Math.sin(t*o.s+o.p)*o.r*.3,o.c.z+Math.sin(t*o.s+o.p)*o.r));
if(G.clouds.visible)cls.forEach(s=>{s.position.x=s.b.x+Math.sin(t*.1+s.b.z)*1.5;s.material.rotation=t*.02*s.k});
if(G.atmo.visible){mH2.rotation.set(t*.8,t*.5,0);mHeA.rotation.y=t;mCH.rotation.set(t*.6,t*.4,0);G.atmo.lg.intensity=1.8+(Math.sin(t*17)*Math.sin(t*5.3)>.93?9:0)}
if(G.mol6.visible){m6.rotation.set(t*.4,t*.7,0);m6.set(1.4,.03,1)}
if(G.deep.visible){G.deep.l1.intensity=2.6*dim;G.deep.children.forEach(o=>{if(o.k!==undefined&&o.material)o.material.rotation=t*.03*o.k})}
if(G.plasma.visible)pl.forEach(s=>{const q=s.q,y=((q[0]*16+t*(.8+q[1]*1.5))%16)-8,a=q[2]*TAU+t*.6*(q[3]-.5),r=1.5+q[3]*7*(1-Math.abs(y)/10);s.position.set(Math.cos(a)*r,y,Math.sin(a)*r);s.material.opacity=.5*Math.max(0,1-Math.abs(y)/8.5);s.scale.setScalar(1+q[1]*2.4)});
if(G.crush.visible){for(let i=0;i<crN;i++){const d=crD[i],r=cr*d[3]+Math.sin(t*6+i)*.15;crP[i*3]=d[0]*r;crP[i*3+1]=d[1]*r;crP[i*3+2]=d[2]*r}crG.attributes.position.needsUpdate=true}
if(G.probe.visible&&!probe.userData.x){}
}

// ===== kontrol scene =====
let cur=-1;const col=new THREE.Color(),col2=new THREE.Color();
function apply(i){const s=SD[i];Object.keys(G).forEach(k=>G[k].visible=s.s.includes(k));sc.fog=s.fog?new THREE.FogExp2(0,s.fog):null}
let lt=-1,ls=0;function clock(){const c=A.currentTime;if(c!==lt){lt=c;ls=performance.now()}return A.paused?c:Math.min(c+(performance.now()-ls)/1000,c+.12)}
const fade=$('fade'),seek=$('seek'),tm=$('tm');let drag=false;
function frame(){requestAnimationFrame(frame);const T=cl(clock(),0,END);tt=T;let i=0;while(i<18&&T>=ST[i+1])i++;
const en=i<18?ST[i+1]:END,u=cl((T-ST[i])/Math.max(.01,en-ST[i])),s=SD[i];if(i!==cur){cur=i;apply(i)}
cr=12;dim=1;const [p,l,f]=s.c(u);let sx=0,sy=0;if(s.sh){sx=(Math.sin(T*47)+Math.sin(T*31))*s.sh*u*.5;sy=Math.sin(T*53)*s.sh*u*.5}
cam.position.set(p[0]+sx,p[1]+sy,p[2]);cam.lookAt(l[0],l[1],l[2]);cam.fov=f*(cam.aspect<1?1.5:1);cam.updateProjectionMatrix();
s.u&&s.u(u);amb();
if(s.bg[1]!==undefined)sc.background.copy(col.setHex(s.bg[0]).lerp(col2.setHex(s.bg[1]),u));else sc.background.setHex(s.bg[0]);
if(sc.fog)sc.fog.color.copy(sc.background);
rd.render(sc,cam);
// transisi halus (dip ke warna) di batas scene
let d=9,fc='#000';if(i>0){d=T-ST[i];fc=s.fx||'#000'}if(i<18){const e=ST[i+1]-T;if(e<d){d=e;fc=SD[i+1].fx||'#000'}}
let o=cl(1-d/.3);o=o*o*(3-2*o);if(T<.6)o=Math.max(o,1-T/.6);if(T>END-1.3)o=Math.max(o,cl((T-(END-1.3))/1.3));
fade.style.opacity=o;fade.style.background=fc;
if(!drag)seek.value=T;tm.textContent=T.toFixed(1)+' / '+END;$('pp').textContent=A.paused?'▶':'⏸'}

// ===== UI =====
function resize(){rd.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight}
addEventListener('resize',resize);resize();
const play=()=>{if(A.ended||A.currentTime>=END-.05)A.currentTime=0;A.play().catch(e=>{$('msg').textContent='Audio tidak bisa diputar: '+e.message})};
$('go').onclick=()=>{$('start').style.display='none';play()};
$('pp').onclick=()=>A.paused?play():A.pause();
$('rs').onclick=()=>{A.currentTime=0;play()};
seek.oninput=()=>{drag=true;A.currentTime=+seek.value};seek.onchange=()=>{drag=false};
function rows(){const b=$('rows');b.innerHTML='';ST.forEach((v,i)=>{const r=document.createElement('div');r.innerHTML=`<span>Scene ${i+1}</span><input type="number" step="0.05" min="0" max="${END}" value="${v}" ${i?'':'disabled'}><button data-n="${i}">⏱</button><button data-j="${i}">▶</button>`;b.appendChild(r)})}
$('rows').onclick=e=>{const t=e.target,inp=t.parentNode.querySelector('input');if(t.dataset.n!==undefined&&t.dataset.n!=='0')inp.value=A.currentTime.toFixed(2);if(t.dataset.j!==undefined)A.currentTime=+inp.value};
$('cfg').onclick=()=>{rows();$('panel').style.display='block'};$('cl').onclick=()=>$('panel').style.display='none';
$('sv').onclick=()=>{const v=[...document.querySelectorAll('#rows input')].map(x=>+x.value);v[0]=0;if(v.some((x,i)=>i&&!(x>v[i-1]&&x<END))){alert('Timestamp harus berurutan naik dan < '+END);return}ST=v;localStorage.setItem('dr_st',JSON.stringify(v));$('panel').style.display='none'};
$('df').onclick=()=>{ST=DEF.slice();localStorage.removeItem('dr_st');rows()};
A.addEventListener('error',()=>{$('msg').textContent='audio.mp3 tidak ditemukan.'});
$('msg').textContent='';apply(0);frame();
}
