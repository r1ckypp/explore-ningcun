import * as T from '../../../../dist/three.module.js';
import {buildTemple} from './全院纸模.js';

const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,6,18000);
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setClearColor('#e8e2d5');
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
scene.add(new T.HemisphereLight(0xfff5df,0xb9ac9c,1.75));
const sun=new T.DirectionalLight(0xffefd6,2.05);sun.position.set(-400,820,510);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-770,right:770,top:860,bottom:-850,far:2100});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.85;sun.shadow.bias=-.00035;scene.add(sun);
const {root,roofs,joints}=buildTemple();scene.add(root);
const stops=[
 ['全院鸟瞰',[4500,4950,420],[0,0,-1740]],
 ['街前照壁',[295,154,115],[0,88,465]],
 ['台门双狮',[48,178,430],[0,146,-45]],
 ['前院碑刻',[55,122,-320],[382,49,-370]],
 ['前厅二门',[12,164,-310],[0,151,-800]],
 ['回望戏台',[35,181,-1660],[0,154,-1090]],
 ['东西厢廊',[-165,141,-1395],[-337,81,-1630]],
 ['拜亭月台',[103,187,-1640],[0,138,-2120]],
 ['五间正殿',[40,210,-2210],[0,125,-2580]],
 ['殿内神龛',[8,154,-2240],[0,147,-2620]],
 ['后院方井',[160,155,-2860],[28,40,-3190]],
 ['后殿双像',[0,156,-3370],[0,138,-3750]],
 ['西侧书房',[-234,137,-3510],[-253,96,-3750]],
 ['东侧卧室',[220,148,-3390],[249,93,-3689]],
 ['后花园',[99,220,-4060],[0,74,-4530]]
];
// A guided footpath uses the left side door beside the stage, then the side
// openings behind the two shrines. Distance along the path drives locomotion.
const trail=[[245,646],[239,404],[0,246],[0,-153],[85,-350],[-248,-645],[-248,-1225],[-222,-1415],
 [0,-1635],[0,-2185],[0,-2320],[168,-2430],[175,-2810],[29,-3000],[15,-3210],[0,-3390],
 [0,-3465],[171,-3520],[175,-3930],[0,-4090],[0,-4620]];
const chain=[0];
for(let i=1;i<trail.length;i++)chain.push(chain[i-1]+Math.hypot(trail[i][0]-trail[i-1][0],trail[i][1]-trail[i-1][1]));
const total=chain.at(-1),range=document.querySelector('#distance'),select=document.querySelector('select');
const go=document.querySelector('#go'),status=document.querySelector('#walk-status'),unroof=document.querySelector('#unroof');
let tileView=false;
let walking=true,mode=0,yaw=0,zoom=1,cutaway=false,travel=0,auto=false,held=0;
let lastTime=0,request=0,replay=null,inspection=1;
const foot=new T.Vector3(),target=new T.Vector3(),eye=new T.Vector3(),up=new T.Vector3(0,1,0);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
for(const [name] of stops)select.add(new Option(name,select.length));
function locate(){
 let end=1;while(end<chain.length-1&&chain[end]<travel)end++;
 const t=(travel-chain[end-1])/(chain[end]-chain[end-1]),[a,b]=trail.slice(end-1,end+1);
 foot.set(T.MathUtils.lerp(a[0],b[0],t),0,T.MathUtils.lerp(a[1],b[1],t));
}
function setFold(s,p){
 if(s.shown===p)return;
 for(const move of s.moves)move.apply(p);s.shown=p;
}
function cameraPose(){
 camera.aspect=innerWidth/innerHeight;
 if(tileView){
  target.set(0,282,-44);eye.set(310,285,590).multiplyScalar(zoom*Math.max(1,1.38/camera.aspect)).applyAxisAngle(up,yaw);camera.position.copy(target).add(eye);camera.lookAt(target);camera.fov=43;
 }else if(walking){
  let level=0;
  for(const [z,d,h] of [[-765,170,26],[-2040,157,24],[-2550,244,28],[-3670,249,28]]){
   level=Math.max(level,h*(1-T.MathUtils.smoothstep(Math.abs(foot.z-z),d,d+45)));
  }
  const glance=.7*Math.exp(-((foot.z+1390)**2)/12000);
  camera.position.set(foot.x,116+level,foot.z);
  camera.rotation.order='YXZ';camera.rotation.set(.04,yaw-glance,0);
  camera.fov=61*zoom;
 }else{
  const [,pos,aim]=stops[mode];target.fromArray(aim);eye.fromArray(pos).sub(target);
  if(mode===0){const d=eye.length();if(camera.aspect<1)eye.set(570,5200,2800).setLength(d*1.30);eye.multiplyScalar(Math.max(1,1.45/camera.aspect)**.36)}
  eye.applyAxisAngle(up,yaw).multiplyScalar(zoom);camera.position.copy(target).add(eye);camera.lookAt(target);camera.fov=34;
 }
 camera.updateProjectionMatrix();
}
function queue(){if(!request)request=requestAnimationFrame(frame)}
function frame(now){
 request=0;const dt=lastTime?Math.min(.08,(now-lastTime)/1000):0;lastTime=now;
 let active=false;
 if(walking){
  travel=T.MathUtils.clamp(travel+dt*(held||Number(auto))*137,0,total);locate();
  let current=joints[0];
  for(const s of joints){
   if(foot.z<=s.z+460)s.started=true;
   if(s.started){s.open=Math.min(1,s.open+(reduced?1:dt/2.4));if(s.open<1)active=true}
   if(foot.z<=s.z+230)current=s;
   setFold(s,s.open);
  }
  if(travel===total){auto=false;go.textContent='再走一遍'}
  status.textContent=current.title+' · '+Math.round(travel/total*100)+'%';
  range.value=travel/total*1000;active||=!!(auto||held);
 }else if(tileView){
  if(replay!==null){inspection=Math.min(1,(now-replay)/4400);active=inspection<1;if(!active)replay=null}
  const entrance=joints[1],tileProgress=.32+.68*inspection;
  if(entrance.shown!==tileProgress){
   for(const move of entrance.moves)move.apply(move.tile?tileProgress:1);
   entrance.shown=tileProgress;
  }
  status.textContent='台门瓦片 · '+(inspection<.34?'分离铺开':inspection<.96?'逐排落瓦':'搭接就位');
  range.value=inspection*1000;
 }else{
  if(replay!==null){inspection=Math.min(1,(now-replay)/18500);if(inspection===1)replay=null;else active=true}
  joints.forEach((s,i)=>setFold(s,T.MathUtils.clamp(inspection*(joints.length+.42)-i,0,1)));
  status.textContent=stops[mode][0];range.value=inspection*1000;
 }
 cameraPose();for(const m of roofs)m.visible=!cutaway;
 renderer.render(scene,camera);if(active)queue();else lastTime=0;
}
function resetWalk(){
 if(tileView)joints[1].shown=-1;tileView=false;walking=true;travel=0;held=0;auto=false;replay=null;yaw=0;zoom=1;cutaway=false;
 unroof.setAttribute('aria-pressed','false');select.value='walk';go.textContent='自动步行';
 for(const s of joints){s.started=false;s.open=0}
 range.setAttribute('aria-label','步行位置');queue();
}
function inspect(i){
 if(tileView)joints[1].shown=-1;tileView=false;walking=false;auto=false;held=0;mode=i;yaw=0;zoom=1;inspection=1;replay=null;
 go.textContent='从街前入庙';range.setAttribute('aria-label','分段展开进度');queue();
}
function inspectTiles(){
 inspect(2);tileView=true;inspection=.34;cutaway=false;select.value='tiles';
 unroof.setAttribute('aria-pressed','false');
 for(const s of joints){s.shown=-1;setFold(s,1)}
 joints[1].shown=-1;range.setAttribute('aria-label','瓦片铺展进度');queue();
}
select.add(new Option('瓦片分离近景','tiles'));
select.onchange=()=>select.value==='tiles'?inspectTiles():select.value==='walk'?resetWalk():inspect(+select.value-1);
go.onclick=()=>{
 if(!walking||travel===total)resetWalk();
 auto=!auto;go.textContent=auto?'暂停步行':'自动步行';queue();
};
document.querySelector('#play').onclick=()=>{
 if(walking){resetWalk();auto=true;go.textContent='暂停步行'}
 else{inspection=0;replay=performance.now()}
 queue();
};
unroof.onclick=()=>{cutaway=!cutaway;unroof.setAttribute('aria-pressed',String(cutaway));queue()};
range.oninput=()=>{
 const v=range.value/1000;
 if(walking){
  travel=v*total;auto=false;go.textContent='自动步行';locate();
  // Seek directly to a point on the route, with prior sections already erected.
  for(const s of joints){s.started=foot.z<=s.z+460;s.open=foot.z<s.z+160?1:0}
 }else{replay=null;inspection=v}
 queue();
};
const keys=new Set();
function direction(){return Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'))}
onkeydown=e=>{
 const k=e.key.toLowerCase();if(!walking||!['w','s','arrowup','arrowdown'].includes(k)||e.target.matches('select,input'))return;
 e.preventDefault();keys.add(k);held=direction();auto=false;go.textContent='自动步行';queue();
};
onkeyup=e=>{keys.delete(e.key.toLowerCase());held=direction();queue()};
onblur=()=>{keys.clear();held=0;auto=false;if(walking)go.textContent='自动步行'};
const canvas=renderer.domElement;let previous=null;
canvas.onpointerdown=e=>{canvas.focus();previous=e.clientX;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(previous===null)return;yaw-=(e.clientX-previous)*.005;previous=e.clientX;queue()};
canvas.onpointerup=canvas.onpointercancel=()=>previous=null;
canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom+e.deltaY*.0007,.68,1.4);queue()};
T.DefaultLoadingManager.onLoad=queue;
function resize(){renderer.setSize(innerWidth,innerHeight);queue()}onresize=resize;resize();inspectTiles();
