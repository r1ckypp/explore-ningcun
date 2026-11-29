import * as T from '../../dist/three.module.js';
import {person,spectator,dragon,updateDragon} from '../../dist/life.js';

import {courtCenter} from './庙前石坪.js';
import {streetWalkers} from './街上行人.js';

export function villageLife(scene,height,unit,canWalk,blocks,road){
 const streetPeople=new T.Group();scene.add(streetPeople);
 const festival=new T.Group();streetPeople.add(festival);
 const reserved=[],watchers=[];
 function place(parent,figure,x,z,size,yaw){
  figure.position.set(x,height(x,z),z);figure.scale.setScalar(size);figure.rotation.y=yaw;
  figure.traverse(part=>{part.castShadow=false});parent.add(figure);
  return figure;
 }
 // Allow room for the whole paper figure beside walls and shop furniture.
 function hasStandingRoom(x,z,size){
  const margin=size*.33;
  return canWalk(x,z)&&[-margin,0,margin].every(dx=>
   [-margin,0,margin].every(dz=>canWalk(x+dx,z+dz)));
 }
 function bystander(x,z,id,yaw){
  if(!hasStandingRoom(x,z,unit*.88))return;
  watchers.push(place(festival,spectator(id),x,z,unit*.88,yaw));reserved.push([x,z,1.25]);
 }
 for(const [x,z,id,turn] of [[444,437,16,.49],[446,434,2,.30],[444,451,9,.66],[447,459,20,.18],
  [488,438,11,-.52],[492,435,18,-.67],[487,456,5,-.37],[481,461,22,-.24]])bystander(x,z,id,turn);
 const team=dragon(),size=6.15;
 place(festival,team,courtCenter.x,courtCenter.z,size,-.085);
 team.updateWorldMatrix(true,true);
 for(const {dancer} of team.userData.procession){
  const foot=dancer.getWorldPosition(new T.Vector3());reserved.push([foot.x,foot.z,1.3]);
 }
 function neighbours(x,z,figure,yaw,size=unit){
  if(!hasStandingRoom(x,z,size))return null;
  const local=place(streetPeople,figure,x,z,size,yaw);blocks.push([x,z,.86,.78]);return local;
 }
 // Customers stand off-centre on the shop aprons. The main street and the doors remain clear.
 for(const [x,z,id,yaw] of [[280,448,18,.52],[365,443,7,.60],[398,440,20,.40],[530,430,10,.52],
  [391,461,14,-.54],[675,443,17,-.3]])neighbours(x,z,spectator(id),yaw,unit*.9);
 const porter=person('local',6);
 const crate=new T.Mesh(new T.BoxGeometry(.44,.26,.27),new T.MeshLambertMaterial({color:'#ae8655'}));
 crate.position.set(.035,.40,.12);porter.add(crate);
 neighbours(798,425,porter,-.33);
 neighbours(801,450,person('local',10),.50);
 neighbours(779,419,person('local',14),-.30,unit*.95);
 const occupied=(x,z)=>reserved.some(([cx,cz,r])=>(cx-x)**2+(cz-z)**2<(r+.65)**2);
 const walk=streetWalkers(road,(id,p)=>place(streetPeople,spectator((id*7+3)%24),p.x,p.z,unit*.9,0),
  height,(x,z)=>canWalk(x,z)&&!occupied(x,z));
 let requested=true,time=0;
 return {
  streetPeople,
  clockCrossings(player){
   if(!festival.visible)return [];
   const paths=[];
   for(let i=0;i+1<watchers.length;i+=2){
    const a=watchers[i],b=watchers[i+1],from=a.position.clone(),to=b.position.clone(),len=from.distanceTo(to);
    if(len>12||from.distanceTo(player)>75)continue;
    const point=(t,side)=>{const p=from.clone().lerp(to,t),arc=side*Math.sin(t*Math.PI)*1.4;
     p.x+=(to.z-from.z)*arc/len;p.z-=(to.x-from.x)*arc/len;p.y=height(p.x,p.z);return p};
    if(Array.from({length:9},(_,j)=>point(j/8,1)).some(p=>p.distanceTo(player)<4))continue;
    paths.push({a,b,point});
   }
   return paths;
  },
  setFair(on,x,z){requested=on;festival.visible=on&&!occupied(x,z)},
  blocked(x,z){return festival.visible&&occupied(x,z)},
  update(dt,x,z,reduced){
   walk(dt,reduced);
   if(requested&&!festival.visible&&!occupied(x,z))festival.visible=true;
   if(festival.visible&&!reduced){time+=dt;updateDragon(team,time)}
  }
 };
}
