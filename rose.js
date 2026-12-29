/* Digital Rose — entirely procedural geometry. No image, texture, or audio assets. */
(function(root){
'use strict';
const PI=Math.PI, TAU=2*PI, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function createRose(){
 let points=[], seed=34698;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 function add(x,y,z,g,h,b,k){points.push({x,y,z,g,h,b,k:k||rand(),glyph:rand()});}
 // Cylinder with gently bending centreline. Each sample is a visible character.
 for(let j=0;j<=180;j++){let t=j/180,y=-1.63+2.04*t;let cx=.055*Math.sin(PI*t*1.7);
  for(let i=0;i<22;i++){let a=i/22*TAU,r=.039-.010*t;add(cx+r*Math.cos(a),y,r*Math.sin(a),t*.24,0,.48+.37*Math.cos(a-.5));}}
 // Curved lanceolate leaves, with a folded midrib and scalloped margins.
 for(const [y0,ang,L,W,phase] of [[-.68,2.83,.83,.26,.22],[-.29,-.36,.77,.24,.28],[-1.09,.92,.61,.20,.16]]){
  for(let i=0;i<=87;i++){let t=i/87;let w=W*Math.pow(Math.sin(PI*t),.78);let r=.035+L*t;
   for(let j=0;j<=33;j++){let u=j/16.5-1;let wave=1+.045*Math.sin(t*PI*25);let k=u*w*wave;
    let yr=y0+.37*Math.sin(t*PI*.86)-.21*t*t-.10*Math.abs(u)*Math.sin(t*PI);
    let x=Math.cos(ang)*r-Math.sin(ang)*k+.045*Math.sin((y0+1.63)/2.04*PI*1.7);
    let z=Math.sin(ang)*r+Math.cos(ang)*k;
    let vein=Math.abs(u)<.10?.27:Math.abs(Math.sin(t*30+Math.abs(u)*8))<.10?.10:0;
    add(x,yr,z,phase+t*.22,0,.45+.29*(1-Math.abs(u))+vein);}
  }}
 // Five green sepals clasp the underside of the flower.
 for(let n=0;n<5;n++){let a=n*TAU/5+.35;
  for(let i=0;i<54;i++){let t=i/53;let r=.07+.42*t;let w=.12*Math.sin(PI*t);
   for(let j=0;j<17;j++){let u=j/8-1;add(Math.cos(a)*r+Math.sin(a)*w*u,.36-.10*Math.sin(PI*t)+.24*t,Math.sin(a)*r-Math.cos(a)*w*u,.40+.12*t,0,.45+.35*(1-Math.abs(u)));}
  }}
 // Overlapping rose petals: outer cups, nested spirals, and curled inner bud.
 const layers=[{n:6,R:.85,H:.92,W:.49,o:.30},{n:7,R:.69,H:1.00,W:.44,o:.85},{n:6,R:.52,H:1.085,W:.35,o:.23},{n:5,R:.37,H:1.12,W:.26,o:1.0},{n:5,R:.24,H:1.15,W:.18,o:.45},{n:3,R:.12,H:1.16,W:.10,o:1.6}];
 layers.forEach((layer,li)=>{for(let p=0;p<layer.n;p++){let theta=p*TAU/layer.n+layer.o, asym=(rand()-.5)*.13, tilt=(rand()-.5)*.08;
  for(let j=0;j<=57;j++){let t=j/57;let w=layer.W*Math.pow(Math.sin(PI*t*.77),.88);let r=.055+layer.R*Math.pow(Math.sin(t*PI/2),1.19);
   for(let i=0;i<=32;i++){let u=i/16-1;let twist=theta+.43*t+(li%2?.1:-.1)*u, curl=Math.pow(t,4);
    let width=u*w*(1+.035*Math.sin(t*PI*10+p));
    let radial=r-.16*layer.R*u*u*Math.sin(t*PI)+curl*.10*layer.R*Math.cos(u*PI*1.2);
    let y=.35+layer.H*Math.sin(t*PI/2)-.20*curl*u*u+.026*curl*Math.sin(u*PI*1.35+p)+tilt*t+asym*u*t;
    if(li===0)y-=.08*curl;
    let x=Math.cos(twist)*radial-Math.sin(twist)*width,z=Math.sin(twist)*radial+Math.cos(twist)*width;
    let lit=.18+.47*Math.pow(t,2)+.31*curl+ .14*Math.cos(theta+.6)-.16*Math.abs(u)+rand()*.11;
    let g=.45+li*.061+t*.19+(p/layer.n)*.04;
    add(x,y,z,g,1,clamp(lit,.17,1));
   }
  }
 }});
 return points;
}
function project(p,angle,w,h){
 let c=Math.cos(angle),s=Math.sin(angle),x=p.x*c+p.z*s,z=p.z*c-p.x*s;
 const f=5.8/(5.8-z),scale=Math.min(h*.252,w*.43);
 return {x:w/2+x*scale*f,y:h*.485-p.y*scale*f,z};
}
if(typeof module!=='undefined'&&module.exports){module.exports={createRose,project,ease};return}
const canvas=document.getElementById('rose'),ctx=canvas.getContext('2d',{alpha:false});
let points=createRose(),W=0,H=0,D=1,cell=4,cols=0,rows=0,depth,ids,light,angle=-.45,rotation=0,elapsed=0,last=0,painted=0,paused=false,drag=false,px=0,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const duration=9, pause=document.getElementById('pause'), status=document.getElementById('status'), progress=document.getElementById('progress');
const greens=['#123d24','#225938','#34784b','#47975b','#62c77b','#8deea3','#b6ffd3'];
const pinks=['#4b0a29','#77133d','#a71b53','#cf2f73','#eb4894','#ff75b3','#ffb0d8'];
const chars='.:;+=*01X#%';
function resize(){let rect=canvas.getBoundingClientRect();W=Math.max(1,rect.width);H=Math.max(1,rect.height);D=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);ctx.setTransform(D,0,0,D,0,0);
 cell=clamp(Math.min(H,W)*.00435,2.4,4.2);cols=Math.ceil(W/cell);rows=Math.ceil(H/cell);depth=new Float32Array(cols*rows);ids=new Int32Array(cols*rows);light=new Float32Array(cols*rows);draw();}
function draw(){
 if(!depth)return;ctx.fillStyle='#020403';ctx.fillRect(0,0,W,H);depth.fill(-1e9);ids.fill(-1);
 let g=reduce?1:clamp(elapsed/duration,0,1),a=angle+rotation,c=Math.cos(a),s=Math.sin(a),scale=Math.min(H*.252,W*.43);
 for(let i=0;i<points.length;i++){let p=points[i];let reveal=g===1?1:clamp((g-p.g)*12,0,1);if(reveal<=0||p.k>reveal)continue;
  let x=p.x*c+p.z*s,z0=p.z*c-p.x*s,z=z0*.986+p.y*.167,f=5.8/(5.8-z);
  let yy=p.y*.986-z0*.167, xx=x;
  if(p.h){let grow=ease(reveal);xx*=.72+.28*grow;yy=.36+(yy-.36)*(.65+.35*grow)}
  let gx=Math.round((W*.5+xx*scale*f)/cell),gy=Math.round((H*.485-yy*scale*f)/cell);
  if(gx<0||gx>=cols||gy<0||gy>=rows)continue;let n=gy*cols+gx;
  if(z>depth[n]){depth[n]=z;ids[n]=i;light[n]=clamp(p.b+.11*z+.12*x,0,1);}
 }
 ctx.font=Math.max(3,cell*1.43)+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
 // Draw from dark to bright in groups (only actual surface characters survive depth test).
 let buckets=Array.from({length:14},()=>[]);
 for(let n=0;n<ids.length;n++){let i=ids[n];if(i<0)continue;let p=points[i];let b=clamp(Math.floor(light[n]*7),0,6);b+=p.h?7:0;buckets[b].push(n);}
 for(let b=0;b<14;b++){ctx.fillStyle=b<7?greens[b]:pinks[b-7];for(let n of buckets[b]){let p=points[ids[n]],v=clamp(Math.floor((p.glyph*.65+light[n]*.35)*chars.length),0,chars.length-1);let x=(n%cols)*cell,y=Math.floor(n/cols)*cell;
  ctx.fillText(chars[v],x,y);}}
 // A very subtle atmospheric halo, not a raster image.
 ctx.globalCompositeOperation='screen';let gy=H*.485-scale*.91,gx=W*.5,r=scale*1.08;let glow=ctx.createRadialGradient(gx,gy,0,gx,gy,r);glow.addColorStop(0,'rgba(85,0,35,'+(.065*ease((g-.43)*3))+')');glow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=glow;ctx.fillRect(gx-r,gy-r,2*r,2*r);ctx.globalCompositeOperation='source-over';
 status.textContent=g<.24?'Germinating':g<.45?'Unfolding leaves':g<1?'Blooming':'In full bloom';
 progress.style.width=(g*100).toFixed(1)+'%';
}
function tick(t){let dt=last?Math.min(.08,(t-last)/1000):0;last=t;if(!paused&&!reduce){elapsed+=dt;if(!drag)rotation+=dt*.13;}if(!paused&&!reduce&&t-painted>=32){draw();painted=t}requestAnimationFrame(tick)}
canvas.addEventListener('pointerdown',e=>{drag=true;px=e.clientX;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(drag){angle+=(e.clientX-px)*.009;px=e.clientX;draw()}});
function release(){drag=false}canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();angle+=e.key==='ArrowRight'?.15:-.15;draw()}});
pause.addEventListener('click',()=>{paused=!paused;pause.textContent=paused?'Resume':'Pause';pause.setAttribute('aria-pressed',String(paused))});
document.getElementById('replay').addEventListener('click',()=>{elapsed=0;paused=false;reduce=false;pause.textContent='Pause';pause.setAttribute('aria-pressed','false');draw()});
window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{last=0});resize();requestAnimationFrame(tick);
})(typeof globalThis!=='undefined'?globalThis:this);