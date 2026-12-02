import {buildStreetHome} from './立体书/河岸民居.js';
import streetWall from './街宅素材/石灰墙与青石墙裙.webp';
import {villageKit} from './立体书/村落建筑.js';
import {courtyardHome} from './立体书/巷门小宅.js';
import {foldedShop} from './立体书/分片南货店.js';
import {shopLantern,streetFixtures,furnishMarketStreet} from './灯彩与杆线.js';
import {furnishSquare} from './庙前石坪.js';
import {placeTemple,inTempleLot} from './汤和庙院.js';
import {householdDetails,doorstep} from './晒台与家什.js';
import {addPaperCrown} from './分层纸冠.js';
import {treeBed,townBoundary,rootFootprint,oldBanyan} from './石围树池.js';
import {plantingGround,vergePlants,banyanEdging,courtyardPlant,laneTrellis} from './巷岸草木.js';
import {foothillHamlets} from './山脚远村.js';
import {loadPaperBuilding, buildingLayouts} from '../../美术素材/建筑/纸景建筑.js';
import {shops,buildingFor,shopDisplays,dressHouse} from './街屋门面.js';
import art2 from '../../美术素材/建筑/临街布篷铺.png';
import art5 from '../../美术素材/建筑/灰瓦老宅.png';
import art7 from '../../美术素材/树木/庭院桂花.png';
import art8 from '../../美术素材/树木/桥头老榕.png';
import art9 from '../../美术素材/树木/河岸小榕.png';
import art10 from '../../美术素材/树木/街边香樟.png';
const images={
  '临街布篷铺':art2,
  '灰瓦老宅':art5,
  '庭院桂花':art7,
  '桥头老榕':art8,
  '河岸小榕':art9,
  '街边香樟':art10,
};
// The positive local Z axis points out of the front door. Each frontage has a
// centreline and two banks; placement, paving and collisions share this frame.
const old='灰瓦老宅',home='三层平顶民居',street='两层街屋',balcony='木廊街屋',court='小院瓦房';
const main=[137,469,-.072,9],back=[148,365,-.059,4],north=[150,320,-.062,3];
const lowerLane=[152,434,-.069,2.2],upperLane=[153,406,-.066,2.2],south=[143,514,-.065,4];
// Addresses are measured along the lane, so furnishings stay with a frontage if its setback changes.
const doorSettings=new Map([
 [north,[[177,'歇脚凳'],[267,'洗衣盆'],[387,'晒匾'],[516,'柴垛']]],
 [back,[[168,'柴垛'],[271,'晒匾'],[378,'歇脚凳'],[510,'洗衣盆']]],
 [upperLane,[[188,'洗衣盆'],[525,'柴垛']]],
 [lowerLane,[[189,'歇脚凳'],[510,'晒匾']]]
]);
function frontage(road,side,left,right,types){
 const [rx,rz,slope,halfRoad]=road,yaw=-Math.atan(slope)+(side===1?0:Math.PI);
 const lot=(right-left)/types.length;
 return types.map((kind,i)=>{
  const layout=buildingLayouts[buildingFor(kind)],xOnRoad=left+lot*(i+.5);
  const scale=Math.min([1.08,1.02,.98,1.13][i%4],(lot-1.25)/(layout.span*8));
  const apron=shops[kind]?3.6:kind===court?8.4:1.6;
  const fairSetback=road===main&&xOnRoad>303&&xOnRoad<539?(side<0?9:4):0;
  const setback=halfRoad+fairSetback+apron+layout.front*scale*8;
  const setting=side===1&&doorSettings.get(road)?.find(([address])=>Math.abs(address-xOnRoad)<lot/2)?.[1];
  return {kind,setting,x:xOnRoad-Math.sin(yaw)*setback,z:rz+(xOnRoad-rx)*slope-Math.cos(yaw)*setback,scale,yaw,apron,mainStreet:road===main};
 });
}
const fixed=(kind,x,z,scale=1,yaw=0)=>({kind,x,z,scale,yaw,apron:0});
const houses=[
 ...frontage(main,1,154,245,['南货店','炒货铺',old,'鱼丸汤']),
 ...frontage(main,1,261,328,['米糕铺','瓜子花生','日用杂货']),
 ...frontage(main,1,353,438,['灯盏糕','南货店','鱼丸店','蒸糕坊']),
 ...frontage(main,1,494,494+74*2/3,['现炸糕点','鱼鲞铺']),
 ...frontage(main,-1,157,243,['日用杂货','米糕铺',old,'鱼丸店']),
 ...frontage(main,-1,251,326,['炒货铺','灯盏糕','蒸糕坊']),
 ...frontage(main,-1,355,418.75,['鱼丸汤','海味行','瓜子花生']),
 ...frontage(lowerLane,1,155,246,[old,balcony,old,home]),
 ...frontage(lowerLane,1,353,390,['巷门小宅']),
 ...frontage(lowerLane,1,499,557,[old,home,old]),
 ...frontage(upperLane,1,155,245,[old,old,old,balcony]),
 ...frontage(upperLane,1,499,557,[old,home,old]),
 ...frontage(back,-1,159,242,[home,old,balcony,old]),
 ...frontage(back,-1,261,317,[old,home,old]),
 ...frontage(back,-1,367,428,[home,old,old]),
 ...frontage(back,-1,498,555,[old,balcony,old]),
 // Two ends of a block open onto the north–south arm of the crossroads.
 fixed('日用杂货',322,374,.86,Math.PI/2),fixed(balcony,358,377,.86,-Math.PI/2),
 ...frontage(back,1,158,246,[old,old,home,court]),
 ...frontage(back,1,259,324,[balcony,old,home]),
 ...frontage(back,1,355,427,[home,old,balcony]),
 ...frontage(back,1,446,550,[old,home,court,old]),
 ...frontage(north,1,164,243,[old,balcony,home]),
 ...frontage(north,1,254,325,[old,court,old]),
 ...frontage(north,1,354,441,[home,old,balcony,old]),
 ...frontage(north,1,457,550,[old,home,court,old]),
 fixed('码头理货棚',784,415)
].filter(({kind,x,z,scale,yaw})=>{
 const layout=buildingLayouts[buildingFor(kind)],w=layout.span*4*scale,d=(layout.roofDepth+Math.abs(layout.front))*8*scale;
 const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
 return !inTempleLot(x,z,w*c+d*s+1,w*s+d*c+1);
});
const trees=[
 ['街边香樟',327,298,28],['庭院桂花',351,293,20],
 ['街边香樟',138,492,25],['庭院桂花',128,486,19],
 ['庭院桂花',151,457,18],['庭院桂花',500,454,20,11],
 ['街边香樟',197,301,24],['街边香樟',310,285,25],['庭院桂花',453,309,15],
 ['街边香樟',522,283,30],['街边香樟',510,278,22],['街边香樟',397,291,26],
 ['街边香樟',357,282,28],['庭院桂花',315,345,16],['庭院桂花',451,333,14],
 ['街边香樟',562,306,22],['河岸小榕',590,337,16],['庭院桂花',250,407,13],
 ['街边香樟',181,384,16],['庭院桂花',492,374,14],['庭院桂花',444,382,12],
 ['街边香樟',141,402,22],['街边香樟',179,478,20,16],
 ['桥头老榕',oldBanyan.x,oldBanyan.z,oldBanyan.height],['河岸小榕',580,476,17],['河岸小榕',622,360,20],
 ['街边香樟',245,453,20],['街边香樟',350,480,15],['街边香樟',432,411,20],
 ['街边香樟',493,399,17],['庭院桂花',446,390,12],['庭院桂花',490,385,11],
 ['庭院桂花',326,410,12],['庭院桂花',252,392,12],['街边香樟',328,381,20],
 ['街边香樟',426,472,17],['街边香樟',563,380,20],
 ['街边香樟',325,313,23],['河岸小榕',631,463,14],
 ['河岸小榕',578,379,16],['庭院桂花',568,389,10],['街边香樟',571,353,18],
 ['庭院桂花',126,386,12],['街边香樟',130,379,19],['街边香樟',135,432,20],
 ['庭院桂花',290,278,14],['街边香樟',284,274,23],['街边香樟',470,267,20],
 ['河岸小榕',637,407,14],['街边香樟',717,462,16],['庭院桂花',721,468,10],
 ['河岸小榕',631,348,13],['街边香樟',661,290,17],['庭院桂花',652,295,11]
];
// Groves overlap the ends of the paving in the overview, with the trunks on the verge.
for(const [cx,cz,n] of [[129,476,5],[124,502,3],[132,443,3],[130,414,3],
 [131,364,4],[138,332,4],[150,303,4],[206,292,3],[251,282,3],
 [329,278,3],[348,265,4],[391,267,3],[450,255,3],[534,250,4],[560,273,3]]){
 const offsets=[[-4,-2,21],[3,4,25],[7,-3,17],[-9,3,19],[1,-8,22]];
 for(const [i,[dx,dz,h]] of offsets.slice(0,n).entries()){
  trees.push([i%3===2?'庭院桂花':'街边香樟',cx+dx,cz+dz,h+Math.sin(cx+i)*2]);
 }
}
const roots={'桥头老榕':[oldBanyan.anchor,.968],'河岸小榕':[.25,.968],'街边香樟':[.50,.977],'庭院桂花':[.50,.975]};
export async function populate(T,scene,height,unit,blocks,svg,river,coast,markLot){
 const models=new Map(),scenery=[],seasonal=[streetFixtures(scene,height,coast,blocks)];
 await Promise.all(Object.keys(images).map(async name=>{
  if(buildingLayouts[name]){
   const front=await loadPaperBuilding(T,name,images[name]);
   models.set(name,front);
  }
  else{
   const texture=await new T.TextureLoader().loadAsync(images[name]);
   texture.colorSpace=T.SRGBColorSpace;
   const w=texture.image.width/texture.image.height,[px,py]=roots[name];
   const geometry=new T.PlaneGeometry(w,1);
   geometry.translate((.5-px)*w,py-.5,0);geometry.rotateX(-.18);
   const print=new T.Mesh(geometry,new T.MeshLambertMaterial({map:texture,side:T.DoubleSide,alphaTest:.49}));
   addPaperCrown(print,name);models.set(name,print);
  }
 }));
 const streetShops=[];
 let courtVisit,shopVisit,shopSight,setCoatWind,banyanTip;
 const folds=[];
 function register(mesh,pose,stop,near){
  const anchor=mesh.position.clone();anchor.y+=mesh.scale.y*.65;
  folds.push({anchor,pose,stop,near});
 }
 const buildVillage=await villageKit();
 function registerRig(rig,near){
  const g=rig.root;
  register(g,v=>{rig.pose(v);if(g.userData.visibilityBounds)g.userData.visibilityBounds.setFromObject(g)},undefined,near);
 }
 const circle=new T.CircleGeometry(1,24);
 const tint=new T.MeshBasicMaterial({color:0x645239,transparent:true,opacity:.16,depthWrite:false});
 function shadow(x,z,w,d){
  const mesh=new T.Mesh(circle,tint);mesh.rotation.x=-Math.PI/2;
  mesh.scale.set(w,d,1);mesh.position.set(x+1,height(x,z)+.18,z+.3);scene.add(mesh);
 }
 function place(mesh,x,z,scale){mesh.scale.setScalar(scale);mesh.position.set(x,height(x,z),z);scene.add(mesh);scenery.push(mesh)}
 // Each row starts at an existing parcel boundary; offsets are along the lane tangent.
 const streetMap=await new T.TextureLoader().loadAsync(streetWall);
 streetMap.colorSpace=T.SRGBColorSpace;streetMap.anisotropy=4;
 const streetScale=7;
 const precinct=[
  {lane:lowerLane,start:260,homes:[[0,.28],[1,4.1],[2,.25],[0,0]]},
  {lane:lowerLane,start:392,homes:[[1,3.6],[2,0]]},
  {lane:upperLane,start:262,homes:[[2,.32],[0,4.5],[1,0]]},
  {lane:upperLane,start:368,homes:[[1,.27],[0,3.8],[2,0]]}
 ];
 for(const {lane,start,homes} of precinct){
  const [ox,oz,slope,halfRoad]=lane,yaw=-Math.atan(slope),c=Math.cos(yaw),n=Math.sin(yaw);
  let along=0;
  for(const [kind,gap] of homes){
   const width=[1.48,1.84,2.28][kind],depth=[1.29,1.21,1.34][kind];
   const halfLot=(width/2+.115)*streetScale;
   const setback=halfRoad+2.3+depth*streetScale/2;
   const x=start+c*(along+halfLot)-n*setback,z=oz+(start-ox)*slope-n*(along+halfLot)-c*setback;
   const home=buildStreetHome(kind,streetMap,lane===lowerLane && (start===392 || kind===1)),g=home.root;
   g.rotation.y=yaw;place(g,x,z,streetScale);
   if(kind===1&&gap>3){
    const setting=lane===lowerLane?'晒匾':'洗衣盆',item=doorstep(setting);
    const lx=width*.27*streetScale,lz=depth*streetScale/2+1.0;
    const xx=x+c*lx+n*lz,zz=z-n*lx+c*lz;
    item.rotation.y=yaw;place(item,xx,zz,5.1);blocks.push([xx,zz,1.65,.77,yaw]);
   }
   markLot(x,z,yaw,width*streetScale,-depth*streetScale/2,depth*streetScale/2);
   blocks.push([x,z,width*streetScale/2,depth*streetScale/2,yaw]);
   if(gap>0&&gap<1){
    const seam=halfLot+gap/2;
    blocks.push([x+c*seam,z-n*seam,seam-width*streetScale/2,depth*streetScale*.44,yaw]);
   }
   g.updateMatrixWorld(true);
   const stop=g.localToWorld(new T.Vector3(0,0,depth/2+.45));
   register(g,v=>{home.pose(v);g.updateMatrixWorld(true);g.userData.visibilityBounds?.setFromObject(g)},stop,6);
   along+=2*halfLot+gap;
  }
 }
 const displays=await shopDisplays(),variants=new Map();
 for(const {kind,x,z,scale:k,yaw,mainStreet,setting} of houses){
  const name=buildingFor(kind),layout=buildingLayouts[name],scale=k*unit,width=layout.span*scale;
  if(kind==='巷门小宅'){
   markLot(x,z,yaw,3.68*scale,-1.14*scale,.99*scale);
   const house=courtyardHome(T,models.get(old).material.map.image);
   setCoatWind=house.setCoatWind;
   const g=house.root;g.rotation.y=yaw;g.position.set(x,height(x,z),z);g.scale.setScalar(scale);scene.add(g);
   scenery.push(...g.children.filter(o=>o.isGroup));g.updateWorldMatrix(true,true);
   for(const [lx,lz,w,d] of house.blocks){
    const p=g.localToWorld(new T.Vector3(lx,0,lz));blocks.push([p.x,p.z,w*scale,d*scale,yaw]);
   }
   const gate=g.localToWorld(new T.Vector3(house.opening+.18,0,house.front+.43));
   courtVisit=[gate.x,gate.z];
   register(g,value=>{
    house.pose(value);g.updateMatrixWorld(true);
    for(const part of g.children)if(part.userData.visibilityBounds)part.userData.visibilityBounds.setFromObject(part);
   },gate);
   continue;
  }
  const trial=kind==='南货店' && x>353 && x<438;
  const shop=mainStreet&&kind==='南货店'?foldedShop(T,models.get(name).material.map.image,trial):null;
  const rig=shop??buildVillage(kind,mainStreet&&Boolean(shops[kind]),Math.round(x)),mesh=rig.root;
  const decorations=new T.Group();
  if(!shop){
   const key=kind+(mainStreet?'主街':'');
   if(!variants.has(key))variants.set(key,dressHouse(new T.Group(),kind,name,layout,displays,mainStreet));
   for(const part of variants.get(key).clone().children.slice())decorations.add(part);
  }
  function localBlock(lx,lz,halfWidth,halfDepth){
   const c=Math.cos(yaw),s=Math.sin(yaw);
   blocks.push([x+c*lx+s*lz,z-s*lx+c*lz,halfWidth,halfDepth,yaw]);
  }
  if(!mainStreet && shops[kind] && [0,2,4].includes(shops[kind][1]))seasonal.push(shopLantern(decorations,layout,name===street));
  if(setting){
   const item=doorstep(setting),px=layout.span*.28,pz=layout.front+(kind===balcony?.47:.15);
   item.position.set(px,0,pz);decorations.add(item);
   localBlock(px*scale,pz*scale,.32*scale,.12*scale);
  }
  decorations.rotation.y=yaw;
  const before=decorations.children.length;
  const furnishing=householdDetails(decorations,kind,name,layout,x,z,rig.h);
  decorations.rotation.y=0;
  for(const [index,part] of decorations.children.slice().entries()){
   if(shop)mesh.add(part);else rig.attach(part,index>=before&&part.position.y>=rig.h-.15);
  }
  mesh.rotation.y=yaw;place(mesh,x,z,scale);
  if(mainStreet&&shops[kind])streetShops.push(mesh);
  if(shop){
   const stop=mesh.localToWorld(new T.Vector3(0,0,layout.front+1.20));
   if(trial)shopVisit=[stop.x,stop.z];
   if(trial)shopSight={root:mesh,points:[-.75,0,.75].map(x=>mesh.localToWorld(new T.Vector3(x,.41,layout.front+.10)))};
   register(mesh,value=>{
    shop.pose(value);mesh.updateMatrixWorld(true);
    mesh.userData.visibilityBounds?.setFromObject(mesh);
   },stop);
  }
  if(name==='庙院正殿')mesh.position.y+=1.44;
  if(furnishing){const [lx,lz,w,d=w]=furnishing;localBlock(lx*scale,lz*scale,w*scale,d*scale)}
  if(shop)markLot(x,z,yaw,2.34*scale,-.91*scale,.91*scale);
  else if(name==='庙前台门'){
   for(const side of [-1,1])markLot(x+side*width*.315,z,yaw,.29*scale,-.62*scale,.05*scale);
  }else{
   const flat=name===home||name===street;
   const depth=name==='码头理货棚'?2.03:Math.max(layout.roofDepth,1)*(flat?1:2)+(flat?.4:0);
   markLot(x,z,yaw,width*.94,(layout.front-depth)*scale,layout.front*scale);
  }
  if(name==='庙前台门'){
   for(const sign of [-1,1]){const cx=x+sign*width*.335;blocks.push([cx,z,1.8,2]);shadow(cx,z,2.2,1.8)}
  }else{
   const flat=name===home||name===street,front=layout.front,depth=Math.max(layout.roofDepth,1)*(flat?1:2)+(flat?.4:0);
   localBlock(0,(front-depth*.5)*scale,width*.45,depth*scale*.5);
   if(mainStreet&&shops[kind]){
    localBlock(0,(front+.22)*scale,width*.39,.23*scale);
   }else if(shops[kind] && [0,3,4].includes(shops[kind][1])){
    const opening=width*(name===street?.82:.86);
    localBlock(-opening*.32,(front+.265)*scale,.26*scale,.16*scale);
   }
   if(kind==='小院瓦房'){
    const w=width*.88,gate=(front+.845)*scale;
    for(const side of [-1,1]){
     localBlock(side*w*.47,(front+.445)*scale,.04*scale,.41*scale);
     localBlock(side*w*.35,gate,w*.135,.05*scale);
    }
   }
   shadow(x,z,width*.51,scale);
  }
  if(!shop)registerRig(rig,scale*(layout.front+.65));
 }
 const stageDeck=placeTemple(scene,height,scenery,folds);
 const squareLighting=furnishSquare(scene,height,blocks,registerRig);
 const streetLighting=furnishMarketStreet(scene,height,blocks,main);
 // Clay pots sit against the ends of two shopfronts, clear of the counter and the lane mouth.
 for(const [x,side,wide] of [[264,-1,true],[435,-1,false]]){
  const setback=x>303&&x<539?(side<0?4:9):0;
  const z=main[1]+(x-main[0])*main[2]+side*(main[3]+setback+2);
  const pot=courtyardPlant(wide),scale=4.1;
  place(pot,x,z,scale);blocks.push([x,z,.88,.88]);
 }
 // A bench and herb pots occupy the east shoulder between the north lane mouths.
 const seat=doorstep('歇脚凳');seat.rotation.y=-Math.PI/2;
 place(seat,350,323,7.2);blocks.push([350,323,.78,2.45]);
 place(laneTrellis(),350,323,1);
 for(const dx of [-1.12,1.12])for(const dz of [-2.55,2.55])blocks.push([350+dx,323+dz,.12,.12]);
 for(const [x,z,k] of [[349.5,319.3,4.4],[331.6,364,4.1],[258,390,3.8]]){
  place(courtyardPlant(true),x,z,k);blocks.push([x,z,k*.23,k*.23]);
 }
 const town=new Path2D(townBoundary),plan=document.createElement('canvas').getContext('2d');
 const allowed=plantingGround(svg,river,coast);
 for(const [name,x,z,h,trunk=h] of trees){
  if(inTempleLot(x,z,h*.18)||!allowed(x,z,trunk*.05))continue;
  if(blocks.some(([cx,cz,w,d,yaw=0])=>{const dx=x-cx,dz=z-cz;return Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<w+1 && Math.abs(dx*Math.sin(yaw)+dz*Math.cos(yaw))<d+1}))continue;
  const tree=models.get(name).clone();tree.castShadow=true;
  place(tree,x,z,h);
  if(name!=='桥头老榕'&&plan.isPointInPath(town,x,z)){
   const width=h*tree.geometry.parameters.width;
   treeBed(scene,x,height(x,z)+.09,z,rootFootprint(name,width,roots[name][0]),x);
  }
  if(name==='桥头老榕'){banyanTip=tree.getObjectByName('临水枝梢');banyanEdging(scene,height,blocks)}
  blocks.push([x,z,trunk*.047,trunk*.045]);shadow(x,z,h*.19,h*.09);
 }
 vergePlants(scene,height,allowed);
 foothillHamlets(models,scene,height,buildVillage,registerRig);
 return {setCoatWind,banyanTip,stageDeck,scenery,seasonal,squareLighting,streetLighting,courtVisit,shopVisit,shopSight,streetShops,folds};
}
export function paintThresholds(ink,stones,unit){
 ink.fillStyle=stones;
 for(const {kind,x,z,scale,yaw,apron} of houses){
  const layout=buildingLayouts[buildingFor(kind)];
  if(!layout||['庙前台门','庙院正殿','码头理货棚'].includes(kind))continue;
  const width=layout.span*scale*unit;
  ink.save();ink.translate(x,z);ink.rotate(-yaw);
  ink.fillRect(-width*.46,layout.front*scale*unit-.5,width*.92,(apron||3)+1.5);
  ink.restore();
 }
}
