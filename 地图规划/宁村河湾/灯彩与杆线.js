import {hangingFuLantern} from '../../dist/life.js';
import * as T from '../../dist/three.module.js';

const colours=new Map(),bulb=new T.SphereGeometry(1,12,8);
function paper(tone){
 if(!colours.has(tone))colours.set(tone,new T.MeshLambertMaterial({color:tone,side:T.DoubleSide}));
 return colours.get(tone);
}
function add(g,geo,tone,x,y,z){
 const m=new T.Mesh(geo,paper(tone));m.position.set(x,y,z);g.add(m);return m;
}
function shaft(g,x,y,z,r,h,tone){
 return add(g,new T.CylinderGeometry(r*.88,r,h,8),tone,x,y+h/2,z);
}
function cord(g,a,b,dip,tone){
 const points=[];
 for(let i=0;i<=12;i++){
  const t=i/12;points.push(a.clone().lerp(b,t).addScaledVector(new T.Vector3(0,-1,0),4*dip*t*(1-t)));
 }
 g.add(new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:tone})));
}
function lantern(){
 const g=new T.Group();
 const skin=add(g,bulb,'#b84e36',0,-.85,0);Object.assign(skin.material.userData,{lampColor:0xff8b44,lampPower:2.2});skin.scale.set(.89,.83,.78);
 shaft(g,0,-.19,0,.39,.16,'#b79756');shaft(g,0,-1.67,0,.36,.15,'#bd9b58');
 shaft(g,0,-2.13,0,.075,.50,'#ba7745');
 return g;
}
const lamp=lantern();
const shopShade=hangingFuLantern(true,true);
export function shopLanterns(front,postX,mountY,wallZ,reach){
 for(const side of [-1,1]){
  const bracket=new T.Group();bracket.userData.shopLampBracket=true;bracket.position.set(side*postX,mountY,wallZ);front.add(bracket);
  add(bracket,new T.BoxGeometry(.055,.18,.033),'#694331',0,-.05,0);
  add(bracket,new T.BoxGeometry(.041,.036,reach),'#755138',0,0,reach/2);
  const shade=shopShade.clone();shade.scale.setScalar(.61);
  shade.position.set(0,-.63*.61,reach-.015);bracket.add(shade);
  const wick=new T.Object3D();wick.name='店灯灯芯';wick.position.y=.24;shade.add(wick);
 }
}

// Every shop casts light on the street. Four nearby sources also light passing figures and walls.
export function shopIllumination(scene,terrain){
 const lamps=[];scene.traverse(o=>{if(o.name==='店灯灯芯')lamps.push({wick:o,position:new T.Vector3(),distance:0})});
 const positions=lamps.map(l=>l.position);
 const strength={value:0};
 const previous=terrain.material.onBeforeCompile;
 terrain.material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  shader.uniforms.shopWicks={value:positions};shader.uniforms.shopGlow=strength;
  shader.fragmentShader='uniform vec3 shopWicks['+lamps.length+'];uniform float shopGlow;\n'+shader.fragmentShader;
  const pool=`
   if(shopGlow>.001 && p.x>126. && p.x<560. && p.y>405. && p.y<510.){
    float light=0.;
    for(int i=0;i<${lamps.length};i++){
     vec3 delta=shopWicks[i]-vec3(p.x,surfaceLevel,p.y);
     float d2=dot(delta,delta);
     light+=max(delta.y,0.)*52.*pow(max(0.,1.-d2/625.),2.)/pow(max(16.,d2),1.5);
    }
    outgoingLight+=diffuseColor.rgb*vec3(1.,.51,.18)*min(.89,light)*shopGlow;
   }
  `;
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',pool+'\n#include <opaque_fragment>');
 };
 const nearby=Array.from({length:Math.min(4,lamps.length)},()=>{
  const light=new T.PointLight(0xffbb77,0,20,2);scene.add(light);return light;
 });
 return (day,x,z)=>{
  strength.value=1-T.MathUtils.smoothstep(day,.05,.68);
  if(!strength.value){for(const light of nearby)light.intensity=0;return}
  for(const lamp of lamps){
   lamp.wick.getWorldPosition(lamp.position);
   lamp.distance=(lamp.position.x-x)**2+(lamp.position.z-z)**2;
  }
  lamps.sort((a,b)=>a.distance-b.distance);
  const cutoff=lamps[nearby.length]?.distance??900;
  nearby.forEach((light,i)=>{
   light.position.copy(lamps[i].position);
   light.intensity=52*strength.value*T.MathUtils.smoothstep(cutoff-lamps[i].distance,0,95);
  });
 };
}

export function shopLantern(front,layout,tall){
 const group=new T.Group(),x=-layout.span*.41,y=tall?1.52:1.23,z=layout.front;
 const arm=add(group,new T.BoxGeometry(.045,.055,.49),'#856649',x,y,z+.23);
 const l=lamp.clone();l.scale.setScalar(.158);l.position.set(arm.position.x,y-.03,z+.45);group.add(l);
 front.add(group);return group;
}

export function streetFixtures(scene,height,coast,blocks){
 const fixed=new T.Group(),festival=new T.Group();scene.add(fixed,festival);
 for(const x of [443,489]){
  const start=432,end=460,h=13;
  const level=z=>height(x,z,false);
  for(const z of [start,end]){
   shaft(fixed,x,level(z),z,.43,h,'#937854');
   shaft(fixed,x,level(z),z,.73,.72,'#ac9e84');blocks.push([x,z,.65,.65]);
   const flag=new T.Shape();flag.moveTo(0,0);flag.lineTo(2.5,-.6);flag.lineTo(0,-1.4);flag.closePath();
   const m=add(festival,new T.ShapeGeometry(flag),'#ac543a',x,level(z)+h-.1,z);m.rotation.y=-.23;
  }
  const a=new T.Vector3(x,level(start)+h-.9,start),b=new T.Vector3(x,level(end)+h-.9,end);
  cord(festival,a,b,1.1,'#83654c');
  for(const t of [.17,.5,.83]){
   const l=lamp.clone();l.position.copy(a).lerp(b,t);l.position.y-=4*1.1*t*(1-t);
   festival.add(l);
  }
 }
 // Independent runs stop short of the wharf approach. Both conductors follow the landward shoulder.
 for(const stations of [[172,211,251,289,329,365,401],[472,501,532,558]]){
  let previous;
  for(const z of stations){
   const x=coast(z)-7.6,y=height(x,z,false),h=17;
   shaft(fixed,x,y,z,.41,h,'#8c8270');shaft(fixed,x,y,z,.56,2.1,'#a89c86');
   add(fixed,new T.BoxGeometry(2.8,.23,.31),'#796c58',x,y+h-.42,z);
   const ends=[-1.05,1.05].map(dx=>{
    shaft(fixed,x+dx,y+h-.35,z,.18,.48,'#9ba69b');
    return new T.Vector3(x+dx,y+h+.1,z);
   });
   if(previous)ends.forEach((end,i)=>cord(fixed,previous[i],end,1.45,'#695f51'));
   previous=ends;blocks.push([x,z,.49,.49]);
  }
 }
 return festival;
}

// Follow the shop-side shoulder and step back again where the fair street widens.
export function furnishMarketStreet(scene,height,blocks,main){
 const [origin,elevation,slope,halfRoad]=main;
 const streetZ=x=>elevation+(x-origin)*slope;
 const group=new T.Group();group.name='主街生活设施';scene.add(group);
 const lights=[];
 const stations=[[157,0],[213,0],[266,0],[322,8],[377,9],[412,9]];
 function station(x,z,yaw,previous,terminal=false){
  const y=height(x,z),pole=new T.Group();pole.position.set(x,y,z);pole.rotation.y=yaw;group.add(pole);
  shaft(pole,0,0,0,.29,14.85,'#867d69');shaft(pole,0,0,0,.39,1.45,'#a39883');
  add(pole,new T.BoxGeometry(.24,.25,2.12),'#685e4f',0,14.38,0);
  const pins=[-.80,.80].map(offset=>{
   if(terminal){
    // The final span pulls west against the crossarm. The insulated lead turns down the pole.
    const eye=add(pole,new T.CylinderGeometry(.072,.072,1.12,8),'#675f51',-.55,14.38,offset);
    eye.rotation.z=Math.PI/2;
    for(const dx of [-.37,-.56,-.75]){
     const disc=add(pole,new T.CylinderGeometry(.22,.22,.14,8),'#aeb7a8',dx,14.38,offset);
     disc.rotation.z=Math.PI/2;
    }
    cord(pole,new T.Vector3(-1.1,14.38,offset),new T.Vector3(-.32,13.35,offset*.2),.28,'#514e43');
    return pole.localToWorld(new T.Vector3(-1.1,14.38,offset));
   }
   shaft(pole,0,14.48,offset,.14,.41,'#a7afa0');
   return pole.localToWorld(new T.Vector3(0,14.89,offset));
  });
  if(terminal){
   shaft(pole,-.32,0,0,.18,13.4,'#716f63');
   for(const h of [2.3,6.6,11.3])shaft(pole,-.32,h,0,.22,.15,'#979181');
  }
  if(previous)pins.forEach((end,i)=>cord(group,previous[i],end,1.12,'#514e43'));
  blocks.push([x,z,.40,.40]);
  return pins;
 }
 function roadLamp(x,z,yaw){
   const post=new T.Group();post.name='沿街路灯';post.position.set(x,height(x,z),z);post.rotation.y=yaw;group.add(post);
   shaft(post,0,0,0,.13,9.6,'#575b53');
   shaft(post,0,0,0,.26,.74,'#636459');
   add(post,new T.BoxGeometry(.14,.13,2.4),'#555950',0,9.52,-1.08);
   const hood=add(post,new T.ConeGeometry(.80,.38,12),'#45504c',0,9.43,-2.15);
   hood.scale.z=1.25;
   const lens=add(post,bulb,'#e3d8b6',0,9.20,-2.15);lens.scale.set(.65,.21,.82);
   Object.assign(lens.material.userData,{lampColor:0xffdeaa,lampPower:2.7});
   const pool=new T.PointLight(0xffd59b,0,31,2);pool.position.set(0,9.04,-2.15);post.add(pool);lights.push(pool);
   const foot=post.localToWorld(new T.Vector3());blocks.push([foot.x,foot.z,.32,.32]);

  }
 let previous,junction;
 for(const [x,setback] of stations){
  previous=station(x,streetZ(x)+halfRoad+setback+1.2,0,previous,x===412);
  if(x===322)junction=previous;
 }
 // Turn up the west shoulder; the crossarms face along the lanes instead of spanning doorways.
 previous=junction;
 for(const [x,z] of [[331,438],[331,389],[331,342],[331,301]]){
  previous=station(x,z,-Math.PI/2,previous);
 }
 // Light the residential lane and the unlit bridge approach, clear of storefronts and fair spans.
 for(const [x,z,angle] of [[331,389,-Math.PI/2],[331,301,-Math.PI/2],[568,streetZ(568)+10,0]])roadLamp(x,z,angle);
 // Small covered slatted bins at the food-lane entrance and the bridge approach.
 for(const [x,offset] of [[250,-10.7],[556,10.6]]){
  const z=streetZ(x)+offset,g=new T.Group();g.position.set(x,height(x,z),z);g.rotation.y=-Math.atan(slope);group.add(g);
  g.name='街口果皮箱';
  const body=add(g,new T.BoxGeometry(1.08,1.31,.84),'#575d50',0,.73,0);
  body.castShadow=true;
  for(const face of [-1,1]){
   for(let i=0;i<5;i++)add(g,new T.BoxGeometry(.18,1.15,.048),i%2?'#89765b':'#948167',(i-2)*.205,.69,face*.437);
   add(g,new T.BoxGeometry(1.12,.09,.055),'#5e6558',0,.26,face*.458);
  }
  for(const side of [-1,1])add(g,new T.BoxGeometry(.08,.36,.62),'#596055',side*.47,1.47,0);
  const lid=add(g,new T.BoxGeometry(1.25,.12,.99),'#657064',0,1.66,0);lid.rotation.x=.08;lid.castShadow=true;
  blocks.push([x,z,.64,.52,g.rotation.y]);
 }
 return daylight=>{for(const light of lights)light.intensity=330*(1-T.MathUtils.smoothstep(daylight,.04,.72))};
}
