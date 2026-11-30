import {inkShoreDistance,waterUniforms,waterShader} from './纸景水面.js';
import * as T from '../../dist/three.module.js';
import laneUrl from './地表材质/巷道碎石板.webp';
import soilUrl from './地表材质/夯土细砾.webp';
import stoneUrl from './地表材质/错缝石板.webp';
import grassLightUrl from './地表材质/草地浅青.webp';
import grassDarkUrl from './地表材质/草地灰绿.webp';
import riceUrl from './地表材质/青稻叶丛.webp';
import waterUrl from './地表材质/河湾水纹.webp';
import {performanceCourt} from './庙前石坪.js';
import {townBoundary,banyanPit} from './石围树池.js';
import {paintThresholds} from './河湾景物.js';

// The plans contain only broad colours, surface coverage and paving directions.
// Close-up marks are sampled independently in terrain coordinates.
// Borrow the field and hedgerow brushwork from the panorama, leaving out its sky and sea.
function printOrchard(plans,image,x,z,w,h,skew){
 const sheet=document.createElement('canvas');sheet.width=Math.ceil(w*2);sheet.height=Math.ceil(h*2);
 const ink=sheet.getContext('2d'),W=sheet.width,H=sheet.height;
 const cropWidth=Math.min(image.width*.46,image.height*.216*w/h*1.25);
 ink.drawImage(image,image.width*.015,image.height*.775,cropWidth,image.height*.216,0,0,W,H);
 ink.globalCompositeOperation='destination-in';
 for(const [x1,y1,x2,y2,fade] of [[0,0,W,0,.10],[0,0,0,H,.16]]){
  const alpha=ink.createLinearGradient(x1,y1,x2,y2);
  for(const [at,a] of [[0,0],[fade,1],[1-fade,1],[1,0]])alpha.addColorStop(at,'rgba(0,0,0,'+a+')');
  ink.fillStyle=alpha;ink.fillRect(0,0,W,H);
 }
 plans.forEach((plan,i)=>{
  if(i===1){ink.globalCompositeOperation='source-in';ink.fillStyle='#000';ink.fillRect(0,0,W,H)}
  plan.save();plan.translate(x,z);plan.transform(1,skew,0,1,0,0);
  plan.drawImage(sheet,0,0,w,h);plan.restore();
 });
}
function printPlans(svg,dock,unit,horizon,density){
 const plans=Array.from({length:3},()=>{
  const canvas=document.createElement('canvas');
  canvas.width=1230*density;canvas.height=511*density;
  const ink=canvas.getContext('2d',{alpha:false});
  ink.scale(density,density);ink.translate(0,-114);ink.lineCap='round';ink.lineJoin='round';
  return ink;
 });
 const black='#000',grass='#f00',stone='#0f0',rice='#00f',water='#f00';
 function paint(selector,colour,cover=black,direction=black,stroke=false,extraWidth=0){
  for(const shape of svg.querySelectorAll(selector)){
   const path=new Path2D(shape.getAttribute('d'));
   const inks=[colour,cover,typeof direction==='function'?direction(shape):direction];
   plans.forEach((ink,i)=>{
    if(stroke){
     ink.strokeStyle=inks[i];ink.lineWidth=Number(shape.getAttribute('stroke-width'))+extraWidth;ink.stroke(path);
    }else{ink.fillStyle=inks[i];ink.fill(path)}
   });
  }
 }
 paint('#terrain path:first-child','#78a9a0',black,water);
 paint('#terrain path:nth-child(2)','#b8b18b',grass);
 // Extend the land/sea colours, then let the complete river path draw across the new southern land.
 for(const ink of plans){
  ink.save();ink.setTransform(1,0,0,1,0,0);ink.drawImage(ink.canvas,0,451*density-1,ink.canvas.width,1,0,451*density,ink.canvas.width,60*density);ink.restore();
 }
 ['#a0a281','#8a957b','#79896f'].forEach((c,i)=>paint('#terrain path:nth-child('+(i+3)+')',c));
 // Garden plots follow the last row of homes and leave gaps of meadow between clusters.
 function patch(path,base,mask){
  plans.forEach((ink,i)=>{ink.fillStyle=[base,mask,black][i];ink.fill(path)});
 }
 paint('#parcels path:not(:first-child):not(:nth-child(3)):not(:last-child)','#a9997f');
 printOrchard(plans,horizon,12,169,643,149,-.065);
 printOrchard(plans,horizon,-23,292,180,237,-.06);
 patch(new Path2D('M136 319Q141 304 159 301T192 299Q210 292 232 296T269 290Q296 288 320 285L329 317 308 332 139 351Z'),'#b2a088','#200000');
 patch(new Path2D('M350 307L358 284Q383 287 401 278T435 279Q446 284 462 277T498 271Q523 273 548 266L562 303 555 324 351 338Z'),'#b2a088','#200000');
 for(const [x,z,angle,n] of [[164,295,-.12,4],[218,285,-.18,5],[279,276,.06,3],[366,274,-.12,4],[426,266,.08,3],[490,256,-.16,5],[532,255,-.24,3]]){
  plans.forEach(ink=>{ink.save();ink.translate(x,z);ink.rotate(angle)});
  patch(new Path2D('M-2 -1Q5 -3 19 -2L17 '+(n*1.55+.6)+'Q5 '+(n*1.55+1.8)+' -2 '+(n*1.55)+'Z'),'#a29168','#350000');
  for(let i=0;i<n;i++){
   const l=15+4*Math.sin(i+x),y=i*1.55;
   patch(new Path2D('M0 '+y+'q6 -.65 '+l+' -.4l-1 1q-7 -.15 -'+(l-1)+' .4Z'),'#879264','#900000');
  }
  plans.forEach(ink=>ink.restore());
 }
 paint('#fields path','#89955c',rice);
 paint('#fields path[data-crop="菜"]','#a49770');
 paint('#field-access path','#ad9d75',black,black,true);
 // The inhabited village is compacted earth between lanes. Keep the riverbanks and fields green.
 const village=new Path2D(townBoundary);
 plans.forEach((ink,i)=>{ink.fillStyle=i===0?'#b4a288':black;ink.fill(village)});

 const stream=svg.querySelector('#inland-water path'),riverLength=stream.getTotalLength();
 function riverStroke(width,inks){
  const start=stream.getPointAtLength(0);let last=start;
  for(let d=2;d<riverLength+2;d+=2){
   const point=stream.getPointAtLength(Math.min(d,riverLength));
   const t=T.MathUtils.smoothstep((point.y+last.y)/2,130,235);
   for(const [i,ink] of plans.entries()){
    ink.strokeStyle=inks[i];ink.lineWidth=width*(.23+.77*t);ink.beginPath();ink.moveTo(last.x,last.y);ink.lineTo(point.x,point.y);ink.stroke();
   }
   last=point;
  }
 }
 riverStroke(46,['#a79e7f',black,black]);
 paint('#seawall path:first-child','#a59776',black,black,true);
 paint('#seawall path:last-child','#c2b59b',stone,'#00f',true);
 ['#aea18d',black,black].forEach((c,i)=>paintThresholds(plans[i],c,unit));
 const roadDirection=shape=>{const box=shape.getBBox();return box.height>box.width?'#0f0':black};
 paint('#street-network path:nth-child(-n+4)','#807b70',black,black,true,1.05);
 paint('#street-network path:nth-child(-n+4)','#c6b99d',stone,roadDirection,true);
 // Carry the through courses across the mouths of the smaller lanes.
 paint('#street-network path:nth-child(4)','#c6b99d',stone,'#0f0',true);
 paint('#street-network path:nth-child(2)','#c6b99d',stone,black,true);
 // At the western limit the stone roads narrow into paths through the painted fields.
 for(const [x,y,wide] of [[137,469,8.8],[148,365,3.7],[143,514,3.6],[150,320,2.8]]){
  const path=new Path2D();path.moveTo(x+2,y-wide);
  path.bezierCurveTo(x-12,y-wide,x-20,y-2,x-34,y-7);
  path.quadraticCurveTo(x-47,y-16,x-65,y-12);
  path.quadraticCurveTo(x-48,y-17,x-34,y-5);
  path.bezierCurveTo(x-21,y+1,x-10,y+wide,x+2,y+wide);path.closePath();
  plans.forEach((ink,i)=>{
   ink.save();ink.clip(path);
   const fade=ink.createLinearGradient(x-66,y,x+2,y);
   const tone=i===0?'171,153,117':'0,0,0';
   fade.addColorStop(0,'rgba('+tone+',0)');fade.addColorStop(.46,'rgba('+tone+',.83)');fade.addColorStop(1,'rgb('+tone+')');
   ink.fillStyle=fade;ink.fillRect(x-67,y-20,71,40);ink.restore();
  });
 }
 // An irregular stone apron opens from the last shop onto the bridge approach.
 patch(new Path2D('M545 430Q544 423 547 414Q552 409 562 410Q571 405 585 407Q595 408 598 414Q596 424 589 429L581 435Q563 441 545 438Z'),'#c2b299',stone);
 const rootBed=new Path2D();rootBed.ellipse(banyanPit.x,banyanPit.z,banyanPit.rx,banyanPit.rz,0,0,2*Math.PI);
 patch(rootBed,'#ab9875','#240000');
 paint('#temple-square path','#c7baa1',stone,black);
 paint('#fair-ground path','#cdbfa4',stone,black);
 const {left,right,north,south}=performanceCourt;
 const band=new Path2D();
 for(const x of [left,right]){
  band.rect(x-.44,north,.88,south-north);
  const end=x===left?left:right-15;
  for(const z of [north,south])band.rect(end,z-.44,15,.88);
 }
 patch(band,'#776f60','#006000');
 paint('#river-walk path','#bcaf95',stone,black,true);
 const farLane=new Path2D();
 const shore=svg.querySelector('#south-river path'),samples=[];
 for(let d=0;d<shore.getTotalLength();d+=2){const p=shore.getPointAtLength(d);if(p.x>=130&&p.x<=554)samples.push(p)}
 samples.forEach((p,i)=>i?farLane.lineTo(p.x,p.y+12):farLane.moveTo(p.x,p.y+12));
 for(const p of samples.reverse())farLane.lineTo(p.x,p.y+38);
 farLane.closePath();plans.forEach((ink,i)=>{ink.fillStyle=i===0?'#aa987c':black;ink.fill(farLane)});
 paint('#south-river path','#78a9a0',black,water,true);
 paint('#ditches path','#7eaaa0',black,water,true);
 riverStroke(36,['#78a9a0',black,water]);
 ['#bbaa90',stone,black].forEach((c,i)=>{plans[i].fillStyle=c;plans[i].fill(dock)});
 paint('#berth path','#80705b',black,black,true);
 return plans.map(ink=>new T.CanvasTexture(ink.canvas));
}

function setBankCoordinates(geometry,shore){
 // Project each cross-section onto the local tangent and normal of the dike.
 const positions=geometry.attributes.position,uvs=[];
 const length=shore.getTotalLength(),rows=[];
 for(let s=0;s<=Math.ceil(length);s++){
  const p=shore.getPointAtLength(Math.min(s,length));
  const near=shore.getPointAtLength(Math.max(0,s-1)),far=shore.getPointAtLength(Math.min(length,s+1));
  const dx=far.x-near.x,dz=far.y-near.y,n=Math.hypot(dx,dz)||1;
  rows[Math.round(p.y)]={x:p.x,s,tx:dx/n,tz:dz/n};
 }
 for(let i=0;i<positions.count;i++){
  const row=rows[Math.max(114,Math.min(565,Math.round(positions.getZ(i))))];
  const dx=positions.getX(i)-row.x;
  uvs.push(row.s+dx*row.tx,dx*row.tz);
 }
 geometry.setAttribute('bankCoord',new T.Float32BufferAttribute(uvs,2));
}

// Red follows side lanes, green follows worn earth, blue reserves the main paving.
function lanePlan(svg){
 const canvas=document.createElement('canvas');canvas.width=920;canvas.height=540;
 const ink=canvas.getContext('2d',{alpha:false});
 ink.scale(2,2);ink.translate(-125,-265);ink.lineCap='round';ink.lineJoin='round';
 ink.globalCompositeOperation='lighter';
 const roads=[...svg.querySelectorAll('#street-network path')];
 function stroke(path,width,color){ink.lineWidth=width;ink.strokeStyle=color;ink.stroke(path)}
 for(const road of roads.slice(4)){
  const path=new Path2D(road.getAttribute('d')),width=Number(road.getAttribute('stroke-width'));
  // Some lane centerlines end at their parcel boundary, short of the crossroads paving.
  for(const dist of [0,road.getTotalLength()]){
   const point=road.getPointAtLength(dist);
   if(Math.abs(point.x-340)<16&&Math.abs(point.x-340)>6){
    path.moveTo(point.x,point.y);path.lineTo(340,point.y);
   }
  }
  // A broad falloff carries earth into the yard, with the densest stones in the tread.
  for(let i=0;i<16;i++){
   const t=i/15,span=(width+10)*(1-t)+width*.24*t;
   stroke(path,span,'rgb(16,0,0)');
  }
 }
 // The narrow turn off West Street runs between the houses before widening again.
 const turn=new Path2D('M254 427.1L291 424.6');
 for(const [width,color] of [[5.5,'#003000'],[4.5,'#007a00'],[3.8,'#009000']]){
  const fade=ink.createLinearGradient(254,427.1,291,424.6);
  fade.addColorStop(0,'#000');fade.addColorStop(.22,color);fade.addColorStop(.84,color);fade.addColorStop(1,'#000');
  stroke(turn,width,fade);
 }
 for(const road of [roads[1],roads[3]]){
  const path=new Path2D(road.getAttribute('d')),width=Number(road.getAttribute('stroke-width'));
  for(const [extra,tone] of [[6,'#000035'],[4,'#000040'],[2,'#00004a'],[0,'#0000ff']])stroke(path,width+extra,tone);
 }
 ink.fillStyle='#0000ff';
 for(const el of svg.querySelectorAll('#temple-square path,#fair-ground path')){
  const path=new Path2D(el.getAttribute('d'));
  stroke(path,5,'#000040');stroke(path,2.5,'#000070');ink.fill(path);
 }
 return new T.CanvasTexture(canvas);
}

export async function groundMaterial(renderer,geometry,svg,dock,unit,horizon,density=2){
 const [base,coverage,direction]=printPlans(svg,dock,unit,horizon,density);
 inkShoreDistance(direction);
 base.colorSpace=T.SRGBColorSpace;
 const loader=new T.TextureLoader(),aniso=renderer.capabilities.getMaxAnisotropy();
 const lanes=lanePlan(svg);
 const names=['laneStone','earth','paving','meadowLight','meadowDark','riceLeaves','ripples'];
 const tiles=await Promise.all([laneUrl,soilUrl,stoneUrl,grassLightUrl,grassDarkUrl,riceUrl,waterUrl].map(url=>loader.loadAsync(url)));
 tiles.forEach(tile=>{
  tile.colorSpace=T.SRGBColorSpace;tile.wrapS=tile.wrapT=T.RepeatWrapping;
  tile.anisotropy=aniso;
 });
 setBankCoordinates(geometry,svg.querySelector('#seawall path'));
 const material=new T.MeshLambertMaterial({map:base});
 // Stamp actual building parcels last so a plaza or an overlapping lane cannot run indoors.
 const masks=[base,coverage,direction];
 material.userData.markLot=(x,z,yaw,width,back,front)=>{
  // Let soil from facing wall feet meet naturally in gaps narrower than a footpath.
  if(x>135&&x<570&&z>280&&z<516){
   const ink=lanes.image.getContext('2d');ink.save();ink.translate(x,z);ink.rotate(-yaw);
   for(const sign of [-1,1]){
    ink.save();ink.scale(sign,1);
    const reach=Math.min(5,width*.30),edge=width/2;
    const fade=ink.createLinearGradient(edge,0,edge+reach,0);
    fade.addColorStop(0,'#00dc00');fade.addColorStop(.6,'#009600');fade.addColorStop(1,'#000');
    ink.fillStyle=fade;ink.fillRect(edge,back,reach,front-back);
    for(const end of [back,front]){
     const corner=ink.createRadialGradient(edge,end,0,edge,end,reach+1);
     corner.addColorStop(0,'#008800');corner.addColorStop(1,'#000');
     ink.fillStyle=corner;ink.fillRect(edge-reach-1,end-reach-1,2*reach+2,2*reach+2);
    }
    ink.restore();
   }
   // Front and rear margins also meet the shoulders of lanes running along the facade.
   for(const [end,sign] of [[front,1],[back,-1]]){
    const reach=Math.min(4.8,width*.26);
    const wash=ink.createLinearGradient(0,end,0,end+sign*reach);
    wash.addColorStop(0,'#00bb00');wash.addColorStop(.48,'#006500');wash.addColorStop(1,'#000');
    ink.fillStyle=wash;ink.fillRect(-width/2,end,width,sign*reach);
   }
   ink.restore();lanes.needsUpdate=true;
  }
  for(const [i,texture] of masks.entries()){
   const ink=texture.image.getContext('2d');ink.save();ink.translate(x,z);ink.rotate(-yaw);
   ink.fillStyle=i===0?'#827967':'#000';
   ink.fillRect(-width/2-.26,back-.26,width+.52,front-back+.52);
   ink.fillStyle=i===0?'#9d8b71':'#000';ink.fillRect(-width/2,back,width,front-back);
   ink.restore();texture.needsUpdate=true;
  }
 };
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,waterUniforms);
  shader.uniforms.lanePlan={value:lanes};shader.uniforms.coverage={value:coverage};shader.uniforms.direction={value:direction};
  names.forEach((name,i)=>shader.uniforms[name]={value:tiles[i]});
  shader.vertexShader='attribute vec2 bankCoord; varying vec2 terrainPoint, bankPoint; varying float surfaceLevel;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nterrainPoint=position.xz;bankPoint=bankCoord;surfaceLevel=position.y;');
  shader.fragmentShader=waterShader+'\n'+'varying vec2 terrainPoint, bankPoint; varying float surfaceLevel; uniform sampler2D lanePlan,laneStone,earth,coverage,direction,paving,meadowLight,meadowDark,riceLeaves,ripples;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 weights=texture2D(coverage,vMapUv).rgb;
   vec3 layoutData=texture2D(direction,vMapUv).rgb;
   vec2 p=terrainPoint;
   float wash=.5+.24*sin(p.x*.043+p.y*.025)+.22*cos(p.y*.058-p.x*.018);
   vec3 grass=mix(texture2D(meadowLight,p/18.).rgb,texture2D(meadowDark,vec2(-p.y,p.x)/24.).rgb,wash);
   vec2 street=vec2(p.x-.072*p.y,.072*p.x+p.y);
   vec3 stones=mix(texture2D(paving,street/22.).rgb,texture2D(paving,vec2(p.y,-p.x)/22.).rgb,layoutData.g);
   stones=mix(stones,texture2D(paving,bankPoint/22.).rgb,layoutData.b);
   vec2 fieldUV=vec2(p.x-.13*p.y,-p.y-.13*p.x)/25.;
   float court=smoothstep(439.,442.,p.x)*(1.-smoothstep(490.,493.,p.x))*smoothstep(380.,382.,p.y)*(1.-smoothstep(466.,469.,p.y));
   vec3 flags=texture2D(paving,p/31.).rgb;
   stones=mix(stones,mix(flags,vec3(dot(flags,vec3(.3,.59,.11))),.38),court);
   vec3 crop=texture2D(riceLeaves,fieldUV).rgb;
   float rows=fract(fieldUV.y*12.+.032*sin(p.x*.63));
   float gap=smoothstep(.49,.59,rows)*(1.-smoothstep(.71,.83,rows));
   float wetPatch=smoothstep(.22,.66,.49+.28*sin(p.x*.098+p.y*.071)+.24*cos(p.y*.123));
   crop=mix(crop,vec3(.34,.42,.31)+texture2D(ripples,p/17.).rgb*.27,gap*wetPatch*(.48+.13*sin(p.x*.79+p.y*.2)));
   vec3 water=vec3(0.);
   if(layoutData.r>.001)water=paperWater(texture2D(ripples,p/34.).rgb,p,layoutData.g);
   float total=dot(weights,vec3(1.))+layoutData.r;
   diffuseColor.rgb=diffuseColor.rgb*(.96+.08*wash)*max(0.,1.-total)+
    grass*weights.r*(.94+.12*wash)+stones*weights.g+crop*weights.b*(.95+.09*wash)+water*layoutData.r;
   if(p.x>125.&&p.x<585.&&p.y>265.&&p.y<535.){
    vec2 warp=.24*vec2(sin(p.y*.4+p.x*.14),cos(p.x*.3-p.y*.25));
    vec2 planUV=(p-vec2(125.,265.))/vec2(460.,270.);
    vec2 shoulder=vec2(sin(.8*p.y+.38*p.x),cos(.65*p.x-.32*p.y))*.43+warp*1.7;
    vec2 maskUV=planUV+shoulder/vec2(460.,270.);
    vec3 lanes=texture2D(lanePlan,vec2(maskUV.x,1.-maskUV.y)).rgb;
    vec3 chips=texture2D(laneStone,(p+warp)/vec2(15.,10.8)).rgb*.87;
    vec3 soil=mix(texture2D(earth,(p+.6*warp)/vec2(4.7,3.1)).rgb,
                  texture2D(earth,(p.yx-warp)/vec2(7.8,5.3)).rgb,.52)*.86;
    float road=texture2D(lanePlan,vec2(planUV.x,1.-planUV.y)).b;
    float protectedPaving=smoothstep(.68,.96,road);
    float shoulderCover=smoothstep(.015,.38,max(lanes.r,lanes.g));
    float stoneDensity=smoothstep(.20,.92,lanes.r)*(1.-smoothstep(.08,.82,lanes.g));
    // Bury the darker joints first; whole light stone faces persist farther into the soil.
    float faceHeight=smoothstep(.16,.38,dot(chips,vec3(.3,.59,.11)));
    float deposit=.11*sin(p.x*1.3+p.y*.44)+.10*cos(p.y*1.7-.56*p.x);
    float burial=stoneDensity+faceHeight*.65+deposit-.84;
    float feather=.085+min(.10,fwidth(burial));
    float exposed=smoothstep(-feather,feather,burial)*smoothstep(0.,.16,stoneDensity);
    vec3 land=mix(soil,chips,exposed);
    vec3 threshold=texture2D(paving,vec2(p.y,p.x)/15.).rgb;
    float mouth=smoothstep(.18,.80,road)*smoothstep(.34,.84,lanes.r);
    land=mix(land,threshold,mouth);
    diffuseColor.rgb=mix(diffuseColor.rgb,land,shoulderCover*(1.-protectedPaving));
   }
   // Only the seaward descent receives pitched stone. The quay has separate geometry.
   float slope=smoothstep(4.4,5.15,bankPoint.y)*(1.-smoothstep(20.,22.,bankPoint.y))*
    smoothstep(-2.8,-2.48,surfaceLevel)*(1.-weights.g);
   vec2 stoneUV=vec2(bankPoint.x/4.1,(bankPoint.y*.71-surfaceLevel*.62)/2.25);
   stoneUV.y+=.095*sin(stoneUV.x*1.3);
   float course=floor(stoneUV.y);
   stoneUV.x+=course*.47+.085*sin(stoneUV.y*2.3+course);
   vec2 cell=floor(stoneUV),inside=fract(stoneUV);
   vec2 edge=min(inside,1.-inside);
   float joint=min(edge.x*1.85,edge.y);
   float grain=texture2D(paving,p/13.).g;
   float tint=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
   vec3 granite=mix(vec3(.265,.239,.184),vec3(.45,.385,.294),tint)*(.82+.37*grain);
   float aa=clamp(fwidth(joint),.012,.10);
   vec3 face=mix(vec3(.194,.177,.143),granite,smoothstep(.036-aa,.065+aa,joint));
   diffuseColor.rgb=mix(diffuseColor.rgb,face,slope);
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','if(layoutData.r>.001)outgoingLight=waterFinish(outgoingLight,p,layoutData.r*(1.-slope),layoutData.g,surfaceLevel);\n#include <opaque_fragment>');

 };
 return material;
}

export function finishBridge(bridge){
 // Slab joints are modeled already. Overlay a light speckled paper grain.
 const paper=document.createElement('canvas');paper.width=paper.height=256;
 const ink=paper.getContext('2d'),pixels=ink.createImageData(256,256);
 let seed=1443;
 for(let i=0;i<pixels.data.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const shade=227+(seed>>>27)*.9;
  pixels.data.set([shade,shade,shade,255],i);
 }
 ink.putImageData(pixels,0,0);
 const texture=new T.CanvasTexture(paper);texture.wrapS=texture.wrapT=T.RepeatWrapping;
 const uv=[],vertices=bridge.geometry.attributes.position;
 for(let i=0;i<vertices.count;i++)uv.push(vertices.getX(i)/18,vertices.getZ(i)/18);
 bridge.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 bridge.material.map=texture;
 bridge.castShadow=false;
}

