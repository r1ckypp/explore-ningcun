import * as T from './three.module.js';

const core=new T.MeshLambertMaterial({color:'#e4c99f',side:T.DoubleSide});
const stocks=new WeakMap();

// Sample each print separately so raised hands, handles and walking sticks keep their own cut.
export function paperFigure(material,w,h,profile){
 const map=material.map;
 let geometry=stocks.get(map);
 if(!geometry){
  geometry=cutStock(map,w,h,profile,material.alphaTest);
  stocks.set(map,geometry);
 }
 const mesh=new T.Mesh(geometry,[material,core]);
 mesh.castShadow=mesh.receiveShadow=true;
 return mesh;
}

function cutStock(map,w,h,profile,cut){
 const {width,height,neck,hem,center,mirror=false,dancer=false}=profile;
 const canvas=document.createElement('canvas');
 canvas.width=width*2;canvas.height=height*2;
 const context=canvas.getContext('2d');
 context.drawImage(map.image,0,0,canvas.width,canvas.height);
 const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;
 const step=2,thickness=.04*h;
 const front=[],frontUV=[],edges=[],back=[],geometry=new T.BufferGeometry();
 function sample(x,y){
  const ix=Math.min(canvas.width-1,Math.floor(x*canvas.width/width));
  const iy=Math.min(canvas.height-1,Math.floor(y*canvas.height/height));
  return {x,y,alpha:pixels[(iy*canvas.width+ix)*4+3]/255};
 }
 function vertex({x,y}){
  const u=mirror?width-x:x;
  const waist=(y-neck)/(hem-neck);
  const coat=T.MathUtils.smoothstep(waist,0,.23)*(1-T.MathUtils.smoothstep(waist,.82,1));
  const ridge=center-(waist-.2)*width*.066;
  const chest=Math.max(0,1-Math.abs(u-ridge)/(width*.17));
  const sleeveAxis=dancer?54+(53-y)*.26:center+width*(.14+.06*waist);
  const sleeve=Math.max(0,1-Math.abs(u-sleeveAxis)/(width*.075));
  const sleeveFold=dancer?T.MathUtils.smoothstep(y,33,42)*(1-T.MathUtils.smoothstep(y,53,63)):coat;
  const lift=h*(.097*coat*chest+.054*sleeveFold*sleeve);
  return [(x/width-.5)*w,(1-y/height)*h,h*.021*(1-Math.abs(2*x/width-1))+lift];
 }
 function triangle(points){
  const polygon=[],seam=[];
  for(let i=0;i<3;i++){
   const a=points[i],b=points[(i+1)%3];
   if(a.alpha>=cut)polygon.push(a);
   if((a.alpha>=cut)!==(b.alpha>=cut)){
    const t=(cut-a.alpha)/(b.alpha-a.alpha);
    const hit={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
    seam.push(hit);polygon.push(hit);
   }
  }
  for(let i=1;i<polygon.length-1;i++){
   const face=[polygon[0],polygon[i],polygon[i+1]];
   for(const p of face){front.push(...vertex(p));frontUV.push(p.x/width,1-p.y/height)}
   for(const p of face.reverse()){const [x,y,z]=vertex(p);back.push(x,y,z-thickness)}
  }
  if(seam.length===2){
   // Wind the side outwards along the face boundary.
   const i=polygon.indexOf(seam[0]);
   const ordered=polygon[(i+1)%polygon.length]===seam[1]?seam:[seam[1],seam[0]];
   const [a,b]=ordered.map(vertex),c=[...a],d=[...b];c[2]-=thickness;d[2]-=thickness;
   edges.push(...a,...c,...b,...b,...c,...d);
  }
 }
 for(let y=0;y<height;y+=step)for(let x=0;x<width;x+=step){
  const a=sample(x,y),b=sample(x+step,y),c=sample(x,y+step),d=sample(x+step,y+step);
  triangle([a,c,b]);triangle([b,c,d]);
 }
 const vertices=front.concat(edges,back);
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(frontUV.concat(new Array((edges.length+back.length)*2/3).fill(0)),2));
 geometry.computeVertexNormals();
 geometry.addGroup(0,front.length/3,0);
 geometry.addGroup(front.length/3,(edges.length+back.length)/3,1);
 return geometry;
}
