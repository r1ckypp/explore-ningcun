import * as T from '../../dist/three.module.js';
import {bridgeAxis,bridgeLevel} from './城河石桥.js';
import {oldBanyan} from './石围树池.js';

function facets(points){
 const mesh=new T.BufferGeometry();
 mesh.setAttribute('position',new T.Float32BufferAttribute(points,3));
 mesh.computeVertexNormals();
 return mesh;
}

function paperSwallows(scene){
 const ink=new T.MeshLambertMaterial({color:'#36373a',side:T.DoubleSide});
 const body=facets([
  1.12,.08,0, .15,.28,0, -.45,0,.28, 1.12,.08,0, -.45,0,-.28, .15,.28,0,
  .15,.28,0, -.45,0,-.28, -.45,0,.28,
  -.38,.04,0, -1.48,.03,.55, -.45,0,.27, -.38,.04,0, -.45,0,-.27, -1.48,.03,-.55
 ]);
 const wing=facets([.47,.13,0, .29,.27,.8, -.6,.06,.72,
  .47,.13,0, -.6,.06,.72, -.41,.05,0, .29,.27,.8, -.83,.15,2.05, -.6,.06,.72]);
 const birds=[0,1].map(i=>{
  const bird=new T.Mesh(body,ink);
  for(const side of [-1,1]){
   const panel=new T.Mesh(wing,ink);panel.scale.z=side;bird.add(panel);
  }
  bird.name='街燕';bird.scale.setScalar(i?.88:1);bird.visible=false;scene.add(bird);return bird;
 });
 return (time,visible)=>{
  for(const [i,bird] of birds.entries()){
   const age=time%27-.4-i*.72;
   bird.visible=visible&&age>0&&age<12;
   if(!bird.visible)continue;
   const t=age/12;
   bird.position.set(292+336*t,27+5*Math.sin(t*5)+i*1.4,462-34*t+6*Math.sin(t*6)-i*2.8);
   bird.rotation.y=-Math.atan2(-34+36*Math.cos(t*6),336);
   bird.rotation.x=.17*Math.sin(t*8+i);
   const flap=(.5+.5*Math.cos(age*2.9))**3*Math.sin(age*19+i);
   for(const panel of bird.children)panel.rotation.x=-panel.scale.z*(.10+.9*flap);
   bird.scale.setScalar((i?.88:1)*Math.min(1,age/.45,(12-age)/.6));
  }
 };
}

function fallingLeaves(scene,river,twig){
 const leafGeo=facets([-.96,0,0, .06,.16,0, .2,0,.4, -.96,0,0, .1,0,-.37, .06,.16,0,
  .2,0,.4, .06,.16,0, 1,0,0, .06,.16,0, .1,0,-.37, 1,0,0]);
 const leaves=['#9c8746','#bc9651'].map(color=>{
  const mesh=new T.Mesh(leafGeo,new T.MeshLambertMaterial({color,side:T.DoubleSide}));
  mesh.name='榕叶';mesh.visible=false;scene.add(mesh);return mesh;
 });
 const ring=new T.Mesh(new T.RingGeometry(.82,1,20),new T.MeshBasicMaterial({color:'#d1cf9c',transparent:true,depthWrite:false}));
 ring.name='落叶水纹';ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
 const start=new T.Vector3(),railX=603.3,waterZ=oldBanyan.z-4;
 const ends=[new T.Vector3(railX,bridgeLevel(railX)+2.98,bridgeAxis(railX)-7.95),
  new T.Vector3(river(waterZ)-9,-1.85,waterZ)];
 return (phase,visible)=>{
  ring.visible=false;
  for(const [i,leaf] of leaves.entries()){
   const age=phase-1.25-i*.68,fall=3.4+.5*i,rest=age-fall,linger=i?5.5:3.2;
   leaf.visible=visible&&age>=0&&rest<linger;
   if(!leaf.visible)continue;
   twig.localToWorld(start.fromArray(twig.userData.leafTip));
   const t=Math.min(1,age/fall),end=ends[i],sway=Math.sin(t*Math.PI);
   leaf.position.lerpVectors(start,end,t);
   leaf.position.x+=Math.sin(t*9+i)*2.2*sway;
   leaf.position.y+=(1.5*Math.sin(t*8)+2)*sway;
   leaf.position.z+=Math.cos(t*8)*1.7*sway;
   leaf.rotation.set(sway*Math.cos(t*12)*1.15,i+t*4.2,sway*Math.sin(t*10));
   leaf.scale.setScalar(Math.min(1,age/.18,(linger-rest)/.75));
   if(i===1&&rest>=0){
    leaf.position.z+=rest*.62;leaf.rotation.y+=rest*.14;
    if(rest<1.3){
     ring.visible=true;ring.position.copy(end);ring.position.y-=.015;
     ring.scale.setScalar(.25+rest*1.65);ring.material.opacity=.64*(1-rest/1.3);
    }
   }
  }
 };
}

export function streetBreeze(scene,river,setCoatWind,twig){
 const swallows=paperSwallows(scene);
 const leaves=twig&&fallingLeaves(scene,river,twig);
 let time=0;
 return (dt,active,minutes,x,z,overview)=>{
  if(active)time+=dt;
  const phase=time%14,gust=active&&phase<4?Math.sin(Math.PI*phase/4)**2:0;
  swallows(time,active&&minutes>=360&&minutes<1080&&(overview||x>220&&x<705&&Math.abs(z-431)<125));
  setCoatWind(gust,.055*gust*Math.sin(phase*3));
  if(twig){
   const near=active&&(overview||Math.hypot(x-oldBanyan.x,z-oldBanyan.z)<108);
   twig.rotation.z=near?-.12*gust:0;
   leaves(phase,near);
  }
 };
}
