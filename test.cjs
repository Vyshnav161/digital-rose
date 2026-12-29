'use strict';
const assert=require('node:assert/strict');
const {createRose,createBouquet,bouquetPoint,bouquetSpecs,project,ease}=require('./rose');
const points=createBouquet();
assert(points.length>140000);assert.deepEqual(points,createBouquet());
assert(points.every(v=>[v.x,v.y,v.z,v.g,v.b].every(Number.isFinite)&&v.g>=0&&v.g<1));
assert.equal(bouquetSpecs.length,3);
assert.equal(bouquetSpecs[2].side,0);assert(bouquetSpecs[2].open>bouquetSpecs[0].open&&bouquetSpecs[2].open>bouquetSpecs[1].open);
for(const [w,h] of [[390,844],[1440,900],[844,390],[320,568],[1920,1080]])for(const a of [0,1,2,3,4,5]){
 const ranges=bouquetSpecs.map(()=>({min:Infinity,max:-Infinity,lo:Infinity,hi:-Infinity}));
 for(const v of points){const q=bouquetPoint(v,a,1,w,h);assert(q.x>=0&&q.x<=w&&q.y>=0&&q.y<=h,JSON.stringify({w,h,a,q}));if(v.h){const r=ranges[v.flower];r.min=Math.min(r.min,q.x);r.max=Math.max(r.max,q.x);r.lo=Math.min(r.lo,q.y);r.hi=Math.max(r.hi,q.y)}}
 const [left,right,mid]=ranges;
 assert(mid.max-mid.min>left.max-left.min&&mid.max-mid.min>right.max-right.min);
 assert((left.min+left.max)/2<(mid.min+mid.max)/2&&(right.min+right.max)/2>(mid.min+mid.max)/2);
 assert(mid.lo<left.lo&&mid.lo<right.lo);
}
assert.equal(ease(0),0);assert.equal(ease(1),1);
console.log('Three distinct red rose geometries, dominant center flower, five screen sizes, six rotation angles and deterministic bloom passed: '+points.length+' points.');