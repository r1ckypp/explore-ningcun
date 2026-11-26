import * as T from './three.module.js';

// Folded leaves share one mesh. A warm print on each half describes the centre crease.
export function planting(){
 let state=283;const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const positions=[],colors=[];function tri(a,b,c,tint){positions.push(...a,...b,...c);const col=new T.Color(tint);for(let j=0;j<3;j++)colors.push(col.r,col.g,col.b)}
 const patches=[[-3.95,-2.4,1.25],[-3.7,-5,1.1],[3.1,-6.25,1],[5.5,-6.8,1.3],[-5.3,4.8,1.4],[-7.5,4.6,1.4],[3.4,5.8,1.25],[5,6.1,1.2],[-5.5,7.7,1.1],[1.7,7.7,.9],[-8.6,-4.9,1.3],[7.5,-4.7,1.2],[-12,5.2,1.5],[12.5,4.5,1.4],[-7.1,-9,1.3],[8,-9.2,1.3],[-7.1,.1,.55],[5.7,.4,.55],[-2.9,-6,.6]];
 for(const [cx,cz,span] of patches)for(let i=0;i<Math.ceil(span*31);i++){
  const x=cx+(random()-.5)*span*1.9,z=cz+(random()-.5)*span*.6;
  const h=.10+random()*.32,w=.05+random()*.09,a=random()*6.28;
  const ux=Math.cos(a)*w,uz=Math.sin(a)*w,base=[x,.012,z],tip=[x+ux*1.1,h,z+uz*1.1],mid=[x+ux*.4,h*.43,z+uz*.4];
  tri(base,[x+uz,h*.46,z-ux],tip,random()>.45?'#607e5d':'#73804a');
  tri(mid,tip,[x-uz,h*.55,z+ux],random()>.45?'#9e9d54':'#84925a');
  if(random()<.17){const hue=random()>.35?'#bb5738':'#f4c257';for(let j=0;j<5;j++){
    const theta=j*Math.PI*.4;tri(tip,[tip[0]+Math.cos(theta)*.05,h+.045,tip[2]+Math.sin(theta)*.05],[tip[0]+Math.cos(theta+.75)*.06,h+.035,tip[2]+Math.sin(theta+.75)*.06],hue);
  }}
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));mesh.castShadow=mesh.receiveShadow=true;return mesh;
}
