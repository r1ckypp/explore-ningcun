import * as T from '../../dist/three.module.js';

import {inTempleLot} from './汤和庙院.js';

// Retain every original walking-surface vertex. An outer ring carries the
// distant painting beyond the playable terrain without a rectangular cut edge.
export function landscapeGeometry(height){
 const cols=410,rows=171;
 const ground=new T.PlaneGeometry(1,1,cols+2,rows+2),p=ground.attributes.position,uv=ground.attributes.uv;
 for(let j=0;j<=rows+2;j++)for(let i=0;i<=cols+2;i++){
  const x=i===0?-3500:i===cols+2?4500:(i-1)*1230/cols;
  const z=j===0?-3500:j===rows+2?3900:j<=152?114+(j-1)*451/151:565+(j-152)*3;
  const k=j*(cols+3)+i,y=height(Math.max(0,Math.min(1230,x)),Math.max(114,Math.min(625,z)),false);
  p.setXYZ(k,x,y,z);uv.setXY(k,x/1230,(625-z)/511);
 }
 ground.computeVertexNormals();return ground;
}

export function foothillHamlets(models,scene,height,buildVillage,registerRig){
 let seed=520;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const colour=new T.Color('#a09e85');
 const stocks=new Map();
 function place(name,x,z,scale,yaw){
  if(inTempleLot(x,z,scale*.8))return;
  const rig=name==='灰瓦老宅'||name==='三层平顶民居'?buildVillage(name):null;
  const mesh=rig?.root??models.get(name).clone();
  mesh.traverse(part=>{
   if(!part.isMesh)return;
   const original=part.material;
   if(!stocks.has(original)){
    const mat=original.clone();mat.color.lerp(colour,.26);stocks.set(original,mat);
   }
   part.material=stocks.get(original);part.castShadow=false;
  });
  mesh.position.set(x,height(x,z,false),z);mesh.rotation.y=yaw;mesh.scale.setScalar(scale);scene.add(mesh);
  if(rig)registerRig({...rig,pose:p=>rig.pose(.84+.16*p)},45);
 }
 // Broken shelterbelts follow garden margins and the inside of the upper river bend.
 for(const [x,z,count,run,h] of [[139,290,5,32,11],[203,280,5,34,10],[273,269,4,28,10],
  [355,265,5,31,10],[418,258,4,25,11],[492,248,6,41,10],[648,186,8,22,12],[676,163,7,14,12],[665,137,5,19,10]]){
  for(let i=0;i<count;i++)place(i%3?'庭院桂花':'街边香樟',x+i*run/count,z+Math.sin(i*.9)*2+rand()*2,h+rand()*5,rand()*.25);
 }
 for(const [x,z,count] of [[102,246,3],[245,228,5],[384,230,4],[504,214,3]]){
  for(let i=0;i<count;i++)place(i===2?'三层平顶民居':'灰瓦老宅',x+i*13,z-i*1.8+rand()*4,3.7+rand()*.8,.08+rand()*.22);
  for(let i=0;i<count*2+3;i++)place(i%3?'街边香樟':'庭院桂花',x-24+rand()*(count*14+33),z-6-rand()*16,7+rand()*8,0);
 }
 // The rear orchard turns around the garden wall and thins into the foothill groves.
 for(const [x,z,h] of [[437,215,11],[441,200,13],[447,186,12],[452,181,14],
  [462,184,10],[471,180,13],[480,183,11],[488,187,15],[494,194,11],[492,204,13],
  [431,193,9],[457,173,10],[484,175,9]]){
  place(h>12?'街边香樟':'庭院桂花',x,z,h,.12*Math.sin(x));
 }
}
