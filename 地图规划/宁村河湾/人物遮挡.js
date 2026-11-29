import * as T from '../../dist/three.module.js';

export function characterVisibility(scenery,unit){
 const targets=scenery.map(root=>{
  root.updateWorldMatrix(true,true);
  const bounds=new T.Box3().setFromObject(root);
  root.userData.visibilityBounds=bounds;
  return {root,bounds,fade:0,hold:0,parts:null};
 });
 const ray=new T.Raycaster(),point=new T.Vector3(),direction=new T.Vector3(),uv=new T.Vector2();
 const hits=[],alphaMasks=new WeakMap(),originals=new WeakMap();
 const probes=[[0,.78],[0,.45],[-.15,.48],[.15,.48],[0,.14]];

 function solidAt(hit){
  for(let node=hit.object;node;node=node.parent)if(!node.visible)return false;
  const current=Array.isArray(hit.object.material)?hit.object.material[hit.face.materialIndex]:hit.object.material;
  const material=originals.get(current)??current;
  if(!material.alphaTest || !material.map || !hit.uv)return true;
  const texture=material.map,img=texture.image;
  let mask=alphaMasks.get(img);
  if(!mask){
   // Transparent margins and holes in a printed tree or gateway must not hide the street.
   const scale=Math.min(1,512/Math.max(img.width,img.height));
   const canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
   const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);
   mask={data:ctx.getImageData(0,0,canvas.width,canvas.height).data,w:canvas.width,h:canvas.height};
   alphaMasks.set(img,mask);
  }
  texture.transformUv(uv.copy(hit.uv));
  const x=Math.min(mask.w-1,Math.max(0,Math.floor(uv.x*mask.w)));
  const y=Math.min(mask.h-1,Math.max(0,Math.floor(uv.y*mask.h)));
  return mask.data[(y*mask.w+x)*4+3]/255>=material.alphaTest;
 }
 function fadedParts(root){
  const copies=new Map(),meshes=[],lamps=[];
  function clone(original){
   if(!copies.has(original)){
    const copy=original.clone();
    copy.onBeforeCompile=original.onBeforeCompile;copy.customProgramCacheKey=original.customProgramCacheKey;
    copy.transparent=true;copy.depthWrite=false;copy.forceSinglePass=true;
    originals.set(copy,original);copies.set(original,copy);
   }
   return copies.get(original);
  }
  root.traverse(mesh=>{
   if(mesh.userData.shopLampBracket)lamps.push(mesh);
   if(!mesh.isMesh)return;
   const normal=mesh.material;
   meshes.push({mesh,normal,ghost:Array.isArray(normal)?normal.map(clone):clone(normal)});
  });
  return {meshes,copies,lamps};
 }
 return function update(camera,avatar,overview,dt,sight=null){
  const blocked=new Set();
  if(!overview){
   for(const t of targets){
    if(!t.root.userData.cutawayRoof)continue;
    const {min,max}=t.bounds,p=avatar.position;
    if(p.x>=min.x&&p.x<=max.x&&p.z>=min.z&&p.z<=max.z&&p.y<max.y)blocked.add(t);
   }
   function check(target,ignore){
    direction.subVectors(target,camera.position);
    ray.far=direction.length()-.12;ray.set(camera.position,direction.normalize());
    for(const t of targets){
     if(t.root===ignore||blocked.has(t)||!ray.ray.intersectsBox(t.bounds))continue;
     hits.length=0;ray.intersectObject(t.root,true,hits);
     if(hits.some(solidAt))blocked.add(t);
    }
   }
   for(const [x,y] of probes){
    point.set(x*unit,y*unit,0).applyQuaternion(avatar.quaternion).add(avatar.position);check(point,null);
   }
   if(sight)for(const target of sight.points)check(target,sight.root);
  }
  for(const t of targets){
   t.hold=overview?0:blocked.has(t)?.10:Math.max(0,t.hold-dt);
   const goal=t.hold>0?1:0;
   if(goal===t.fade)continue;
   const previous=t.fade;
   t.fade=T.MathUtils.damp(previous,goal,goal?16:9,dt);
   if(Math.abs(t.fade-goal)<.006)t.fade=goal;
   if(!t.parts)t.parts=fadedParts(t.root);
   if(previous===0||t.fade===0){
    for(const {mesh,normal,ghost} of t.parts.meshes)mesh.material=t.fade===0?normal:ghost;
   }
   const opacity=1-(t.root.userData.cutawayRoof?1:.90)*t.fade;
   for(const lamp of t.parts.lamps)lamp.visible=opacity>.32;
   for(const [normal,ghost] of t.parts.copies){
    ghost.opacity=normal.opacity*opacity;
    if(normal.userData.lampColor)ghost.emissiveIntensity=normal.emissiveIntensity*opacity;
    ghost.visible=normal.visible&&opacity>0;
    ghost.alphaTest=normal.alphaTest*opacity;
   }
  }
 };
}
