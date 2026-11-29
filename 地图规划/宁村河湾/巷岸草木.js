import * as T from '../../dist/three.module.js';

import {banyanPit} from './石围树池.js';

function leafFan(positions,colors,x,y,z,h,seed){
 const greens=['#65805e','#839058','#77865c','#9a9d66','#899766'];
 for(let i=0;i<11;i++){
  const a=i*2.4+seed,bend=h*(.28+.42*Math.sin(i+seed)**2),rise=h*(.60+.4*Math.cos(i*3+seed)**2);
  const dx=Math.cos(a),dz=Math.sin(a),w=.067*h;
  const base=[x,y,z],tip=[x+dx*bend,y+rise*.74,z+dz*bend];
  const l=[x+dx*bend*.38-dz*w,y+rise*.79,z+dz*bend*.38+dx*w];
  const r=[x+dx*bend*.38+dz*w,y+rise*.79,z+dz*bend*.38-dx*w];
  const ridge=[x+dx*bend*.4,y+rise*.87,z+dz*bend*.4];
  const c=new T.Color(greens[(i+Math.floor(seed))%greens.length]);
  for(const [j,v] of [base,l,ridge,l,tip,ridge,base,ridge,r,ridge,tip,r].entries()){
   positions.push(...v);const shade=j<6?1:.85;colors.push(c.r*shade,c.g*shade,c.b*shade);
  }
 }
}
function foliage(positions,colors){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));mesh.receiveShadow=true;return mesh;
}
export function courtyardPlant(wide){
 const g=new T.Group(),terracotta=new T.MeshLambertMaterial({color:wide?'#9b7155':'#988c75'});
 const r=wide?.23:.17,h=wide?.25:.31;
 const vessel=new T.Mesh(new T.CylinderGeometry(r,r*.69,h,12),terracotta);vessel.position.y=h/2;g.add(vessel);
 const lip=new T.Mesh(new T.TorusGeometry(r,.024,5,12),terracotta);lip.rotation.x=Math.PI/2;lip.position.y=h;g.add(lip);
 const positions=[],colors=[];leafFan(positions,colors,0,h,0,wide?.58:.43,wide?3:9);
 g.add(foliage(positions,colors));return g;
}

export function plantingGround(svg,river,coast){
 const ctx=document.createElement('canvas').getContext('2d');
 const fills=[...svg.querySelectorAll('#fields path')].map(p=>new Path2D(p.getAttribute('d')));
 const lines=[...svg.querySelectorAll('#street-network path,#ditches path,#field-access path')].map(p=>[new Path2D(p.getAttribute('d')),Number(p.getAttribute('stroke-width'))||3]);
 return (x,z,pad)=>{
  if(x>=coast(z)-13||Math.abs(x-river(z))<22+pad)return false;
  for(const [dx,dz] of [[0,0],[pad,0],[-pad,0],[0,pad],[0,-pad]])
   if(fills.some(path=>ctx.isPointInPath(path,x+dx,z+dz)))return false;
  return !lines.some(([p,w])=>{ctx.lineWidth=w+pad*2;return ctx.isPointInStroke(p,x,z)});
 };
}

export function vergePlants(scene,height,allowed){
 const positions=[],colors=[];
 let seed=588;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 // Uneven patches along the river, on dry grass outside the cultivated beds.
 for(const [cx,cz,length] of [[576,415,8],[580,402,13],[574,372,15],[577,458,10],[625,471,15],[637,411,9],[638,360,14],[656,296,13],[717,456,14],[725,392,10],[688,499,12]]){
  for(let i=0;i<30;i++){
   const x=cx+(random()-.5)*4.6,z=cz+(random()-.5)*length;
   if(allowed(x,z,1.3))leafFan(positions,colors,x,height(x,z,false)-.04,z,.72+random()*1.25,random()*20);
  }
 }
 scene.add(foliage(positions,colors));
}
export function banyanEdging(scene,height,blocks){
 const cube=new T.BoxGeometry(1,1,1),stone=new T.MeshLambertMaterial({color:'#b5a587'});
 // Open the edging towards the street; roots and the bridge approach remain visible.
 const {x,z,rx,rz}=banyanPit,count=23;
 for(let i=0;i<count;i++){
  const step=.92*Math.PI/count,a=.04*Math.PI+(i+.5)*step;
  const xx=x+rx*Math.cos(a),zz=z-rz*Math.sin(a);
  const length=step*Math.hypot(rx*Math.sin(a),rz*Math.cos(a))*.95;
  const m=new T.Mesh(cube,stone);m.scale.set(length,.82,.75);m.rotation.y=Math.atan2(-rz*Math.cos(a),rx*Math.sin(a));
  m.position.set(xx,height(xx,zz)+.35,zz);m.castShadow=m.receiveShadow=true;scene.add(m);
  blocks.push([xx,zz,length/2,.375,m.rotation.y]);
 }
}

// A short bamboo trellis beside the resting bench; the vine grows from its outer foot.
export function laneTrellis(){
 const g=new T.Group(),bamboo=new T.MeshLambertMaterial({color:'#97845d'});
 function cane(a,b,r){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start);
  const stem=new T.Mesh(new T.CylinderGeometry(r*.83,r,v.length(),7),bamboo);
  stem.position.copy(start).lerp(end,.5);stem.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  stem.castShadow=true;g.add(stem);
 }
 for(const z of [-2.55,2.55]){
  for(const x of [-1.12,1.12])cane([x,0,z],[x,6.4,z],.10);
  cane([-1.46,6.2,z],[1.46,6.24,z],.09);
 }
 for(const x of [-1.12,0,1.12])cane([x,6.23,-2.85],[x,6.26,2.85],.074);
 const verts=[],colors=[];
 function leaves(x,y,z,i){
  const a=i*2.4,dx=Math.cos(a)*.65,dz=Math.sin(a)*.65;
  const base=[x,y,z],tip=[x+dx,y-.24,z+dz],l=[x+.35*dx-.41*dz,y+.08,z+.35*dz+.41*dx];
  const r=[x+.35*dx+.41*dz,y+.08,z+.35*dz-.41*dx];
  const col=new T.Color(['#708456','#85925f','#687e52','#909963'][i%4]);
  for(const v of [base,l,tip,base,tip,r]){verts.push(...v);colors.push(col.r,col.g,col.b)}
 }
 for(let i=0;i<16;i++)leaves(1.12+.14*Math.sin(i),.5+i*.36,2.55+.15*Math.cos(i),i);
 for(let i=0;i<58;i++){
  const z=2.65-i*.084,x=.97*Math.sin(i*.23)+.32*Math.cos(i*.52);
  leaves(x,6.37+.07*Math.sin(i*.7),z,i);
 }
 const vine=foliage(verts,colors);vine.castShadow=true;g.add(vine);return g;
}
