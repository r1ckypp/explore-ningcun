import * as T from '../../dist/three.module.js';

// The longitudinal stations follow arc length, so markers stay evenly spaced through bends.
export function furnishDike(scene,shore,coast,height,onDock,blocks){
 const length=shore.getTotalLength(),dummy=new T.Object3D();
 const markers=[],stones=[];
 let seed=617;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const dockMargin=(x,z,pad)=>[-pad,0,pad].some(dx=>[-pad,0,pad].some(dz=>onDock(x+dx,z+dz)));
 for(let s=6;s<length-5;s+=12.5){
  const p=shore.getPointAtLength(s),a=shore.getPointAtLength(s-1),b=shore.getPointAtLength(s+1);
  const n=Math.hypot(b.x-a.x,b.y-a.y),x=p.x+3.7*(b.y-a.y)/n,z=p.y-3.7*(b.x-a.x)/n;
  if((z>417&&z<447)||dockMargin(x,z,1.2))continue;
  markers.push([x,height(x,z,false)-.18,z]);blocks.push([x,z,.52,.52]);
 }
 // Toe armour lies at the change of slope, above the tidal flat and clear of moorings.
 for(let s=4;s<length-4;s+=2.6+random()*2.9){
  const p=shore.getPointAtLength(s);
  for(let row=0;row<(Math.sin(s*.09)>.25?2:1);row++){
   const z=p.y+random()*1.6,x=coast(z)+17.2+row*3.0+random()*2.6;
   if(dockMargin(x,z,4))continue;
   stones.push([x,height(x,z,false)+.19,z,1.55+random()*1.25,.85+random()*.92,1.25+random()*1.2,random()*Math.PI,random()]);
  }
 }
 function instances(geo,count,fn,shadow){
  const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({flatShading:true}),count);
  for(let i=0;i<count;i++){
   dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);
   const tone=fn(i);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,new T.Color(tone));
  }
  m.castShadow=shadow;m.receiveShadow=true;scene.add(m);
 }
 const rings=[[.75,.84,.38,'#8a8576'],[.49,.61,2.08,'#e1d8bb'],[.48,.49,.65,'#ab4d3a'],[.41,.48,.32,'#e5dbbe']];
 let y=0;
 for(const [top,bottom,h,tone] of rings){
  instances(new T.CylinderGeometry(top,bottom,h,8),markers.length,i=>{
   const [x,ground,z]=markers[i];dummy.position.set(x,ground+y+h*.5,z);return tone;
  },true);
  y+=h;
 }
 const palette=['#827c6b','#a29880','#8c8879','#9b8b74','#787d73'];
 instances(new T.IcosahedronGeometry(1,0),stones.length,i=>{
  const [x,y,z,w,h,d,turn,jitter]=stones[i];dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
  dummy.rotation.set(jitter*.55,turn,.15-jitter*.35);return palette[i%palette.length];
 },true);
}
