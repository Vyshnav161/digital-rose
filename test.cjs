'use strict';
const assert=require('node:assert/strict');
const {createRose,createBouquet,orbitView,orbitPoint,dragOrbit,petalLight,bouquetSpecs,DEFAULT_VIEW}=require('./rose');
const p=createBouquet();assert(p.length>100000);assert.equal(p.length,createBouquet().length);
assert(p.every(v=>[v.x,v.y,v.z,v.nx,v.ny,v.nz,v.tone,v.g].every(Number.isFinite)&&v.g>=0&&v.g<1));
const blooms=bouquetSpecs.map((b,i)=>p.filter(q=>q.kind&&q.flower===i));
const heads=blooms.map(a=>({lo:Math.min(...a.map(q=>q.y)),hi:Math.max(...a.map(q=>q.y)),min:Math.min(...a.map(q=>q.x)),max:Math.max(...a.map(q=>q.x))}));
assert(heads[2].hi>heads[1].hi+.16&&heads[1].hi>heads[0].hi+.16);
assert(heads[2].max-heads[2].min>heads[0].max-heads[0].min&&heads[2].max-heads[2].min>heads[1].max-heads[1].min);
const grip=p.filter(q=>q.y< -1.57);assert(grip.length>100);assert(Math.max(...grip.map(q=>q.x))-Math.min(...grip.map(q=>q.x))<.27);assert(Math.max(...grip.map(q=>q.z))-Math.min(...grip.map(q=>q.z))<.26);
assert(new Set(blooms[2].map(q=>q.petal)).size>=30);
for(const [w,h] of [[320,568],[390,844],[1440,900],[844,390],[1920,1080]])for(const yaw of [0,.8,1.6,2.4,3.14,4.4,5.2,6.28])for(const pitch of [-1.53,-.6,0,.34,.9,1.53]){
 const v=orbitView(yaw,pitch,w,h);for(let i=0;i<p.length;i+=11){const q=orbitPoint(p[i],v);assert(q.x>=0&&q.x<=w&&q.y>=0&&q.y<=h,JSON.stringify({q,w,h,yaw,pitch}));assert(petalLight(p[i],v)>=0&&petalLight(p[i],v)<=1)}
}
const a=dragOrbit(DEFAULT_VIEW.yaw,DEFAULT_VIEW.pitch,150,100);assert(a.yaw!==DEFAULT_VIEW.yaw&&a.pitch!==DEFAULT_VIEW.pitch);assert(dragOrbit(0,0,0,10000).pitch<Math.PI/2);
const q=p.find(q=>q.kind&&q.flower===0),front=orbitPoint(q,orbitView(0,.34,1440,900)),back=orbitPoint(q,orbitView(Math.PI,.34,1440,900));assert(Math.abs(front.x-back.x)>100);
console.log('Layered petal geometry, staggered heights, converging stems, perspective, full yaw/pitch orbit, and 240 viewport/view combinations passed. '+p.length+' points.');
