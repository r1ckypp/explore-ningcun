import * as T from '../../dist/three.module.js';
import {buildHome} from './立体书/河岸民居.js';
import pavingUrl from './地表材质/错缝石板.webp';

// The far bank is scenery. Bake each completed paper house once and instance its repeated parts.
function staticHome(kind){
 const model=buildHome(kind).root,buckets=new Map(),v=new T.Vector3(),normal=new T.Matrix3();
 const matrix=new T.Matrix4(),local=new T.Matrix4(),tint=new T.Color();
 model.updateMatrixWorld(true);
 model.traverse(m=>{
  if(!m.isMesh)return;
  const material=m.material;
  if(!buckets.has(material))buckets.set(material,{pos:[],norm:[],uv:[],rgb:[],index:[]});
  const out=buckets.get(material),geo=m.geometry,{position,normal:n,uv}=geo.attributes;
  for(let j=0;j<(m.isInstancedMesh?m.count:1);j++){
   matrix.copy(m.matrixWorld);tint.set(0xffffff);
   if(m.isInstancedMesh){m.getMatrixAt(j,local);matrix.multiply(local);if(m.instanceColor)m.getColorAt(j,tint)}
   normal.getNormalMatrix(matrix);
   const offset=out.pos.length/3;
   for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).applyMatrix4(matrix);out.pos.push(v.x,v.y,v.z);
    v.fromBufferAttribute(n,i).applyNormalMatrix(normal);out.norm.push(v.x,v.y,v.z);
    out.uv.push(uv?uv.getX(i):0,uv?uv.getY(i):0);out.rgb.push(tint.r,tint.g,tint.b);
   }
   for(let i=0;i<(geo.index?.count??position.count);i++)out.index.push(offset+(geo.index?geo.index.getX(i):i));
  }
 });
 return Array.from(buckets,([material,b])=>{
  const g=new T.BufferGeometry();
  for(const [name,data,size] of [['position',b.pos,3],['normal',b.norm,3],['uv',b.uv,2],['color',b.rgb,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
  g.setIndex(b.index);const ink=material.clone();ink.vertexColors=true;return [g,ink];
 });
}

export async function oppositeBank(scene,center){
 const root=new T.Group();root.name='南河对岸民居';scene.add(root);
 const plots=[
  [[145,0],[161,2],[180,1]],[[205,0],[221,0],[240,1],[261,2]],
  [[284,2],[302,0]],[[325,1],[347,2],[365,0],[380,0]],
  [[407,2],[429,1],[450,0]],[[475,0],[493,2],[515,1],[538,0]]
 ];
 const top=4.52,stamp=new T.Object3D(),byKind=[[],[],[]],stoneBlocks=[];
 for(const [row,plotsInRow] of plots.entries())for(const [i,[x,kind]] of plotsInRow.entries()){
  const yaw=Math.PI-Math.atan2(center(x+2)-center(x-2),4),scale=6.0+.18*((row+i)%4);
  const inset=[1.08,1.23,1.46][kind]*scale+19.0+(row%3)*.55;
  stamp.position.set(x,top,center(x)+inset);stamp.rotation.set(0,yaw,0);stamp.scale.setScalar(scale);stamp.updateMatrix();byKind[kind].push(stamp.matrix.clone());
 }
 for(const [kind,plots] of byKind.entries())for(const [geometry,material] of staticHome(kind)){
  const mesh=new T.InstancedMesh(geometry,material,plots.length);plots.forEach((m,i)=>mesh.setMatrixAt(i,m));
  mesh.receiveShadow=mesh.castShadow=true;root.add(mesh);
 }
 const tex=await new T.TextureLoader().loadAsync(pavingUrl);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 const pos=[],uv=[],idx=[];
 for(let x=130;x<=553;x++){
  const z=center(x);
  pos.push(x,top,z+10.95,x,top,z+19.5);uv.push((x-130)/17,0,(x-130)/17,.50);
  const i=(x-130)*2;if(i)idx.push(i-2,i-1,i,i,i-1,i+1);
 }
 const walk=new T.BufferGeometry();walk.setAttribute('position',new T.Float32BufferAttribute(pos,3));walk.setAttribute('uv',new T.Float32BufferAttribute(uv,2));walk.setIndex(idx);walk.computeVertexNormals();
 const lane=new T.Mesh(walk,new T.MeshLambertMaterial({map:tex,color:'#dacfb8'}));lane.receiveShadow=true;root.add(lane);
 for(let row=0;row<5;row++)for(let x=130,i=0;x<553;i++){
  const end=Math.min(553,x+(row%2&&i===0?1.7:3.4)),dx=end-x,dz=center(end)-center(x);
  stamp.position.set((x+end)/2,top-.46-row*.95,(center(x)+center(end))/2+11.08);
  stamp.rotation.set(0,-Math.atan2(dz,dx),0);stamp.scale.set(Math.hypot(dx,dz)-.025,.93,.68);stamp.updateMatrix();stoneBlocks.push(stamp.matrix.clone());x=end;
 }
 const wall=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),stoneBlocks.length);
 const color=new T.Color(),palette=['#a39a83','#968f7c','#b4aa91','#a49f8c'];
 stoneBlocks.forEach((m,i)=>{wall.setMatrixAt(i,m);wall.setColorAt(i,color.set(palette[(i*7+Math.floor(i/11))%4]))});
 wall.receiveShadow=true;root.add(wall);
}
