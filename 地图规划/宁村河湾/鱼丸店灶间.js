import * as T from '../../dist/three.module.js';

function paper(color){return new T.MeshLambertMaterial({color,side:T.DoubleSide})}
function piece(parent,geometry,material,x,y,z){
 const mesh=new T.Mesh(geometry,material);
 mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function round(parent,top,bottom,h,mat,x,y,z){
 return piece(parent,new T.CylinderGeometry(top,bottom,h,24),mat,x,y,z);
}
function loop(parent,r,tube,mat,x,y,z){
 const mesh=piece(parent,new T.TorusGeometry(r,tube,6,28),mat,x,y,z);
 mesh.rotation.x=Math.PI/2;return mesh;
}
function wallPrint(wares){
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=240;
 const p=canvas.getContext('2d'),wash=p.createRadialGradient(174,69,10,245,110,385);
 wash.addColorStop(0,'#ecd0a1');wash.addColorStop(.45,'#b69872');wash.addColorStop(1,'#5d574a');
 p.fillStyle=wash;p.fillRect(0,0,640,240);
 for(let i=0;i<5800;i++){
  p.fillStyle=i%2?'#ebe4b922':'#5744361c';
  p.fillRect(i*151%641,(i*137+Math.floor(i/11))%241,2+i%6,1);
 }
 p.fillStyle='#51473d';p.fillRect(0,172,640,5);
 p.fillStyle='#786f5d';p.fillRect(0,177,640,63);
 for(let x=12;x<640;x+=61){p.fillStyle='#625c50';p.fillRect(x,177,2,62)}
 p.fillStyle='#4e4235';p.fillRect(354,120,235,8);
 for(const [x,y,w,h] of [[375,91,20,28],[408,99,24,20],[449,85,20,34],[517,94,27,25]]){
  p.fillStyle=['#8b6547','#766248','#9b7552','#a68558','#bea079','#677e79'][wares];p.fillRect(x,y,w,h);p.fillStyle='#50473c';p.fillRect(x-2,y-4,w+4,5);
  p.fillStyle='#d5bc8d';p.fillRect(x+w*.25,y+h*.27,w*.5,h*.44);
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;
}

export function fitShopWall(group,w,z,joint,beam,wares){
 const wall=wallPrint(wares),base=.16,top=beam-.045;
 for(const [lo,hi] of [[base,joint],[joint,top]]){
  const map=wall.clone();map.repeat.y=(hi-lo)/(top-base);map.offset.y=(lo-base)/(top-base);map.needsUpdate=true;
  const mat=new T.MeshLambertMaterial({map,emissiveMap:map});
  Object.assign(mat.userData,{lampColor:0xffcd92,lampPower:.49,closingHour:22});
  piece(group,new T.PlaneGeometry(w*.91,hi-lo),mat,0,(lo+hi)/2,z+.026);
 }
}

export function fitFishKitchen(group,table,w,z,joint,beam){
 fitShopWall(group,w,z,joint,beam,0);
 const counter=new T.Group();counter.scale.setScalar(.76);
 counter.position.set(0,.005,.045);table.add(counter);
 const clay=paper('#dccfb5'),blue=paper('#435b62'),iron=paper('#555955'),brass=paper('#bd9b65');
 const broth=paper('#bd8d49'),fish=paper('#f4e8c9'),wood=paper('#795b42');
 const shell=(parent,profile,mat,x,y,depth)=>piece(parent,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),24),mat,x,y,depth);
 const potX=-w*.20/.76,depth=.19;
 round(counter,.24,.25,.09,iron,potX,.066,depth);
 shell(counter,[[.16,0],[.23,.04],[.25,.21],[.255,.235]],iron,potX,.10,depth);
 round(counter,.247,.247,.012,broth,potX,.32,depth);
 loop(counter,.256,.016,brass,potX,.335,depth);
 for(const side of [-1,1]){
  const ear=loop(counter,.059,.012,iron,potX+side*.27,.282,depth);ear.scale.z=.73;
 }
 for(const [x,d] of [[-.12,-.05],[.06,-.10],[0,.05],[.13,.05],[-.1,.13]]){
  const ball=piece(counter,new T.IcosahedronGeometry(.042,1),fish,potX+x,.33,depth+d);ball.scale.set(1.2,.68,.78);
 }
 const strainer=loop(counter,.076,.009,brass,potX+.14,.38,.135);
 strainer.rotation.x=.64;
 for(const x of [-.034,0,.034])piece(strainer,new T.BoxGeometry(.005,.12,.006),brass,x,0,0);
 const handle=piece(counter,new T.CylinderGeometry(.013,.011,.36,7),wood,potX+.235,.57,.13);handle.rotation.z=-.40;
 function bowl(x,y,d,served){
  shell(counter,[[.055,0],[.09,.02],[.15,.095],[.15,.103],[.139,.103],[.085,.033],[.049,.02],[0,.02]],clay,x,y,d);
  loop(counter,.147,.007,blue,x,y+.094,d);
  if(served){
   round(counter,.129,.12,.008,broth,x,y+.083,d);
   for(const offset of [-.061,.012,.066])piece(counter,new T.IcosahedronGeometry(.032,1),fish,x+offset,y+.095,d+offset*.55);
  }
 }
 for(let i=0;i<3;i++)bowl(w*.33,.024+i*.035,.16,false);
 bowl(w*.11,.024,.25,true);
 const lamp=new T.PointLight(0xffce92,0,12,2);
 lamp.userData={lampPower:13,closingHour:22};lamp.position.set(potX*.76,.88,z+.32);group.add(lamp);
 piece(group,new T.BoxGeometry(.022,.024,.26),iron,potX*.76,.97,z+.15);
 round(group,.009,.009,.055,iron,potX*.76,.942,z+.27);
 const hood=round(group,.043,.115,.066,iron,potX*.76,.91,z+.27);
 const filament=paper('#fff0cf');Object.assign(filament.userData,{lampColor:0xffc883,lampPower:2,closingHour:22});
 round(hood,.086,.071,.021,filament,0,-.034,0);
 const steamMat=new T.MeshBasicMaterial({color:'#ecd9b9',transparent:true,opacity:.36,depthWrite:false});
 for(const [i,dx] of [-.055,.048].entries()){
  const path=new T.CatmullRomCurve3([[0,0,0],[.025,.06,0],[-.022,.13,.01],[.011,.22,0]].map(a=>new T.Vector3(...a)));
  const vapor=piece(counter,new T.TubeGeometry(path,12,.009,4,false),steamMat,potX+dx,.35,depth);
  vapor.castShadow=false;vapor.userData.steamPhase=i*.49;
 }
}
