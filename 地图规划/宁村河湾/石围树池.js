import * as T from '../../dist/three.module.js';

export const townBoundary='M139 317L563 287L571 342L569 490L557 523Q491 538 397 525Q292 519 146 533L136 504Z';
// Horizontal silhouettes of the visible root flares, measured in source-image UVs.
const rootEdges={
 '桥头老榕':[.242,.646],'街边香樟':[.408,.600],'河岸小榕':[.153,.353],'庭院桂花':[.408,.591],
 '水岸垂柳':[.422,.602],'桂花':[.267,.585],'枇杷':[.101,.433],'小樟':[.023,.382]
};
export function rootFootprint(name,width,anchor,mirror=1){
 const [left,right]=rootEdges[name];
 return {offset:((left+right)/2-anchor)*width*mirror,halfWidth:(right-left)*width/2};
}
export const oldBanyan={x:577,z:422,height:43,anchor:.45};
const flare=rootFootprint('桥头老榕',oldBanyan.height*1.5,oldBanyan.anchor);
export const banyanPit={x:oldBanyan.x+flare.offset,z:oldBanyan.z,rx:flare.halfWidth*1.22,rz:6.4};
const stamps=[];
const sheet=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);
function stoneBed(variant){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=192;
 const ink=canvas.getContext('2d');ink.translate(96,96);
 let seed=967+variant*493;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function oval(x,y,rx,ry,angle,color){
  ink.fillStyle=color;ink.beginPath();ink.ellipse(x,y,rx,ry,angle,0,2*Math.PI);ink.fill();
 }
 oval(0,1,82,82,0,'#665040');
 oval(0,0,77,77,0,'#886d4f');
 for(let i=0;i<1600;i++){
  const a=random()*Math.PI*2,r=74*Math.sqrt(random());
  oval(r*Math.cos(a),r*Math.sin(a),.45+random()*1.9,.4+random(),a,
   ['#7a6046','#967c59','#a58b68','#816746'][i%4]);
 }
 const count=16+variant;
 for(let i=0;i<count;i++){
  const angle=2*Math.PI*i/count,rad=79+random()*2;
  ink.save();ink.rotate(angle);ink.translate(rad,0);ink.rotate((random()-.5)*.10);
  const w=7+random()*2,h=rad*Math.sin(Math.PI/count)-.8;
  const stone=new Path2D();stone.moveTo(-w,-h+3);stone.lineTo(w-3,-h);
  stone.lineTo(w+1,-h+4);stone.lineTo(w,h-4);stone.quadraticCurveTo(w-1,h+1,w-5,h);
  stone.lineTo(-w+1,h-1);stone.lineTo(-w-1,h-5);stone.closePath();
  ink.fillStyle='#6c6354';ink.fill(stone);
  ink.translate(-1,-2);ink.fillStyle=['#afa594','#b9ac94','#a69e8d','#b4ab96'][Math.floor(random()*4)];ink.fill(stone);
  ink.strokeStyle='#c5bba6';ink.lineWidth=1.2;ink.beginPath();ink.moveTo(-w+2,h-5);ink.lineTo(-w+2,-h+4);ink.lineTo(w-4,-h+2);ink.stroke();
  ink.restore();
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshLambertMaterial({map,alphaTest:.34,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
}

export function treeBed(parent,x,y,z,flare,variant=0,yaw=0,depthRatio=.83){
 // Even the innermost stone corner lies outside the root flare, with a band of bare soil.
 const radius=flare.halfWidth*1.92,depth=radius*depthRatio;
 const index=Math.abs(Math.round(variant))%3;
 const bed=new T.Mesh(sheet,stamps[index]??(stamps[index]=stoneBed(index)));
 bed.position.set(x+flare.offset*Math.cos(yaw),y,z-flare.offset*Math.sin(yaw));bed.scale.set(radius,1,depth);
 bed.rotation.y=yaw;bed.receiveShadow=true;parent.add(bed);
}
