/* Digital Rose — original procedural flower surfaces, no external assets. */
(function(){
'use strict';
const PI=Math.PI,TAU=2*PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const DEFAULT_VIEW={yaw:-.19,pitch:.32};
const bouquetSpecs=[
 // One fully open central rose, surrounded by eight individually offset blooms.
 {angle:0, radius:0,scale:1,height:1.18,open:1,tilt:0,phase:.5,seed:34698,delay:0},
 {angle:.12,radius:1.38,scale:.72,height:.89,open:.88,tilt:.26,phase:1.25,seed:47329,delay:.09},
 {angle:.87,radius:1.43,scale:.64,height:.73,open:.74,tilt:.34,phase:2.47,seed:82641,delay:.13},
 {angle:1.62,radius:1.32,scale:.79,height:.83,open:.92,tilt:.30,phase:3.44,seed:51739,delay:.05},
 {angle:2.42,radius:1.47,scale:.69,height:.68,open:.81,tilt:.37,phase:4.19,seed:90253,delay:.14},
 {angle:3.18,radius:1.35,scale:.76,height:.94,open:.89,tilt:.27,phase:.72,seed:46711,delay:.06},
 {angle:3.94,radius:1.42,scale:.63,height:.81,open:.73,tilt:.33,phase:2.94,seed:89617,delay:.12},
 {angle:4.76,radius:1.33,scale:.78,height:1.00,open:.93,tilt:.25,phase:1.81,seed:53109,delay:.07},
 {angle:5.51,radius:1.46,scale:.68,height:.77,open:.80,tilt:.35,phase:4.82,seed:60349,delay:.11}
];
function unit(x,y,z){let l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l]}
function normal(a,b,c,d){const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],i=d[0]-c[0],j=d[1]-c[1],k=d[2]-c[2];return unit(y*k-z*j,z*i-x*k,x*j-y*i)}
function createRose(openness=1,seed=34698,resolution=1){
 const out=[];const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const add=(v,n,g,kind,tone,petal=-1,layer=-1)=>out.push({x:v[0],y:v[1],z:v[2],nx:n[0],ny:n[1],nz:n[2],g,kind,tone,petal,layer,k:rnd(),glyph:rnd()});
 function surface(fn,nt,nu,attributes){
  nt=Math.ceil(nt*resolution);nu=Math.ceil(nu*resolution);
  for(let j=0;j<=nt;j++){const t=j/nt;
   for(let i=0;i<=nu;i++){const u=i/nu*2-1;
    const v=fn(t,u),n=normal(fn(Math.max(0,t-.003),u),fn(Math.min(1,t+.003),u),fn(t,Math.max(-1,u-.005)),fn(t,Math.min(1,u+.005)));
    add(v,n,...attributes(t,u));
   }
  }
 }
 // Solid stem with subtle curvature.
 for(let j=0;j<=160;j++){let t=j/160,y=-1.63+2.02*t;
  for(let i=0;i<20;i++){const a=i*TAU/20,r=.027-.006*t;add([.035*Math.sin(PI*t)+r*Math.cos(a),y,r*Math.sin(a)],[Math.cos(a),0,Math.sin(a)],t*.22,0,.65);}
 }
 // Rose leaves: tapered, finely serrated, folded blades, raised midribs.
 const leaves=[[-.90,2.73,.66,.205,.20],[-.42,-.37,.74,.217,.29],[-1.20,.61,.47,.145,.14]];
 leaves.forEach(([y0,a,L,W,start],li)=>{
  const fn=(t,u)=>{let r=.024+L*t,w=W*Math.pow(Math.sin(PI*t),.86)*(1+.054*Math.sin(t*PI*28)),k=u*w;
   return [.035*Math.sin((y0+1.63)/2.02*PI)+Math.cos(a)*r-Math.sin(a)*k,y0+.25*Math.sin(t*PI*.96)-.11*t*t-.084*Math.abs(u)*Math.sin(t*PI),Math.sin(a)*r+Math.cos(a)*k]};
  surface(fn,67,29,(t,u)=>[start+.20*t,0,.50+(Math.abs(u)<.075?.35:.09*Math.cos(u*PI)), -1,-1]);
 });
 // Rounded green receptacle at the base and slender pointed sepals, not a green crown.
 for(let j=0;j<29;j++){const t=j/28,phi=t*PI/2,r=.18*Math.sin(phi),y=.32+.17*(1-Math.cos(phi));
  for(let i=0;i<38;i++){let a=TAU*i/38;add([r*Math.cos(a),y,r*Math.sin(a)],[Math.sin(phi)*Math.cos(a),-Math.cos(phi),Math.sin(phi)*Math.sin(a)],.34+t*.1,0,.58)}
 }
 for(let k=0;k<5;k++){const a=k*TAU/5+.45;
  surface((t,u)=>{let r=.10+.30*t,w=.07*Math.sin(PI*t);return [Math.cos(a)*r-Math.sin(a)*u*w,.37+.21*t-.075*t*t,Math.sin(a)*r+Math.cos(a)*u*w]},27,12,(t,u)=>[.36+.10*t,0,.50+.14*(1-Math.abs(u))]);
 }
 // A rose is a sequence of separate, overlapping cupped petals. The broad outer
 // petals curl back over a rounded bowl; nested whorls rise around a small spiral.
 // The surface is evaluated in cylindrical coordinates; no conical base or spike rim.
 const layers=[
  {n:5,r:.89,h:.70,arc:.69,turn:.28,lip:.11,phase:.15},
  {n:6,r:.73,h:.83,arc:.69,turn:.49,lip:.07,phase:.61},
  {n:5,r:.55,h:.92,arc:.73,turn:.62,lip:.025,phase:1.16},
  {n:5,r:.39,h:1.00,arc:.73,turn:.72,lip:-.025,phase:.37},
  {n:4,r:.24,h:1.035,arc:.86,turn:.84,lip:-.044,phase:1.50},
  {n:3,r:.128,h:1.025,arc:.95,turn:1.05,lip:-.036,phase:.83},
  {n:2,r:.061,h:.99,arc:1.05,turn:1.35,lip:-.018,phase:2.1}
 ];
 let petalId=0;
 layers.forEach((l,li)=>{
  for(let k=0;k<l.n;k++,petalId++){
   const theta=k*TAU/l.n+l.phase+(rnd()-.5)*.11, heightJ=(rnd()-.5)*.16,radiusJ=.94+rnd()*.12, bias=(rnd()-.5)*.13,tint=(rnd()-.5)*.12;
   const arc=l.arc*TAU/l.n;
   const fn=(t,u)=>{
    const ts=Math.sin(t*PI/2),edge=Math.pow(Math.abs(u),2.5),rim=Math.pow(t,6);
    // The underside expands early and rounds upward into the petal cup.
    const radius=(.075+(l.r*radiusJ-.075)*Math.pow(ts,.56))*openness;
    const openLip=l.lip*openness-(1-openness)*.12;
    const r=radius*(1-.115*edge*Math.sin(t*PI/2)) + openLip*rim*(1-.35*edge)
      +.046*Math.sin(t*PI)*(1-u*u)+.015*rim*Math.cos(u*PI*1.3+bias);
    // A rolled rim curves down on the outer petals, with broad individual lobes.
    const yy=.40+l.h*Math.pow(ts,1.45)+heightJ*t
      -.24*edge*Math.pow(t,2.1)*(li<3?1:.72)
      -Math.max(0,openLip)*.84*rim +.043*rim*Math.sin(u*PI+bias)
      +(1-openness)*.16*t + bias*u*t*.23;
    const a=theta+arc*u*Math.pow(ts,.48)+l.turn*t;
    return [Math.cos(a)*r,yy,Math.sin(a)*r];
   };
   const id=petalId;
   surface(fn,60,42,(t,u)=>{
    const rim=Math.pow(t,6),edge=Math.pow(Math.abs(u),5);
    const tone=clamp(.37+.20*t+.28*rim-.115*edge+tint+(li%2)*.07,.20,.92);
    return [.40+li*.049+t*.20+(k/l.n)*.035,1,tone,id,li]
   });
  }
 });
 return out;
}
function createBouquet(){
 const points=[];
 bouquetSpecs.forEach((b,flower)=>{
  const c=Math.cos(b.phase),s=Math.sin(b.phase),ax=Math.cos(b.angle),az=Math.sin(b.angle);
  const ct=Math.cos(b.tilt),st=Math.sin(b.tilt);
  const local=createRose(b.open,b.seed,flower===0?.92:.53);
  // Closely gathered stems radiate gently into an asymmetrical round canopy.
  // The lower stems are nearly parallel, rather than fanning from a single point.
  const spread=y=> b.radius===0?0:.096+(b.radius*.94-.096)*ease((y+1.36)/1.76);
  const bx=ax*spread(.40),by=-1.63+2.03*b.height,bz=az*spread(.40);
  const turn=(x,y,z)=>{
   const r=x*ax+z*az,rt=r*ct+y*st,dy=y*ct-r*st;
   return [x+(rt-r)*ax,dy,z+(rt-r)*az];
  };
  for(const p of local){
   const localX=p.x*c+p.z*s,localZ=p.z*c-p.x*s,localY=p.y;
   let x,y,z,n;
   const nn=[p.nx*c+p.nz*s,p.ny,p.nz*c-p.nx*s];
   if(p.kind || localY>=.40){
    const v=turn(localX*b.scale,(localY-.40)*b.scale,localZ*b.scale);
    x=bx+v[0];y=by+v[1];z=bz+v[2];n=unit(...turn(...nn));
   }else{
    const leafScale=Math.hypot(localX,localZ)>.065?(flower===0?.75:.84):1;
    x=localX*b.scale*leafScale+ax*spread(localY);
    y=-1.63+(localY+1.63)*b.height-.42*(1-ease((localY+1.63)/1.08));
    z=localZ*b.scale*leafScale+az*spread(localY);
    n=unit(...nn);
   }
   points.push({...p,x,y,z,nx:n[0],ny:n[1],nz:n[2],flower,bx,by,bz,g:clamp(p.g*.88+b.delay,0,.985)});
  }
 });
 return points;
}
function orbitView(yaw,pitch,w,h){
 return {cy:Math.cos(yaw),sy:Math.sin(yaw),cp:Math.cos(pitch),sp:Math.sin(pitch),s:Math.min(h*(.213-.024*Math.abs(Math.sin(pitch))),w*.193),w,h};
}
function orbitPoint(p,view,g=1){
 let x=p.x,y=p.y,z=p.z;
 if(p.kind&&g!==1){const r=ease(clamp((g-p.g)*12,0,1));const a=.58+.42*r;x=p.bx+(x-p.bx)*a;y=p.by+(y-p.by)*(.76+.24*r);z=p.bz+(z-p.bz)*a}
 const xx=x*view.cy+z*view.sy,zz=z*view.cy-x*view.sy;
 const yy=y*view.cp-zz*view.sp,depth=y*view.sp+zz*view.cp;
 const f=7/(7-depth);
 return {x:view.w*.5+xx*view.s*f,y:view.h*.485-yy*view.s*f,z:depth};
}
function petalLight(p,v){
 // Two-sided normals and a broad photographic key/fill light follow the camera.
 // Dark folds and lit rounded lips make separate overlapping petals readable.
 let nx=p.nx*v.cy+p.nz*v.sy,nz=p.nz*v.cy-p.nx*v.sy;
 let ny=p.ny*v.cp-nz*v.sp;nz=p.ny*v.sp+nz*v.cp;
 const sign=nz<0?-1:1;nx*=sign;ny*=sign;nz*=sign;
 const key=Math.max(0,-.38*nx+.67*ny+.63*nz),fill=Math.max(0,.69*nx+.20*ny+.60*nz);
 return clamp(p.kind?(.08+p.tone*.67+key*.40+fill*.13):(.06+p.tone*.67+key*.32+fill*.10),.12,1);
}
function dragOrbit(yaw,pitch,dx,dy){return {yaw:(yaw+dx*.008)%TAU,pitch:clamp(pitch+dy*.008,-PI*.49,PI*.49)}}
if(typeof module!=='undefined'&&module.exports){module.exports={createRose,createBouquet,orbitView,orbitPoint,dragOrbit,petalLight,bouquetSpecs,DEFAULT_VIEW};return}
const canvas=document.getElementById('rose'),ctx=canvas.getContext('2d',{alpha:false});
let points=createBouquet(),W=0,H=0,D=1,cell=3,cols=0,rows=0,depth,ids,light,yaw=DEFAULT_VIEW.yaw,pitch=DEFAULT_VIEW.pitch,elapsed=0,last=0,lastDraw=0,paused=false,drag=false,px=0,py=0,dirty=true,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const duration=9,pause=document.getElementById('pause'),status=document.getElementById('status'),progress=document.getElementById('progress');
const greens=['#0e2b19','#154225','#205632','#2b7040','#34874d','#479e5e','#61bb73','#79d08a','#a0e8a8','#c0f2c5'];
const reds=['#58090e','#751018','#9b1520','#c01d28','#df2632','#f33640','#ff4b51','#ff6260','#ff8076','#ffab98'];
const chars=':;+=*01X#%';
function resize(){const r=canvas.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);D=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);ctx.setTransform(D,0,0,D,0,0);cell=clamp(Math.min(W,H)*.0035,1.75,3.55);cols=Math.ceil(W/cell);rows=Math.ceil(H/cell);depth=new Float32Array(cols*rows);ids=new Int32Array(cols*rows);light=new Float32Array(cols*rows);dirty=true}
function draw(){
 if(!depth)return;ctx.fillStyle='#020403';ctx.fillRect(0,0,W,H);depth.fill(-1e6);ids.fill(-1);
 const g=reduce?1:clamp(elapsed/duration,0,1),view=orbitView(yaw,pitch,W,H);
 // Perspective projection and a shared depth buffer: every bloom, stalk and leaf
 // belongs to the same orbitable scene. Foreground characters occlude rear ones.
 for(let i=0;i<points.length;i++){
  const p=points[i],reveal=g===1?1:clamp((g-p.g)*12,0,1);if(reveal<=0||p.k>reveal)continue;
  const q=orbitPoint(p,view,g),gx=Math.round(q.x/cell),gy=Math.round(q.y/cell);
  if(gx<0||gx>=cols||gy<0||gy>=rows)continue;const n=gy*cols+gx;
  if(q.z>depth[n]){depth[n]=q.z;ids[n]=i;light[n]=petalLight(p,view)}
 }
 ctx.font=(cell*1.55)+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
 const buckets=Array.from({length:20},()=>[]);
 for(let n=0;n<ids.length;n++){const i=ids[n];if(i<0)continue;const p=points[i],b=clamp(Math.floor(light[n]*10),0,9)+(p.kind?10:0);buckets[b].push(n)}
 for(let b=0;b<20;b++){ctx.fillStyle=b<10?greens[b]:reds[b-10];for(const n of buckets[b]){const p=points[ids[n]],v=clamp(Math.floor((p.glyph*.54+light[n]*.46)*chars.length),0,chars.length-1);ctx.fillText(chars[v],n%cols*cell,Math.floor(n/cols)*cell)}}
 status.textContent=g<.24?'Germinating':g<.40?'Unfolding leaves':g<1?'Blooming':'In full bloom';progress.style.width=(g*100).toFixed(1)+'%';
}
function tick(t){const dt=last?Math.min(.08,(t-last)/1000):0;last=t;if(!paused&&!reduce&&elapsed<duration){elapsed=Math.min(duration,elapsed+dt);dirty=true}if(dirty&&t-lastDraw>=30){draw();dirty=false;lastDraw=t}requestAnimationFrame(tick)}
canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;drag=true;px=e.clientX;py=e.clientY;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag||!e.isPrimary)return;const v=dragOrbit(yaw,pitch,e.clientX-px,e.clientY-py);yaw=v.yaw;pitch=v.pitch;px=e.clientX;py=e.clientY;dirty=true});
function release(){drag=false}for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release);
function resetView(){yaw=DEFAULT_VIEW.yaw;pitch=DEFAULT_VIEW.pitch;dirty=true}
canvas.addEventListener('dblclick',resetView);
canvas.addEventListener('keydown',e=>{const directions={ArrowLeft:[-18,0],ArrowRight:[18,0],ArrowUp:[0,-18],ArrowDown:[0,18]};if(directions[e.key]){e.preventDefault();const v=dragOrbit(yaw,pitch,...directions[e.key]);yaw=v.yaw;pitch=v.pitch;dirty=true}else if(e.key==='Home'){e.preventDefault();resetView()}});
pause.addEventListener('click',()=>{paused=!paused;pause.textContent=paused?'Resume':'Pause';pause.setAttribute('aria-pressed',String(paused))});
document.getElementById('replay').addEventListener('click',()=>{elapsed=0;paused=false;reduce=false;pause.textContent='Pause';pause.setAttribute('aria-pressed','false');resetView()});
document.getElementById('reset').addEventListener('click',resetView);
window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{last=0});resize();requestAnimationFrame(tick);
})();