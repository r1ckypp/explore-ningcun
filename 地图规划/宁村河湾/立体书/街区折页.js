import * as T from '../../../dist/three.module.js';

// Split each vertex height at the eave. The two hinges share the eave line;
// using the building frame keeps signs, upper floors and lanterns on their supports.
const shapes=new WeakMap();
function paperGeometry(source,local,eave){
 let variants=shapes.get(source);
 if(!variants){variants=new Map();shapes.set(source,variants)}
 const key=[eave,...local.elements].map(n=>n.toFixed(5)).join('/');
 if(variants.has(key))return variants.get(key);
 const geo=source.clone(),pos=geo.attributes.position,inverse=local.clone().invert();
 const point=new T.Vector3(),delta=new T.Vector3(),linear=new T.Matrix3().setFromMatrix4(inverse);
 const channels=Array.from({length:4},()=>new Float32Array(pos.count*3));
 for(let i=0;i<pos.count;i++){
  point.fromBufferAttribute(pos,i).applyMatrix4(local);
  const lower=Math.min(point.y,eave),upper=point.y-lower;
  // Keep a little separation between folded sheets to avoid coincident printed surfaces.
  for(const [k,h] of [lower,upper].entries()){
   delta.set(0,-.97*h,0).applyMatrix3(linear).toArray(channels[2*k],i*3);
   delta.set(0,0,-h).applyMatrix3(linear).toArray(channels[2*k+1],i*3);
  }
 }
 geo.morphTargetsRelative=true;geo.morphAttributes.position=channels.map(a=>new T.BufferAttribute(a,3));
 geo.computeBoundingBox();geo.computeBoundingSphere();variants.set(key,geo);return geo;
}
export function paperBuilding(root,eave){
 root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert(),local=new T.Matrix4(),sets=[[],[],[]];
 root.traverse(m=>{
  if(!m.isMesh)return;
  local.multiplyMatrices(inv,m.matrixWorld);
  const openGeometry=m.geometry,folding=paperGeometry(openGeometry,local,eave);
  m.geometry=folding;m.updateMorphTargets();
  sets[m.userData.foldStage||0].push({mesh:m,openGeometry,folding,weights:m.morphTargetInfluences});
 });
 return value=>{
  for(let i=0;i<sets.length;i++){
   const start=[0,.24,.48][i],end=[.78,.89,1][i];
   const a=T.MathUtils.smoothstep(value,start,end)*Math.PI/2;
   const b=T.MathUtils.smoothstep(value,Math.max(start,.28),1)*Math.PI/2;
   const weights=[1-Math.sin(a),Math.cos(a),1-Math.sin(b),Math.cos(b)];
   // A finished facade has zero hinge displacement. Render its original shared
   // geometry so opening the map does not upload unused morph targets.
   for(const part of sets[i]){
    part.mesh.geometry=value===1?part.openGeometry:part.folding;
    for(let j=0;j<4;j++)part.weights[j]=weights[j];
   }
  }
 };
}

// Start in view, then finish the whole motion even if the player stops walking.
export function foldDirector(entries){
 const projected=new T.Vector3(),candidates=[];
 const states=entries.map(({anchor,pose,stop=anchor,range=72,duration=1.8,anticipate})=>({anchor,pose,stop,range,duration,anticipate,progress:0,shown:-1,active:false,priority:0}));
 function display(s,value){
  if(value===s.shown)return false;
  s.pose(value);s.shown=value;return true;
 }
 return {
  reset(){for(const s of states){s.progress=0;s.active=false}},
  update(camera,x,z,overview,reduced,dt,rangeScale=1,limit=6){
   let changed=false;
   if(overview||reduced){
    for(const s of states)if(display(s,1))changed=true;
    return changed;
   }
   candidates.length=0;
   let running=0;
   for(const s of states){
    if(s.active){running++;continue}
    if(s.progress===1)continue;
    const distance=Math.hypot(x-s.stop.x,z-s.stop.z);
    if(distance>s.range*rangeScale)continue;
    projected.copy(s.anchor).project(camera);
    const edge=Math.max(Math.abs(projected.x),Math.abs(projected.y));
    const onApproach=s.anticipate?.(x,z);
    if(!onApproach&&(projected.z< -1||projected.z>1||edge>1.02+.60*(rangeScale-1)))continue;
    s.priority=distance+edge*16;candidates.push(s);
   }
   if(running<limit){
    candidates.sort((a,b)=>a.priority-b.priority);
    for(const s of candidates.slice(0,limit-running))s.active=true;
   }
   for(const s of states){
    if(s.active){
     s.progress=Math.min(1,s.progress+dt/s.duration);
     if(s.progress===1)s.active=false;
    }
    if(display(s,s.progress))changed=true;
   }
   return changed;
  }
 };
}
