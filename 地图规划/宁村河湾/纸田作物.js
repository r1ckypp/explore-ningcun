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
  const ripe=kind==='稻穗',leaf=ripe?['#898e43','#a8a750']:['#638442','#91a654'];
  for(let i=0;i<8;i++)blade([0,0,0],i*2.4,1.15+.23*(i%3),2.55+i%3*.28,.22,leaf,2.14+i%3*.34);
  if(ripe)for(let i=0;i<3;i++){
   const a=i*2.1,dx=Math.cos(a),dz=Math.sin(a),top=[dx*.54,3.35+i*.17,dz*.54];
   blade([0,0,0],a,.54,top[1],.09,['#ac9c52','#bfb268']);
   // Overlapping ochre diamonds give the bent ear its stepped paper silhouette.
   for(let j=0;j<5;j++){
    const r=j*.19,y=top[1]-.064*j*j;
    blade([top[0]+dx*r,y,top[2]+dz*r],a,.49,.16,.18,['#dcba69','#c79b4b'],-.42);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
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
  const mesh=new T.InstancedMesh(forms.get(kind),paper,plants.length);
  mesh.name=kind+'田';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  plants.forEach((p,i)=>pose(mesh,i,p));mesh.computeBoundingSphere();
  mesh.boundingSphere.radius+=4;scene.add(mesh);
  plots.push({mesh,plants,bounds:field.getBBox(),moving:false});
 }
 return (x,z,dt,enabled)=>{
  for(const plot of plots){
   const {bounds,plants,mesh}=plot,radius=13;
   const near=enabled&&x>bounds.x-radius&&x<bounds.x+bounds.width+radius&&z>bounds.y-radius&&z<bounds.y+bounds.height+radius;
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
 };
}
