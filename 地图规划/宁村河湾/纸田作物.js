import * as T from '../../dist/three.module.js';

// Each leaf is cut as a kite with two faces meeting along a raised crease.
function cropCutout(kind){
 const positions=[],colors=[];
 function face(a,b,c,tone){
  const color=new T.Color(tone);
  for(const p of [a,b,c]){positions.push(...p);colors.push(color.r,color.g,color.b)}
 }
 function blade(origin,angle,reach,h,width,tones,tipHeight=h){
  const along=Math.cos(angle),across=Math.sin(angle);
  function point(r,w,y){return [origin[0]+along*r-across*w,origin[1]+y,origin[2]+across*r+along*w]}
  const l=point(reach*.48,width,h*.62),r=point(reach*.48,-width,h*.62);
  const ridge=point(reach*.40,0,h*.80),tip=point(reach,0,tipHeight);
  face(origin,ridge,l,tones[0]);face(l,ridge,tip,tones[0]);
  face(origin,r,ridge,tones[1]);face(r,tip,ridge,tones[1]);
 }
 if(kind==='菜'){
  for(let i=0;i<11;i++){
   const outer=i<7;
   blade([0,0,0],i*2.4,outer?1.64:.83,outer?1.12:1.58,outer?.54:.38,
    outer?['#668458','#8ba16b']:['#9bb978','#bfca88']);
  }
 }else{
  const ripe=kind==='稻穗';
  const leaf=ripe?['#84894a','#c6b65f']:['#55744a','#acb867'];
  for(let i=0;i<6;i++){
   const h=2.8+.32*(i%3);
   blade([0,0,0],i*2.4,1.50+.22*(i%3),h,.37,leaf,h-.36*(i%2));
  }
  if(ripe)for(let i=0;i<2;i++){
   const a=.48+i*2.8,dx=Math.cos(a),dz=Math.sin(a),top=3.7+i*.23;
   const at=(r,w,y)=>[dx*r-dz*w,y,dz*r+dx*w];
   blade([0,0,0],a,.46,top,.12,['#a79149','#d6bd72']);
   // Each ear is one pleated strip. Its spine bends under the weight of the grains.
   let left=at(.46,0,top),right=left,spine=left;
   for(let j=1;j<=6;j++){
    const t=j/6,r=.46+1.42*t,y=top-1.23*t*t;
    const w=j===6?0:(j%2?.31:.19);
    const nextLeft=at(r,w,y),nextRight=at(r,-w,y),nextSpine=at(r,0,y+w*.8);
    if(j>1){face(left,spine,nextLeft,'#e0b357');face(spine,right,nextRight,'#ad7e38')}
    if(w){face(nextLeft,spine,nextSpine,'#efd084');face(spine,nextRight,nextSpine,'#bd9047')}
    left=nextLeft;right=nextRight;spine=nextSpine;
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}

// The lower edge stays on the soil. A single advancing fold front lifts the
// printed rows from the player's side of the plot without rewriting instance buffers.
function riceFold(corners,bounds){
 const paper=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const progress={value:0},front={value:new T.Vector3()};
 paper.onBeforeCompile=shader=>{
  shader.uniforms.riceOpen=progress;shader.uniforms.riceFront=front;
  shader.vertexShader='uniform float riceOpen; uniform vec3 riceFront;\n'+shader.vertexShader
   .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
    vec2 crease=vec2(1.,0.);
    if(riceOpen<1.){
     float delay=distance(instanceMatrix[3].xz,riceFront.xy)*riceFront.z;
     float lift=smoothstep(delay,delay+.46,riceOpen);
     float angle=mix(.13,1.5707963,lift);
     crease=vec2(sin(angle),cos(angle));
     objectNormal.y=(objectNormal.y-crease.y*objectNormal.z)/crease.x;
    }`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    transformed.yz=vec2(position.y*crease.x,position.z+position.y*crease.y);`);
 };
 let elapsed=0,started=false;
 function startNear(x,z,range){
  // Use the actual sloping field edges, including an approach from the seawall.
  if(x<bounds.x-range||x>bounds.x+bounds.width+range||
     z<bounds.y-range||z>bounds.y+bounds.height+range)return;
  let inside=true,best=Infinity;
  for(let i=0;i<4;i++){
   const [ax,az]=corners[i],[bx,bz]=corners[(i+1)%4];
   const dx=bx-ax,dz=bz-az;
   if(dx*(z-az)-dz*(x-ax)<0)inside=false;
   const t=T.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
   best=Math.min(best,Math.hypot(x-ax-dx*t,z-az-dz*t));
  }
  if(!inside&&best>range)return;
  const farthest=Math.max(...corners.map(([cx,cz])=>Math.hypot(x-cx,z-cz)));
  front.value.set(x,z,.54/farthest);started=true;
 }
 return {
  paper,
  update(x,z,dt,full,range){
   if(!full&&!started)startNear(x,z,range);
   if(started&&!full)elapsed=Math.min(1,elapsed+dt/2.5);
   progress.value=full?1:elapsed;
  },
  reset(){started=false;elapsed=0}
 };
}

export function plantFields(scene,svg,height){
 const paper=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const forms=new Map(),plots=[],stamp=new T.Object3D();
 function pose(mesh,i,p){
  stamp.position.set(p.x,p.y,p.z);stamp.rotation.set(p.angle,p.yaw,0,'YXZ');
  stamp.scale.setScalar(p.size);stamp.updateMatrix();mesh.setMatrixAt(i,stamp.matrix);
 }
 for(const field of svg.querySelectorAll('#fields path')){
  const kind=field.dataset.crop,points=field.getAttribute('d').match(/[-\d.]+/g).map(Number);
  const [ax,az,bx,bz,cx,cz,dx,dz]=points,plants=[];
  const rows=Math.max(1,Math.floor(Math.min(Math.hypot(dx-ax,dz-az),Math.hypot(cx-bx,cz-bz))/4.3));
  for(let row=0;row<rows;row++){
   const v=(row+.5)/rows,lx=ax+(dx-ax)*v,lz=az+(dz-az)*v;
   const rx=bx+(cx-bx)*v,rz=bz+(cz-bz)*v,length=Math.hypot(rx-lx,rz-lz);
   const count=Math.floor((length-5)/3.9);
   for(let i=0;i<count;i++){
    const u=(2.5+(i+.5)*(length-5)/count)/length,x=lx+(rx-lx)*u,z=lz+(rz-lz)*u;
    const seed=row*11.3+i*7.1;
    plants.push({x,z,y:height(x,z,false),yaw:.35*Math.sin(seed),size:1+.13*Math.cos(seed),angle:0});
   }
  }
  if(!forms.has(kind))forms.set(kind,cropCutout(kind));
  const bounds=field.getBBox();
  const fold=kind==='菜'?null:riceFold([[ax,az],[bx,bz],[cx,cz],[dx,dz]],bounds);
  const mesh=new T.InstancedMesh(forms.get(kind),fold?.paper??paper,plants.length);
  mesh.name=kind+'田';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  plants.forEach((p,i)=>pose(mesh,i,p));mesh.computeBoundingSphere();
  mesh.boundingSphere.radius+=4;scene.add(mesh);
  plots.push({mesh,plants,fold,bounds,moving:false});
 }
 function update(x,z,dt,full,rangeScale){
  for(const plot of plots){
   const {bounds,plants,mesh}=plot,radius=13;
   plot.fold?.update(x,z,dt,full,30*rangeScale);
   const near=!full&&x>bounds.x-radius&&x<bounds.x+bounds.width+radius&&z>bounds.y-radius&&z<bounds.y+bounds.height+radius;
   if(!near&&!plot.moving)continue;
   let changed=false;plot.moving=false;
   for(let i=0;i<plants.length;i++){
    const p=plants[i],distance=near?Math.hypot(x-p.x,z-p.z):radius;
    const target=1.05*(1-T.MathUtils.smoothstep(distance,2,radius));
    if(!p.angle&&!target)continue;
    const next=T.MathUtils.lerp(p.angle,target,1-Math.exp(-dt*(target>p.angle?9:4.5)));
    const angle=Math.abs(next-target)<.002?target:next;
    if(angle!==p.angle){p.angle=angle;pose(mesh,i,p);changed=true}
    if(angle)plot.moving=true;
   }
   if(changed)mesh.instanceMatrix.needsUpdate=true;
  }
 }
 return {update,reset(){for(const plot of plots)plot.fold?.reset()}};
}
