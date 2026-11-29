import {fitFishKitchen,fitShopWall} from './鱼丸店灶间.js';
import {shopLanterns} from './灯彩与杆线.js';
import {courtyardPlant} from './巷岸草木.js';
import * as T from '../../dist/three.module.js';
import displayUrl from '../../美术素材/建筑/十字街店面.webp';

const shop='临街布篷铺',upper='两层街屋',tile='灰瓦老宅';
export const shops={
 '鱼丸店':[upper,0,'#58777a','檐牌'], '南货店':[shop,1,'#915048','布篷'],
 '灯盏糕':[tile,2,'#995635','布篷'], '炒货铺':[shop,3,'#65704c','布篷'],
 '米糕铺':[tile,4,'#88534a','檐牌'], '海味行':[upper,5,'#526762','挑旗'],
 '鱼丸汤':[shop,0,'#65795d','布篷'], '日用杂货':[upper,1,'#617675','檐牌'],
 '现炸糕点':[upper,2,'#aa6c42','檐牌'], '瓜子花生':[tile,3,'#785342','挑旗'],
 '蒸糕坊':[shop,4,'#866345','布篷'], '鱼鲞铺':[tile,5,'#52696b','挑旗']
};
export const residences={'巷门小宅':tile,'木廊街屋':upper,'小院瓦房':tile};
export const buildingFor=kind=>shops[kind]?.[0]??residences[kind]??kind;
const cube=new T.BoxGeometry(1,1,1),materials=new Map();
function colour(hex){
 if(!materials.has(hex))materials.set(hex,new T.MeshLambertMaterial({color:hex}));
 return materials.get(hex);
}
function box(group,x,y,z,w,h,d,hex){
 const mesh=new T.Mesh(cube,colour(hex));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);
 return mesh;
}
function canvasMaterial(canvas){
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return new T.MeshLambertMaterial({map:tex});
}
export function rearWallMaterial(image,name,layout){
 // Borrow printed plaster, shutters and masonry from the matching illustrated house.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=384;
 const p=canvas.getContext('2d');
 p.fillStyle='#c7b69a';p.fillRect(0,0,512,384);
 let seed=773;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<25000;i++){
  p.fillStyle=rand()<.5?'rgba(91,69,49,.08)':'rgba(247,227,190,.12)';
  p.fillRect(rand()*512,rand()*384,1+rand()*3,1+rand()*3);
 }
 p.fillStyle='#a8967c';p.fillRect(0,332,512,52);
 for(let row=0;row<2;row++)for(let x=-65+row*35;x<512;x+=65){
  p.fillStyle=['#a19882','#b1a68c','#ada088','#a89d88'][Math.floor(rand()*4)];
  p.fillRect(x,334+row*24,63,22);
 }
 const tall=name===upper||name==='三层平顶民居';
 const panel=(x,y,w,h)=>{
  p.fillStyle='#b5a184';p.fillRect(x-4,y-4,w+8,h+10);
  p.fillStyle=tall?'#797767':'#77614e';p.fillRect(x,y,w,h);
  p.fillStyle=tall?'#646f66':'#5b5144';p.fillRect(x+5,y+5,w-10,h-10);
  p.fillStyle=tall?'#a8a28d':'#876f54';p.fillRect(x+w/2-2,y,4,h);p.fillRect(x,y+h*.42,w,4);
  p.fillStyle='#bcae96';p.fillRect(x-6,y+h+1,w+12,6);
 };
 if(tall){
  for(const y of [58,198])for(const x of [104,309])panel(x,y,66,63);
 }else{
  panel(86,114,54,61);panel(350,114,54,61);
 }
 // A thin strip of the original eave ties the plain back to the printed roof.
 p.drawImage(image,layout.left+(layout.right-layout.left)*.14,layout.eave,
  (layout.right-layout.left)*.72,5,0,0,512,8);
 return canvasMaterial(canvas);
}
function sign(kind,bg,vertical){
 const c=document.createElement('canvas');c.width=vertical?160:640;c.height=vertical?460:154;
 const p=c.getContext('2d'),w=c.width,h=c.height;
 p.fillStyle=bg;p.fillRect(0,0,w,h);
 p.strokeStyle='#d2ae75';p.lineWidth=4;p.strokeRect(7,7,w-14,h-14);
 p.fillStyle='#fff0c7';p.textAlign='center';p.textBaseline='middle';
 p.font='bold '+(vertical?104:110)+'px "Songti SC","Noto Serif CJK SC",serif';
 if(vertical)Array.from(kind).forEach((v,i)=>p.fillText(v,w/2,14+(h-28)*(i+.5)/kind.length,w*.85));
 else p.fillText(kind,w/2,h*.53,w*.88);
 return canvasMaterial(c);
}
function panel(group,x,y,z,w,h,material){
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),material);mesh.position.set(x,y,z);group.add(mesh);
 return mesh;
}
export async function shopDisplays(){
 const texture=await new T.TextureLoader().loadAsync(displayUrl);
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 return Array.from({length:6},(_,i)=>{
  const cell=texture.clone(),row=Math.floor(i/2);
  cell.offset.set(i%2*.5+.002,1-(row+1)/3+.003);cell.repeat.set(.496,1/3-.006);
  return new T.MeshLambertMaterial({map:cell});
 });
}
function storefront(group,kind,base,layout,displays){
 const [,cell,tone,style]=shops[kind];
 const z=layout.front+.045,w=layout.span*(base===upper?.82:.86);
 const h=base===upper?1.16:base===shop?1.12:.88;
 panel(group,0,h*.5+.015,z,w,h,displays[cell]).userData.foldStage=1;
 const awning=style==='布篷',reach=awning?.38:.12;
 const plaque=panel(group,0,h+.18,z+reach+.055,w*(awning?.77:.87),.28,sign(kind,tone,false));
 plaque.rotation.x=-.27;plaque.userData.hangingSign=true;
 if(awning){
  const canopy=new T.Group();canopy.position.set(0,h+.026,z);canopy.userData.canopy=true;group.add(canopy);
  for(let i=0;i<7;i++){
   const strip=box(canopy,w*((i+.5)/7-.5),0,reach*.5,w/7,.04,reach*1.11,i%2?'#e4d1a8':tone);
   strip.rotation.x=.28;
   box(canopy,w*((i+.5)/7-.5),-.091,reach,w/7,.085,.035,i%2?'#e4d1a8':tone);
  }
 }
 if(cell===4||cell===3||cell===0){
  const first=group.children.length;
  const px=-w*.32,pz=z+.22;
  box(group,px,.12,pz,.52,.24,.32,'#916b48');
  if(cell===4||cell===0){
   const steamer=cell===4,body=steamer?'#b99356':'#85877c';
   for(let i=0;i<(steamer?3:1);i++){
    const pot=new T.Mesh(new T.CylinderGeometry(.19,.17,steamer?.084:.19,14),colour(body));
    pot.position.set(px,.29+i*.092,pz);group.add(pot);
   }
  }else{
   for(let i=0;i<3;i++){
    box(group,px+(i-1)*.16,.265,pz,.15,.085,.25,'#b1936c');
    box(group,px+(i-1)*.16,.313,pz,.123,.024,.21,['#a48151','#6e6448','#b28a65'][i]);
   }
  }
  for(const item of group.children.slice(first))item.userData.foldStage=1;
 }

 if(style==='挑旗'){
  box(group,-w*.44,h+.19,z+.22,.036,.045,.53,'#694e39');
  panel(group,-w*.44,h-.11,z+.47,.26,.54,sign(kind,tone,true));
 }
}
// The front counter folds up against the shop wall; all the wares travel with its board.
// Die-cut stock has a scored centre and a tab along its bottom edge.
const stockPrints=new Map();
function paperStock(wares,variant){
 const key=wares*3+variant;
 if(!stockPrints.has(key)){
  const c=document.createElement('canvas');c.width=192;c.height=144;
  const p=c.getContext('2d');let seed=701+key;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function ellipse(x,y,rx,ry,color){
   p.fillStyle=color;p.beginPath();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);p.fill();
  }
  function path(points,color){
   p.fillStyle=color;p.beginPath();for(const [i,[x,y]] of points.entries())i?p.lineTo(x,y):p.moveTo(x,y);
   p.closePath();p.fill();
  }
  if(wares===0){
   ellipse(96,77,77,22,'#657b79');path([[19,78],[173,78],[141,127],[126,137],[67,137],[49,125]],'#a3b7ab');
   ellipse(96,77,71,16,'#756e50');
   for(let i=0;i<8;i++)ellipse(40+i*15,72-Math.sin(i)*5,11,9,'#e7dcbb');
   path([[25,88],[168,88],[163,95],[29,95]],'#506e73');
  }else if(wares===1){
   const ink=['#aa7952','#687753','#9a6652'][variant];
   path([[42,48],[55,27],[134,27],[150,42],[147,136],[41,136]],ink);
   path([[42,48],[55,27],[134,27],[124,47]],'#d1b68a');p.fillStyle='#ddc59c';p.fillRect(58,66,63,44);
   p.fillStyle='#66513d';p.font='bold 25px serif';p.fillText(['香皂','针线','茶包'][variant],63,96);
  }else if(wares===3){
   path([[18,62],[40,46],[145,46],[172,62],[158,130],[40,136]],'#ab8963');ellipse(95,62,76,22,'#715637');
   for(let i=0;i<65;i++){const a=rand()*Math.PI*2,r=Math.sqrt(rand());ellipse(95+Math.cos(a)*64*r,61+Math.sin(a)*16*r,variant===1?5:3,4,variant===1?'#bc885a':'#554c3a')}
   p.strokeStyle='#81694a';for(let i=0;i<7;i++){p.beginPath();p.moveTo(35+i*17,85);p.lineTo(45+i*15,123);p.stroke()}
  }else if(wares===5){
   for(let i=0;i<3;i++){const y=45+i*30;ellipse(92,y,55,11,'#a5a28a');path([[140,y],[168,y-14],[164,y+12]],'#817e6b');ellipse(49,y-2,3,3,'#49483a')}
  }else{
   path([[15,84],[177,84],[163,129],[33,134]],'#af8554');ellipse(96,83,81,21,'#d1ad75');ellipse(96,81,70,14,'#88704e');
   for(let i=0;i<4;i++){const x=32+i*32,y=72+(i%2)*5;
    if(wares===4){path([[x,y],[x+6,y-20],[x+30,y-20],[x+29,y]],'#efe2bf');path([[x+30,y-20],[x+35,y-15],[x+34,y+3],[x+29,y]],'#cbb788')}
    else{ellipse(x+12,y,17,13,'#b67842');ellipse(x+12,y-4,14,9,'#e0ae63')}
   }
   p.fillStyle='#82613f';p.fillRect(27,105,140,3);
  }
  p.globalCompositeOperation='source-atop';for(let i=0;i<900;i++){p.fillStyle=i%2?'#493e3021':'#ffebba29';p.fillRect(rand()*192,rand()*144,1.4,1.4)}
  const mat=canvasMaterial(c);mat.side=T.DoubleSide;mat.alphaTest=.42;stockPrints.set(key,mat);
 }
 const item=new T.Group();item.userData.paperStock=true;
 for(const side of [-1,1]){
  const geo=new T.PlaneGeometry(.5,1),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,(uv.getX(i)+(side===1?1:0))/2);
  geo.translate(side*.25,.5,0);
  const leaf=new T.Mesh(geo,stockPrints.get(key));item.add(leaf);
 }
 return item;
}
const counterInks=new Map();
function lightCounterItem(mesh){
 if(!mesh.isMesh)return;
 const original=mesh.material;
 if(!counterInks.has(original)){
  const ink=original.clone();
  ink.emissiveMap=ink.map;
  const tint=ink.color.clone().multiply(new T.Color(0xffdaaa));
  Object.assign(ink.userData,{lampColor:tint.getHex(),lampPower:.65,closingHour:22});
  counterInks.set(original,ink);
 }
 mesh.material=counterInks.get(original);
}
function fitMarketGoods(counter,w,wares){
 const display=new T.Group();display.position.set(-w*.17,.024,.17);counter.add(display);
 function vessel(top,bottom,h,y,tone,x=0,z=0){
  const mesh=new T.Mesh(new T.CylinderGeometry(top,bottom,h,18),colour(tone));
  mesh.position.set(x,y+h/2,z);display.add(mesh);return mesh;
 }
 // Keep the working side of the counter open for serving or weighing a purchase.
 if(wares===4){
  for(let i=0;i<2;i++){
   vessel(.185,.18,.067,i*.072,'#c6a06c');vessel(.191,.19,.012,i*.072+.051,'#886642');
  }
  vessel(.172,.172,.012,.14,'#9b8057');
  for(const [x,z] of [[-.08,-.04],[.032,-.054],[-.035,.055],[.072,.04]])
   box(display,x,.17,z,.083,.048,.076,'#ede0b8');
  const lid=vessel(.146,.184,.033,.145,'#ceb07e',-.17,-.04);lid.rotation.z=.77;
 }else if(wares===2){
  vessel(.215,.158,.084,0,'#4b4943');vessel(.202,.202,.01,.079,'#8a632e');
  for(const [x,z] of [[-.09,0],[.045,-.07],[.065,.068]])vessel(.062,.048,.025,.083,'#cc9346',x,z);
  box(display,.226,.13,0,.12,.020,.06,'#776655').rotation.z=.28;
 }else if(wares===3){
  for(const x of [-.15,.16]){
   vessel(.14,.10,.079,0,'#bb955b',x);vessel(.129,.128,.017,.072,'#937345',x);
   for(let i=0;i<13;i++){
    const a=i*2.4,r=.027*Math.sqrt(i);
    const seed=vessel(.019,.014,.023,.088,x<0?'#745238':'#cda069',x+Math.cos(a)*r,Math.sin(a)*r);
    seed.scale.z=.56;
   }
  }
 }else if(wares===5){
  box(display,0,.023,0,.53,.046,.24,'#ac8c64');
  for(const x of [-.16,0,.16]){
   const fish=new T.Mesh(new T.IcosahedronGeometry(.085,1),colour('#89989a'));
   fish.position.set(x,.072,-.005);fish.scale.set(.45,.28,1.24);display.add(fish);
   const tail=vessel(.047,0,.065,.053,'#627577',x,.101);tail.rotation.x=1.25;
  }
 }else{
  for(const [i,x] of [-.17,-.03,.13].entries()){
   const h=.11+i*.018;
   box(display,x,h/2,0,.12,h,.096,['#b39d71','#9b7757','#77806a'][i]);
   box(display,x,h/2,.051,.023,h,.006,'#e2cc99');
  }
 }
 const parcel=paperStock(wares,1);parcel.position.set(w*.28,.026,.23);
 display.traverse(lightCounterItem);parcel.traverse(lightCounterItem);
 parcel.scale.set(.225,.19,.16);parcel.userData.start=.84;counter.add(parcel);
}

function marketFront(group,kind,base,layout,displays){
 const [,wares,tone,style]=shops[kind],w=layout.span*.82,z=layout.front+.027;
 const h=base===upper?1.16:1.42,beam=h-.07;
 const jointY=base===upper?.58:.72;
 for(const [bottom,top] of [[.03,jointY],[jointY,beam-.02]]){
  box(group,0,(bottom+top)/2,z,w,top-bottom,.015,'#54493e');
  for(const u of [-.31,-.15,0,.15,.31])box(group,u*w,(bottom+top)/2,z+.009,.012,top-bottom,.010,'#685849');
  for(const u of [-.48,.48])box(group,u*w,(top+bottom)/2,z+.018,.075,top-bottom,.085,'#735641');
 }
 box(group,0,beam,z+.035,w+.10,.10,.095,'#775438');
 box(group,0,.19,z+.045,w,.33,.068,'#865f43');
 const hanging=new T.Group();hanging.position.set(0,beam+.035,z+.094);group.add(hanging);hanging.userData.hangingSign=true;
 const plaque=panel(hanging,0,-.098,.012,w*.65,.205,sign(kind,tone,false));
 plaque.material.emissiveMap=plaque.material.map;
 Object.assign(plaque.material.userData,{lampColor:0xffddaf,lampPower:.30});
 shopLanterns(group,w*.48,beam-.085,z+.056,style==='布篷'?.60:style==='挑旗'?.53:.32);
 if(style==='布篷'){
  const canopy=new T.Group();canopy.position.set(0,beam-.19,z+.06);canopy.userData.canopy=true;group.add(canopy);
  const cloth=box(canopy,0,-.072,.223,w*.95,.023,.47,tone);cloth.rotation.x=.31;
  box(canopy,0,-.148,.443,w*.97,.026,.032,'#947451');
  for(const u of [-.46,.46]){const rib=box(canopy,w*u,-.087,.215,.027,.028,.46,'#896c4b');rib.rotation.x=.31}
 }else if(style==='挑旗'){
  box(group,-w*.45,beam,z+.19,.035,.035,.38,'#765c41');
  panel(group,-w*.45,beam-.235,z+.37,.18,.44,sign(kind,tone,true)).userData.hangingSign=true;
 }
 const counter=new T.Group();counter.position.set(0,.375,z+.08);counter.userData.counter=true;group.add(counter);
 box(counter,0,0,.17,w*.94,.043,.37,'#956d4c');
 if(wares===0){fitFishKitchen(group,counter,w,z,jointY,beam);return}
 fitShopWall(group,w,z,jointY,beam,wares);
 fitMarketGoods(counter,w,wares);
 const shelf=new T.Group();shelf.position.set(-.05*w,jointY+.035,z+.035);shelf.userData.counter=true;group.add(shelf);
 box(shelf,0,0,.075,w*.74,.022,.15,'#927450');
 for(const [i,u] of [-.29,-.20,.19].entries()){
  const item=paperStock(wares,i);item.traverse(lightCounterItem);item.position.set(u*w,.012,.09);
  item.scale.set(.18,.16,.17);item.userData.start=.80+i*.014;shelf.add(item);
 }

}
export function dressHouse(model,kind,base,layout,displays,mainStreet=false){
 const group=model.clone(),z=layout.front+.035,w=layout.span*.88;
 if(shops[kind]){const front=mainStreet?marketFront:storefront;front(group,kind,base,layout,displays)}
 if(kind==='木廊街屋'){
  const deck=1.22;
  box(group,0,deck,z+.14,w,.11,.40,'#80583d');
  for(const x of [-.43,-.22,0,.22,.43])box(group,x*w,deck+.22,z+.31,.048,.46,.05,'#78533d');
  for(const y of [.12,.38])box(group,0,deck+y,z+.31,w,.055,.065,'#a07b57');
  for(const x of [-.43,.43])box(group,x*w,.63,z+.27,.072,1.26,.075,'#83634a');
 }
 if(kind==='小院瓦房'){
  const plaster='#c8b896',cap='#666e64';
  for(const side of [-1,1]){
   box(group,side*w*.47,.24,z+.41,.075,.48,.82,plaster);
   box(group,side*w*.47,.49,z+.41,.11,.055,.86,cap);
   box(group,side*w*.35,.24,z+.81,w*.27,.48,.095,plaster);
   box(group,side*w*.35,.49,z+.81,w*.29,.055,.13,cap);
  }
  for(const side of [-1,1]){
   const pot=courtyardPlant(side===-1);pot.position.set(side*w*.31,0,z+(side===-1?.49:.27));group.add(pot);
  }
 }
 return group;
}
