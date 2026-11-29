import * as T from '../../dist/three.module.js';
import {treeBed,rootFootprint} from './石围树池.js';
import {addPaperCrown} from './分层纸冠.js';
import willowUrl from './岸边素材/水岸垂柳.webp';

export async function dressRiverfront(scene,center,height,blocks,scenery){
 const quay=new T.Group();scene.add(quay);
 const mats=new Map(),cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,12);
 function part(parent,shape,tone,x,y,z,w,h,d){
  if(!mats.has(tone))mats.set(tone,new T.MeshLambertMaterial({color:tone}));
  const mesh=new T.Mesh(shape,mats.get(tone));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);
  mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;
 }
 function place(x,offset,r){
  const z=center(x)+offset,g=new T.Group();g.position.set(x,height(x,z),z);quay.add(g);
  if(r)blocks.push([x,z,r,r]);return g;
 }
 const image=await new T.TextureLoader().loadAsync(willowUrl);image.colorSpace=T.SRGBColorSpace;
 const foliage=new T.MeshLambertMaterial({map:image,alphaTest:.45,side:T.DoubleSide,color:'#edf0dd'});
 for(const [i,[x,h]] of [[151.8,17],[237,14],[344.7,19],[462,15]].entries()){
  const g=place(x,-14.35,.58);
  const w=h*image.image.width/image.image.height,tree=new T.Mesh(new T.PlaneGeometry(w,h),foliage);
  tree.position.y=h*.491;tree.rotation.y=i%2?.18:-.15;tree.scale.x=i%2?-1:1;addPaperCrown(tree,'水岸垂柳');tree.castShadow=true;g.add(tree);scenery.push(tree);
  treeBed(g,0,.12,0,rootFootprint('水岸垂柳',w,.5,tree.scale.x),i,tree.rotation.y,.66);
 }
 // Frame occasional gaps in the opposite row without covering the canal view.
 for(const [x,h,offset] of [[192,13,19],[310,15,21],[394,12,19],[461,14,22]]){
  const tree=new T.Mesh(new T.PlaneGeometry(h*image.image.width/image.image.height,h),foliage);
  tree.position.set(x,4.52+h*.491,center(x)+offset);tree.rotation.y=.19*Math.sin(x);
  addPaperCrown(tree,'水岸垂柳');tree.castShadow=true;quay.add(tree);
  treeBed(quay,x,4.56,center(x)+offset,rootFootprint('水岸垂柳',tree.geometry.parameters.width,.5),x,tree.rotation.y,.66);
 }
 const leaf=new T.SphereGeometry(1,6,4);
 for(const [i,x] of [168,224,268,312,366,424,471,536].entries()){
  const g=place(x,-19.5,.64);
  part(g,round,i%2?'#a16e50':'#777557',0,.44,0,.70,.88,.70);
  part(g,round,'#544b39',0,.90,0,.63,.08,.63);
  for(let k=0;k<8;k++){
   const angle=k*2.4+i,l=part(g,leaf,k%2?'#737f4e':'#516d49',Math.sin(angle)*.4,1.40,Math.cos(angle)*.4,.22,.80+(k%3)*.18,.12);
   l.rotation.order='YXZ';l.rotation.y=angle;l.rotation.x=.50;
  }
 }
 const wireMat=new T.LineBasicMaterial({color:'#514e47'});
 function span(){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(39),3));
  const line=new T.Line(geo,wireMat);line.frustumCulled=false;quay.add(line);return geo.attributes.position;
 }
 function stringWire(attr,a,b,sag){
  for(let i=0;i<=12;i++){const t=i/12;attr.setXYZ(i,T.MathUtils.lerp(a.x,b.x,t),T.MathUtils.lerp(a.y,b.y,t)-4*sag*t*(1-t),T.MathUtils.lerp(a.z,b.z,t))}
  attr.needsUpdate=true;
 }
 const poles=[];let previous;
 for(const x of [166,242,324,390,469,551]){
  const g=place(x,-18.5,.47);
  part(g,round,'#aaa396',0,8.1,0,.35,16.2,.35);
  part(g,cube,'#685e50',0,15.85,0,.36,.34,3.1);
  const ends=[-1.12,1.12].map(d=>{
   part(g,round,'#c0c7b9',0,16.22,d,.22,.46,.22);
   return new T.Vector3(g.position.x,g.position.y+16.45,g.position.z+d);
  });
  if(previous)ends.forEach((v,i)=>stringWire(span(),previous[i],v,1.35));
  poles.push(ends[0]);previous=ends;
 }
 // Hang fabric along the frontage so the lane and the landing remain open.
 for(const x of [202,358]){
  const g=place(x,-19.4,0);
  for(const s of [-1,1]){
   part(g,round,'#a48a63',s*1.7,1.4,0,.09,2.8,.09);
   blocks.push([x+s*1.7,g.position.z,.12,.12]);
  }
  part(g,cube,'#a48a63',0,2.7,0,3.75,.13,.13);
  part(g,cube,'#a0afa9',-.75,2.03,.08,1.17,1.30,.09);
  part(g,cube,'#dbcfb2',.73,2.16,.08,1.02,1.04,.09);
 }
 for(const x of [147,340,490]){
  const bucketX=x+22.3,g=place(bucketX,-5.1,.5);
  part(g,round,'#967755',0,.38,0,.49,.76,.49);
  part(g,round,'#565c4d',0,.77,0,.42,.03,.42);
  for(const y of [.18,.58])part(g,round,'#635f52',0,y,0,.50,.07,.50);
  const handle=part(g,new T.TorusGeometry(.43,.037,6,12,Math.PI),'#6e6453',0,.75,0,1,1,1);
  handle.rotation.y=.4;
 }
 return function serviceDrop(root){
  const wall=root.getObjectByName('墙脚'),pin=part(wall,round,'#bab9a5',1.42,1.05,.06,.037,.09,.037);
  const pole=poles.reduce((best,p)=>Math.abs(p.x-root.position.x)<Math.abs(best.x-root.position.x)?p:best);
  const attr=span(),end=new T.Vector3();
  return ()=>{pin.getWorldPosition(end);stringWire(attr,pole,end,.5)};
 };
}
