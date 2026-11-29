import * as T from '../../dist/three.module.js';

// Trace the planned seaward edge once. Sediment, creek beds, reeds and waterline
// marks sample the same relief, so a channel stays open through its mouth.
export function tidalFlats(scene,svg,coast){
 const paths=[...svg.querySelectorAll('#tidal-flats path')].map(p=>new Path2D(p.getAttribute('d')));
 const ink=document.createElement('canvas').getContext('2d'),edge=[];
 for(let z=114;z<=565;z++){
  const shore=coast(z);
  let x=Math.ceil(shore+14);
  for(let i=x;i<=Math.ceil(shore+115);i++)if(paths.some(p=>ink.isPointInPath(p,i,z)))x=i;
  edge[z]=Math.max(0,x-shore-14);
 }
 const width=z=>edge[Math.max(114,Math.min(565,Math.round(z)))];
 const channels=[143,192,257,314,355,488,515,548];
 const clamp=n=>Math.max(0,Math.min(1,n));
 function bed(u,z){
  let cut=0;
  for(const start of channels){
   const axis=start+u*12+3.2*Math.sin(u*8+start)+1.6*Math.sin(u*16+start*.32);
   const radius=.65+u*3.2;
   cut=Math.max(cut,clamp(1-Math.abs(z-axis)/radius)*clamp(u*8));
  }
  const ripple=.1*Math.sin(z*.7+u*45)+.06*Math.sin(z*1.62-u*23);
  return -1.03-1.90*u+ripple-cut*2.15;
 }
 const water=-2.8;
 const positions=[],colours=[],indices=[];
 const dry=new T.Color('#ad9b78'),wet=new T.Color('#817e6a'),colour=new T.Color();
 const cols=58;
 for(let z=114;z<=565;z++){
  for(let j=0;j<=cols;j++){
   const u=j/cols,w=width(z),x=coast(z)+14+w*u;
   const y=bed(u,z)-2.3*clamp(1-w/6);
   positions.push(x,y,z);
   const damp=clamp((y-water)/1.65);
   colour.copy(wet).lerp(dry,damp).multiplyScalar(1+.046*Math.sin(z*.75+u*40)+.025*Math.cos(x*2.3));
   colours.push(colour.r,colour.g,colour.b);
   const k=positions.length/3-1;
   if(z>114&&j&&w>0&&width(z-1)>0)indices.push(k,k-cols-1,k-1,k-1,k-cols-1,k-cols-2);
  }
 }
 function mesh(pos,col,idx){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));if(idx)geo.setIndex(idx);geo.computeVertexNormals();
  const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));scene.add(m);
 }
 mesh(positions,colours,indices);
 let seed=674;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const leaves=[],tones=[],palette=['#908957','#a49b66','#af9c68','#7d855b','#b7a879'].map(t=>new T.Color(t));
 for(let i=0;i<150;i++){
  const z0=118+random()*442,u0=.12+random()*.31;
  if(width(z0)<16)continue;
  for(let j=0;j<24;j++){
   const z=z0+(random()-.5)*6,u=u0+(random()-.5)*.15,y=bed(u,z),x=coast(z)+14+width(z)*u;
   if(width(z)<14||y<-1.95||x-coast(z)<20)continue;
   for(let l=0;l<5;l++){
    const a=random()*Math.PI*2,dx=Math.cos(a),dz=Math.sin(a),h=1.5+random()*2.7,w=.12+random()*.17;
    const tip=[x+.6+dx*1.2,y+h,z+dz],fold=[x+.21+dx*.46,y+h*.76,z+dz*.45];
    const left=[x-dz*w,y-.18,z+dx*w],right=[x+dz*w,y-.18,z-dx*w],t=palette[Math.floor(random()*palette.length)];
    for(const v of [left,right,fold,right,tip,fold]){leaves.push(...v);tones.push(t.r,t.g,t.b)}
   }
  }
 }
 mesh(leaves,tones);
 const spray=[],foam=[],rocks=[];
 for(let z=117;z<561;z+=1.5+random()*3.5){
  const w=width(z);if(w<12)continue;
  const u=.9+random()*.11,x=coast(z)+14+u*w;
  if(bed(u,z)>water+.15)continue;
  if(random()<.22)rocks.push([x+1.6,z,random()]);
  const tone=new T.Color('#b8c7ac');
  const xx=x+2+random()*2.5,len=.8+random()*2.8;
  for(const v of [[xx,water+.09,z],[xx+.17,water+.09,z+len*.44],[xx-.42,water+.09,z+len]]){
   spray.push(...v);foam.push(tone.r,tone.g,tone.b);
  }
 }
 mesh(spray,foam);
 const rock=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({flatShading:true}),rocks.length);
 const pose=new T.Object3D();
 rocks.forEach(([x,z,k],i)=>{
  pose.position.set(x,water+.08,z);pose.scale.set(1.15+k, .5+k*.6,.8+k*.7);pose.rotation.set(.2,k*6,.1);pose.updateMatrix();
  rock.setMatrixAt(i,pose.matrix);rock.setColorAt(i,new T.Color(i%2?'#827c69':'#878575'));
 });
 scene.add(rock);
}
