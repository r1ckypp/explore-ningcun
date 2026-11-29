import * as T from './three.module.js';
import {navigatorFor} from './navigation.js';

function paper(points,color){
 const shape=new T.Shape();shape.moveTo(...points[0]);
 for(const point of points.slice(1))shape.lineTo(...point);shape.closePath();
 const m=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshLambertMaterial({color,side:T.DoubleSide}));
 m.castShadow=true;return m;
}
function runner(isCat){
 const group=new T.Group(),body=new T.Group();group.add(body);
 const fur=isCat?'#ba7443':'#ac805a',dark=isCat?'#815035':'#624a3b';
 const bodyShape=isCat?[[-.36,.26],[-.27,.43],[.12,.4],[.2,.55],[.21,.67],[.29,.59],[.39,.66],[.40,.5],[.45,.46],[.36,.39],[.23,.34],[.1,.22],[-.22,.19]]:
 [[-.44,.27],[-.38,.48],[.08,.45],[.21,.64],[.38,.66],[.43,.58],[.59,.53],[.54,.44],[.38,.44],[.26,.35],[.12,.25],[-.23,.21]];
 body.add(paper(bodyShape,fur));
 const markings=paper(isCat?[[.07,.4],[-.03,.31],[-.02,.40],[-.1,.4],[-.17,.30],[-.16,.42]]:[[.22,.61],[.31,.62],[.32,.52],[.25,.4],[.19,.45]],dark);markings.position.z=.015;body.add(markings);
 const bib=paper([[.19,.4],[.31,.43],[.24,.31],[.15,.26]],'#e8d5af');bib.position.z=.016;body.add(bib);
 const eye=paper([[0,.014],[.025,0],[.004,-.012]],'#342d29');eye.position.set(isCat?.33:.38,isCat?.53:.568,.03);body.add(eye);
 const tail=paper(isCat?[[0,0],[-.16,.1],[-.19,.31],[-.13,.42],[-.07,.41],[-.12,.31],[-.10,.15],[.04,.08]]:[[0,0],[-.2,.12],[-.29,.29],[-.20,.29],[-.11,.19],[.05,.11]],fur);
 tail.position.set(isCat?-.30:-.39,.30,0);body.add(tail);
 const legs=[];
 for(let i=0;i<4;i++){const leg=paper([[-.035,0],[.04,0],[.017,-.16],[.07,-.21],[-.018,-.21],[-.052,-.14]],i%2?fur:dark);
  leg.position.set((i<2?-.23:.16)+(i%2)*.045,.24,i%2?.013:-.02);body.add(leg);legs.push(leg)}
 group.scale.setScalar(isCat?.76:.89);
 return {group,pose(t,dx){body.scale.x=dx<0?-1:1;body.rotation.x=-.32;body.position.y=.045*Math.abs(Math.sin(t*11));
  tail.rotation.z=.18*Math.sin(t*10);legs.forEach((leg,i)=>leg.rotation.z=.68*Math.sin(t*12+i*2.15))}};
}
function swallow(){
 const group=new T.Group();const wingPts=[[0,0],[.16,.09],[.48,.15],[.26,-.025],[.04,-.08]];
 const wings=[-1,1].map(sign=>{const wing=paper(wingPts,'#445653');wing.rotation.x=-Math.PI/2;const hinge=new T.Group();hinge.scale.x=sign;hinge.add(wing);group.add(hinge);return hinge});
 const breast=paper([[0,.18],[.07,.07],[.05,-.09],[.1,-.22],[0,-.15],[-.1,-.22],[-.045,-.05],[-.035,.1]],'#36494c');breast.rotation.x=-Math.PI/2;group.add(breast);
 return {group,wings};
}

export function streetLife(scene,trees,blocks){
 const group=new T.Group();scene.add(group);
 const birds=Array.from({length:4},()=>{const b=swallow();group.add(b.group);return b});
 const leaves=Array.from({length:20},(_,i)=>{const leaf=paper([[0,.095],[-.047,.036],[-.035,-.044],[0,-.09],[.05,-.015],[.035,.058]],['#c39a4c','#ad7842','#9c9f57'][i%3]);group.add(leaf);return leaf});
 const pets=[runner(true),runner(false)];pets.forEach(p=>{p.group.visible=false;group.add(p.group)});
 const nav=navigatorFor(blocks),crossings=[[[-5.3,3.95],[5.2,3.8]],[[5.1,3.75],[-6.4,3.9]]];
 let clock=0,nextBird=2,flight=-30,nextPet=7,turn=0,active=null,path=[],lived=0;
 return function update(dt,visible,focus){
  group.visible=visible;if(!visible)return;clock+=dt;
  if(clock>=nextBird){flight=clock;nextBird=clock+20+Math.random()*19;group.userData.flightX=focus.x;group.userData.flightZ=focus.z}
  for(const [i,b] of birds.entries()){
   const phase=(clock-flight-i*.27)/6.2;b.group.visible=phase>=0&&phase<=1;
   if(!b.group.visible)continue;
   b.group.position.set(group.userData.flightX-9+18*phase,3.9+.3*Math.sin(phase*6+i),group.userData.flightZ+.3+i*.23-2*phase);
   b.group.rotation.y=-1.7;b.wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.27+.65*Math.sin(clock*10+i)));
  }
  leaves.forEach((leaf,i)=>{
   const time=clock+i*3.17,cycle=Math.floor(time/8),u=(time%8)/4.6;leaf.visible=u<1&&trees.length>0;if(!leaf.visible)return;
   const tree=trees[(cycle*3+i*7)%trees.length];leaf.position.set(tree.x+Math.sin(i+u*5)*.44+u*.65,tree.height*(1-u)+.06,tree.z+.25*Math.cos(i+u*6)+u*.32);
   leaf.rotation.set(clock*2+i,u*7,Math.sin(u*7+i)*.9);
  });
  if(!active&&clock>=nextPet){
   const [start,end]=crossings[turn%2];active=pets[turn++%2];active.group.position.set(start[0],0,start[1]);path=nav.path(active.group.position,{x:end[0],z:end[1]});
   active.group.visible=true;lived=0;
  }
  if(active){
   const p=active.group.position;let travel=dt*2.2;lived+=dt;
   while(travel>0&&path.length){const next=path[0],dx=next.x-p.x,dz=next.z-p.z,len=Math.hypot(dx,dz);
    if(len<=travel){p.set(next.x,0,next.z);path.shift();travel-=len}
    else{p.x+=dx/len*travel;p.z+=dz/len*travel;travel=0}
   }
   active.pose(clock,turn%2?1:-1);
   active.group.scale.setScalar((turn%2?.76:.89)*Math.min(1,lived/.25,path.length/2));
   if(!path.length){active.group.visible=false;active=null;nextPet=clock+25+Math.random()*20}
  }
 };
}
