import * as T from '../../../dist/three.module.js';
import {person,prop} from '../../../dist/life.js';
import {courtCenter,performanceCourt} from '../庙前石坪.js';
import splittingPhoto from '../../../美术素材/竹编/破篾.webp';

const crossings=[-.8,0,.8];
const start=-1.26,edge=1.16,end=1.43,rows=3;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const names={open:'疏斜纹',cross:'密交叉纹'};
function stroke(g,points,color,width){
 g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function lattice(g,x,y,w,h,pattern){
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 const gap=pattern==='open'?34:20;
 for(let i=-h;i<w+h;i+=gap){
  stroke(g,[[x+i,y+h],[x+i+h,y]],'#965e30',4);
  if(pattern==='cross')stroke(g,[[x+i,y],[x+i+h,y+h]],'#b67b3e',3);
 }
 g.restore();
}
function buildLamp(){
 const lamp=new T.Group();
 const mat=(color)=>new T.MeshLambertMaterial({color,side:T.DoubleSide});
 const cane=mat('#9b6531'),trim=mat('#854622'),silk=mat('#e7b775'),strand=mat('#ffe1a1');
 function mesh(geometry,material){const m=new T.Mesh(geometry,material);lamp.add(m);return m}
 const paper=document.createElement('canvas');paper.width=384;paper.height=128;
 const paint=paper.getContext('2d'),wash=paint.createLinearGradient(0,0,0,128);
 wash.addColorStop(0,'#ae6d3e');wash.addColorStop(.27,'#ffe2aa');wash.addColorStop(.54,'#fff1bd');wash.addColorStop(1,'#ca8947');
 paint.fillStyle=wash;paint.fillRect(0,0,384,128);
 for(let x=0;x<384;x+=3){paint.fillStyle='rgba(113,69,31,.075)';paint.fillRect(x,0,1,128)}
 silk.map=new T.CanvasTexture(paper);silk.map.colorSpace=T.SRGBColorSpace;silk.emissiveMap=silk.map;
 const profile=[[1.08,-1.25],[1.36,-.78],[1.43,-.53],[1.43,.53],[1.36,.78],[1.08,1.25]];
 const core=mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),64),silk);
 const cap=mesh(new T.CylinderGeometry(1.13,1.13,.06,64),trim);cap.position.y=1.25;
 const inset=mesh(new T.CylinderGeometry(.96,.96,.035,64),mat('#7f5231'));inset.position.y=1.291;
 const radius=1.58;
 function point(a,y,r=radius){return new T.Vector3(Math.sin(a)*r,y,Math.cos(a)*r)}
 function rod(a,b,width,material){
  const d=b.clone().sub(a),m=mesh(new T.CylinderGeometry(width,width,d.length(),8),material);
  m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
 }
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;rod(point(a,-.68),point(a,.68),.062,cane);
 }
 const samples={};
 for(const key of Object.keys(names)){
  const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');
  g.fillStyle='#e4b574';g.fillRect(0,0,512,96);lattice(g,0,0,512,96,key);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  samples[key]=new T.MeshLambertMaterial({map:tex});
 }
 const panels=[];
 for(const side of [-1,1]){
  const panel=mesh(new T.CylinderGeometry(side>0?1.16:1.58,side>0?1.58:1.16,.6,48,1,true),samples.open);
  panel.position.y=side*.98;panels.push(panel);
  for(const [level,r] of [[.68,1.58],[1.28,1.16]]){
   const hoop=mesh(new T.TorusGeometry(r,.055,8,64),trim);hoop.rotation.x=Math.PI/2;hoop.position.y=level*side;
  }
 }
 for(const side of [-1,1])rod(new T.Vector3(side*.65,1.27,0),new T.Vector3(0,1.97,0),.036,trim);
 const seal=document.createElement('canvas');seal.width=seal.height=256;const ink=seal.getContext('2d');
 ink.fillStyle='#a43025';ink.fillRect(0,0,256,256);
 ink.strokeStyle='#e5bb6c';ink.lineWidth=3;ink.strokeRect(10,10,236,236);
 ink.fillStyle='#fff0b1';ink.textAlign='center';ink.textBaseline='middle';ink.font='bold 175px "Songti SC",serif';ink.fillText('福',128,134);
 const labelTex=new T.CanvasTexture(seal);labelTex.colorSpace=T.SRGBColorSpace;
 // The paper follows the front arc outside the ribs and the raised handwoven strands.
 const paperRadius=1.77,arc=.60;
 const patch=new T.CylinderGeometry(paperRadius,paperRadius,1.02,24,1,true,-arc/2,arc);
 patch.translate(0,0,-paperRadius);
 const label=mesh(patch,new T.MeshBasicMaterial({map:labelTex,side:T.DoubleSide}));
 const sealSpot=new T.Vector3(0,0,paperRadius);
 const bands=[];const steps=80;
 for(let i=0;i<rows;i++){
  const geometry=new T.BufferGeometry(),coords=new Float32Array((steps+1)*6),indices=[];
  for(let k=0;k<steps;k++){const j=k*2;indices.push(j,j+1,j+2,j+2,j+1,j+3)}
  geometry.setAttribute('position',new T.BufferAttribute(coords,3));geometry.setIndex(indices);
  const band=mesh(geometry,strand);band.frustumCulled=false;bands.push(band);
 }
 function strandPoint(row,a,pull){
  const wave=Math.cos(a*4)*(row%2===0?-1:1);
  const loose=.24*wave+.12;
  const p=point(a,-.40+row*.34+loose*(1-pull));
  p.z+=wave*.15;
  return p;
 }
 function weave(row,a,pull,bend=0){
  const band=bands[row],attr=band.geometry.attributes.position;
  for(let i=0;i<=steps;i++){
   const t=start+(a-start)*i/steps,p=strandPoint(row,t,pull);
   p.y+=bend*clamp(1-(a-t)/.52,0,1);
   attr.setXYZ(i*2,p.x,p.y-.057,p.z);attr.setXYZ(i*2+1,p.x,p.y+.057,p.z);
  }
  attr.needsUpdate=true;band.geometry.computeVertexNormals();band.visible=true;
 }
 const tail=mesh(new T.BoxGeometry(1,.11,.032),strand);tail.visible=false;
 function pullTail(row,t){
  tail.visible=t>0;
  const a=strandPoint(row,edge+(end-edge)*t,t),width=.44*t;
  tail.scale.x=width;tail.position.copy(a);tail.position.x+=width/2;
 }
 // Cache the finished basketry once. Each draw range advances along one physical strip.
 const finishing=[];
 function ribbon(points,width,material,kind,delay){
  const vertices=[],indices=[];
  for(const [i,p] of points.entries()){
   vertices.push(p.x,p.y-width/2,p.z,p.x,p.y+width/2,p.z);
   if(i){const j=i*2;indices.push(j-2,j,j-1,j-1,j,j+1)}
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);
  geometry.computeVertexNormals();geometry.setDrawRange(0,0);
  finishing.push({strip:mesh(geometry,material),segments:points.length-1,kind,delay});
 }
 const honey=mat('#e0ad65'),amber=mat('#b5783f');
 for(const level of [-.58,-.24,.11,.46,.59]){
  const points=Array.from({length:113},(_,i)=>{
   const a=end+2*Math.PI*i/112;
   return point(a,level,radius+.058*Math.cos(8*a+level*12));
  });
  ribbon(points,.043,honey,'both',.10+(level+.58)*.32);
 }
 for(let row=0;row<rows;row++){
  const rest=Array.from({length:81},(_,i)=>strandPoint(row,end+(start+2*Math.PI-end)*i/80,1));
  ribbon(rest,.114,strand,'both',row*.04);
 }
 for(const direction of [1,-1]){
  for(let n=0;n<32;n++){
   const points=[];
   for(let j=0;j<=28;j++){
    const t=j/28,a=n*Math.PI/16+direction*(t-.5)*.88;
    const r=radius+.015+direction*.035*Math.cos(32*(t-.5)*.88);
    points.push(point(a,-.68+t*1.36,r));
   }
   const kind=direction<0?'cross':n%2?'cross':'both';
   ribbon(points,.067,direction>0?honey:amber,kind,.12+.52*((n+8)%32)/32);
  }
 }
 const pendant=new T.Group();lamp.add(pendant);pendant.position.y=-1.28;
 const red=mat('#a33324'),gold=mat('#d6a04e');
 for(const [r1,r2,h,y,m] of [[.032,.032,.19,-.095,red],[.09,.11,.12,-.23,gold],[.08,.15,.48,-.52,red]]){
  const part=new T.Mesh(new T.CylinderGeometry(r1,r2,h,12),m);part.position.y=y;pendant.add(part);
 }
 function finish(t,pattern){
  for(const {strip,segments,kind,delay} of finishing){
   const progress=clamp((t-delay)/.33,0,1);
   strip.visible=t>0&&(kind==='both'||kind===pattern);
   strip.geometry.setDrawRange(0,Math.floor(segments*progress)*6);
  }
 }
 return {lamp,point:strandPoint,weave,pullTail,finish,pendant,label,sealSpot,reset(pattern){label.visible=false;finish(0,pattern);pendant.visible=false;lamp.rotation.y=0;tail.visible=false;bands.forEach(b=>b.visible=false);panels.forEach(p=>p.material=samples[pattern]);core.material.emissive.setHex(0);panels.forEach(p=>p.material.emissive.setHex(0))},light(amount=1){
  for(const paper of [core,...panels]){
   paper.material.emissive.setHex(0xffb457);
   paper.material.emissiveMap=paper.material.map;
   paper.material.emissiveIntensity=1.5*amount;
  }
 }};
}
export function carriedLantern(avatar){
 let model,daylight=1;
 function equip(pattern){
  if(!model){
   model=buildLamp();avatar.add(model.lamp);
   model.lamp.scale.setScalar(.095);model.lamp.position.set(.23,.23,.12);
  }
  model.reset(pattern);model.finish(1,pattern);
  for(let row=0;row<rows;row++)model.weave(row,end,1);
  model.label.position.copy(model.sealSpot);model.label.visible=model.pendant.visible=true;
  model.light(1-daylight);
 }
 return {equip,setDaylight(value){daylight=value;model?.light(1-value)}};
}
export function bambooGame(dialog,scene,height,blocks,leave,reduced,onComplete,isDaytime){
 const find=s=>dialog.querySelector(s),floor=find('.bamboo-floor'),tip=find('.bamboo-tip'),guide=find('.bamboo-guide'),station=find('.bamboo-station');
 const exit=find('.bamboo-exit'),exitLabel=exit.textContent;
 const title=find('h3'),hint=find('[role=status]'),next=find('.bamboo-next');

 const xs=[courtCenter.x-7,courtCenter.x,courtCenter.x+7],z=performanceCourt.south+8,base=height(xs[1],z),actor=person('visitor',37);
 const stall=new T.Group();scene.add(stall);
 actor.scale.setScalar(4);stall.add(actor);actor.visible=false;
 const benchY=height(xs[1],z)+4.51,rackY=height(xs[2],z);
 for(const [i,x] of xs.entries()){
  const stand=new T.Group();stand.position.set(x,height(x,z),z);stall.add(stand);
  const wood=new T.MeshLambertMaterial({color:0xaa7950});
  function box(w,h,d,px,py,pz){const m=new T.Mesh(new T.BoxGeometry(w,h,d),wood);m.position.set(px,py,pz);stand.add(m)}
  if(i===2){box(.34,8,.4,1.9,4,0);box(2.6,.32,.4,.8,7.85,0);box(.12,.45,.12,0,7.56,0)}
  else{
   box(5.6,.45,3.6,0,3,0);
   for(const sx of [-2.35,2.35])for(const sz of [-1.4,1.4])box(.34,3,.34,sx,1.5,sz);
   if(!i){const sample=prop('lantern',1);sample.scale.setScalar(1.8);sample.position.y=3.22;stand.add(sample)}
  }
  blocks.push([x,z,3,2]);
 }
 let model,lamp;
 function prepareLamp(){
  if(model)return;
  model=buildLamp();lamp=model.lamp;stall.add(lamp);lamp.traverse(o=>o.layers.enable(14));table();
 }
 stall.traverse(o=>o.layers.enable(14));
 const camera=new T.OrthographicCamera(),ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),-base);
 const keys=new Set(),aim=new T.Vector3(),world=new T.Vector3(),scratch=new T.Vector3(),dest=new T.Vector3();
 camera.layers.set(1);camera.layers.enable(14);
 let finishTime=0;
 let phase,pattern,row,angle,pull,gate,lift,drag=null,walking=false,bend=0,half=8,pitch=.6,time=0;
 function show(stage,heading,message,action=''){
  exit.textContent=stage==='lit'?'再编一盏':exitLabel;
  stick?.release();phase=stage;title.textContent=heading;hint.textContent=message;next.textContent=action;next.hidden=!action;
  find('.bamboo-samples').hidden=stage!=='pick';find('figure').hidden=find('.bamboo-dismiss').hidden=stage!=='lesson';
  tip.hidden=!['thread','tight','hang','seal'].includes(stage);guide.hidden=tip.hidden;station.hidden=!travelling();
  station.textContent=stage==='toBench'?'编灯案':'灯架';
  tip.dataset.tool=stage;
  tip.setAttribute('aria-label',stage==='seal'?'拿起红纸贴福字':stage==='hang'?'拖动灯耳向上挂灯':'拖动竹丝末端');
  keys.clear();
 }
 function travelling(){return phase==='toBench'||phase==='toRack'}
 function table(){lamp.scale.setScalar(1);lamp.position.set(xs[1],benchY,z)}
 function reset(){
  walking=false;drag=null;row=gate=pull=lift=0;angle=start;pattern='open';half=8;pitch=.6;
  actor.position.set(xs[0],height(xs[0],z+3),z+3);actor.visible=true;
  aim.set(xs[1],base+3,z+1);model.reset(pattern);table();
  show('pick','选灯腰纹样','挑一件灯样，走到编灯案为它编上三道横丝。');
 }
 function beginRow(){
  angle=start;bend=pull=gate=0;model.pullTail(row,0);model.weave(row,angle+.02,0);
  show('thread','穿竹丝 · 第 '+(row+1)+' / '+rows+' 根',row===1?'这一根换面穿，压住上一行让开的竖篾。':'捏住丝头，依次拖到「篾前」「篾后」标记下方。');
  tip.focus();
 }
 find('.bamboo-dismiss').onclick=beginRow;
 for(const b of dialog.querySelectorAll('[data-weave]')){
  const key=b.dataset.weave,c=b.querySelector('canvas'),ctx=c.getContext('2d');
  ctx.fillStyle='#ffe2a0';ctx.fillRect(0,0,c.width,c.height);lattice(ctx,0,0,c.width,c.height,key);
  b.onclick=()=>{pattern=key;model.reset(key);show('toBench',names[key]+' · 去编灯案',stick?'长按空地拖动去案前，也可以点工位牌。':'点地面、工位牌或用方向键走到案前。');floor.focus()};
 }
 next.onclick=()=>{if(phase==='lesson')beginRow();else if(phase==='sealed'){show('toRack','带福灯去灯架','走到右侧灯架，把福灯挂起来。');floor.focus()}else if(phase==='lit')dialog.close()};
 const stick=typeof NINGCUN_TOUCH==='undefined'?null:NINGCUN_TOUCH.craftStick(floor,()=>travelling(),()=>{walking=false});
 function goalIndex(){return phase==='toRack'?2:1}
 function stepTo(x,pz){dest.set(clamp(x,xs[0]-2,xs[2]+2),0,clamp(pz,z+2.8,z+6.8));walking=true;floor.focus()}
 station.onclick=()=>stepTo(xs[goalIndex()],z+3.3);
 floor.onpointerdown=e=>{
  if(!travelling()||e.target!==floor)return;
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
  if(ray.ray.intersectPlane(ground,world))stepTo(world.x,world.z);
 };
 function moveActor(dt){
  const dx=(stick?.x||0)+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
  const dz=(stick?.z||0)+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
  const p=actor.position;
  if(dx||dz){walking=false;const k=dt*8/Math.max(1,Math.hypot(dx,dz));p.x=clamp(p.x+k*dx,xs[0]-2,xs[2]+2);p.z=clamp(p.z+k*dz,z+2.8,z+6.8)}
  else if(walking){const x=dest.x-p.x,y=dest.z-p.z,d=Math.hypot(x,y);
   if(d<dt*8){p.x=dest.x;p.z=dest.z;walking=false}else{p.x+=x*dt*8/d;p.z+=y*dt*8/d}}
  p.y=height(p.x,p.z)+(!reduced&&(dx||dz||walking)?.14*Math.abs(Math.sin(time*12)):0);
  const idx=goalIndex();if(Math.hypot(xs[idx]-p.x,z+3.3-p.z)>1.15)return;
  walking=false;
  if(idx===1){find('figure img').src=splittingPhoto;table();show('lesson','一根竹丝从哪里来？','匠人将竹材剖成细篾。案上的灯腰留了三行空位，先穿一行，再从相反的一面穿下一行。','拿起竹丝');next.focus()}
  else{lamp.scale.setScalar(1);lamp.position.set(xs[2],rackY+3.55,z);show('hang','把福灯挂上灯架','按住灯耳，向上提到挂钩。');tip.focus()}
 }
 function projected(v){
  const p=v.project(camera);return {x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2};
 }
 function place(el,v){const p=projected(v);el.style.left=p.x+'px';el.style.top=p.y+'px';return p}
 function threadPoint(a,t=pull){return lamp.localToWorld(model.point(row,a,t))}
 function tag(){return (gate+row)%2===0?'前':'后'}
 function updateTools(){
  if(!station.hidden)place(station,world.set(xs[goalIndex()],base+(goalIndex()===2?8.4:6.8),z));
  if(tip.hidden)return;
  if(phase==='seal'){
   place(tip,lamp.localToWorld(world.copy(model.label.position)));
   guide.textContent='贴在灯腰正中';place(guide,lamp.localToWorld(world.copy(model.sealSpot)));return;
  }
  if(phase==='hang'){
   place(tip,lamp.localToWorld(world.set(0,1.97,0)));guide.textContent='挂钩';place(guide,world.set(xs[2],rackY+7.38,z));return;
  }
  const pt=tipWorld();place(tip,pt);
  const target=phase==='tight'?end:crossings[gate]??edge;
  guide.textContent=phase==='tight'?'向右收紧 →':gate<3?'第'+(gate+1)+'根 · 篾'+tag():'穿出 →';
  const dest=threadPoint(target,phase==='tight'?1:0);if(phase==='tight')dest.x+=.44;
  place(guide,dest);
 }
 function weaveTo(a,offset=0){
  bend=offset;
  angle=clamp(a,start,edge);gate=crossings.filter(v=>angle>=v).length;model.weave(row,angle,pull,bend);
  if(angle>=edge-.01){angle=edge;bend=0;model.weave(row,edge,0);show('tight','收紧 · 第 '+(row+1)+' / '+rows+' 根','继续向右拉，让弯着的竹丝贴进这一行。')}
 }
 function tighten(t){
  pull=clamp(t,0,1);model.pullTail(row,pull);model.weave(row,edge+(end-edge)*pull,pull);
  if(pull<.99)return;
  model.weave(row,end,1);model.pullTail(row,0);row++;drag=null;
  if(row<rows)beginRow();
  else{finishTime=0;show('finish','竹丝绕成灯衣','你编的三道横丝留在灯腰上，余下的竹丝正沿着纹样合拢。');floor.focus()}
 }
 function hang(t){
  lift=clamp(t,0,1);lamp.position.y=rackY+3.55+lift*1.87;
  if(lift>=.99){onComplete(pattern);model.light();drag=null;show('lit',names[pattern]+' · 福灯亮了',isDaytime()?'摊主说：「入了夜，你编的这三道纹就透亮了。」':'灯腰上的三道竹纹透着光，提上它去街上走走吧。','提灯回街上');next.focus()}
 }
 // Measure drag distances from the scene projection so the same gesture fits a narrow screen.
 tip.onpointerdown=e=>{
  if(drag)return;e.preventDefault();tip.focus();tip.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,lastX:e.clientX,lastY:e.clientY,threadY:projected(tipWorld()).y};
 };
 function stickSeal(){
  model.label.position.copy(model.sealSpot);model.pendant.visible=true;drag=null;
  show('sealed','福字贴好了','带上这盏福灯，走到右侧灯架。','拿起福灯');next.focus();
 }
 function tipWorld(){
  if(phase==='seal')return lamp.localToWorld(model.label.position.clone());
  if(phase==='hang')return lamp.localToWorld(new T.Vector3(0,1.97,0));
  const p=threadPoint(phase==='tight'?edge+(end-edge)*pull:angle);
  p.x+=phase==='tight'?pull*.44:0;p.y+=bend;return p;
 }
 function dragMove(e){
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;drag.lastX=e.clientX;drag.lastY=e.clientY;
  if(phase==='seal'){
   const scale=2*half/innerHeight;
   const p=model.label.position;
   p.x=clamp(p.x+dx*scale,-2.15,2.15);
   p.y=clamp(p.y-dy*scale/Math.cos(pitch),-.85,1.05);
  }else if(phase==='thread'){
   const px=projected(threadPoint(angle)).x+dx;
   let lo=start,hi=edge;for(let i=0;i<12;i++){const mid=(lo+hi)/2;if(projected(threadPoint(mid)).x<px)lo=mid;else hi=mid}
   drag.threadY+=dy;
   let requested=(lo+hi)/2;
   for(let i=gate;i<crossings.length&&requested>=crossings[i];i++){
    const targetY=projected(threadPoint(crossings[i],0)).y;
    const tolerance=Math.max(16,.25*innerHeight/(2*half));
    if(Math.abs(drag.threadY-targetY)>tolerance){requested=crossings[i]-.015;break}
   }
   const natural=projected(threadPoint(requested,0)).y;
   const offset=clamp((natural-drag.threadY)*2*half/(innerHeight*Math.cos(pitch)),-.45,.45);
   weaveTo(requested,offset);
  }else if(phase==='tight'){const span=.56*innerHeight/(2*half);tighten(pull+dx/span)}
  else if(phase==='hang')hang(lift-dy/(1.87*innerHeight/(2*half)*Math.cos(pitch)));
 }
 tip.onpointermove=dragMove;tip.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  dragMove(e);drag=null;
  if(phase==='seal'){
   if(Math.hypot(model.label.position.x,model.label.position.y)<.42)stickSeal();
   else hint.textContent='再把红纸移近灯腰正中，松手贴上。';
  }
 };tip.onlostpointercapture=()=>{drag=null};
 tip.onclick=e=>{if(phase==='seal'&&e.detail===0)stickSeal()};
 dialog.onkeydown=e=>{
  const key=e.key.toLowerCase();if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key))return;
  e.preventDefault();if(travelling())keys.add(key);
  else if(phase==='thread'&&key==='arrowright')weaveTo(angle+.16);
  else if(phase==='tight'&&key==='arrowright')tighten(pull+.18);
  else if(phase==='hang'&&key==='arrowup')hang(lift+.16);
 };
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
 dialog.oncancel=e=>{if(phase==='lesson'){e.preventDefault();beginRow()}};
 exit.onclick=()=>{if(phase==='lit'){reset();find('[data-weave]').focus()}else dialog.close()};
 dialog.onclose=()=>{drag=null;keys.clear();actor.visible=false;model.reset('open');table();document.body.classList.remove('weaving');leave(phase==='lit')};
 function frame(renderer,dt){
  time+=dt;if(travelling())moveActor(dt);
  if(phase==='finish'){
   finishTime+=dt;
   const t=clamp(finishTime/(reduced?.35:2.5),0,1);
   model.finish(t,pattern);
   if(!reduced)lamp.rotation.y=.48*Math.sin(t*Math.PI);
   if(t===1){
    lamp.rotation.y=0;model.label.visible=true;model.label.position.set(-1.89,.32,model.sealSpot.z);
    show('seal','给福灯贴福字','拖住左侧红纸，移到灯腰正中，松手贴上。');tip.focus();
   }
  }
  const work=['thread','tight','lesson','finish','seal','sealed'].includes(phase),atRack=phase==='hang'||phase==='lit';
  if(phase==='toRack'){lamp.position.copy(actor.position).add(world.set(1.48,2,.1));lamp.scale.setScalar(.62)}
  actor.visible=!work&&!atRack;
  const aspect=innerWidth/innerHeight;
  const desiredHalf=work?Math.max(2.45,2.64/aspect):phase==='lit'?Math.max(2.95,2.65/aspect):atRack?Math.max(4.65,3.2/aspect):Math.max(6,10.8/aspect);
  const targetPitch=work?.18:atRack?.40:.68;
  if(work)world.set(xs[1]+.13,benchY-.37,z+1);
  else if(atRack)world.set(xs[2],rackY+(phase==='lit'?4.65:4.75),z);
  else world.set(xs[1],base+2.2,z+2.3);
  const k=drag?0:reduced?1:1-Math.exp(-dt*7);
  half+=(desiredHalf-half)*k;pitch+=(targetPitch-pitch)*k;aim.lerp(world,k);
  camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;
  camera.near=work?36:18;camera.far=95;
  camera.position.copy(aim).add(scratch.set(0,40*Math.sin(pitch),40*Math.cos(pitch)));camera.lookAt(aim);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();lamp.updateMatrixWorld(true);updateTools();
  renderer.setRenderTarget(null);renderer.render(scene,camera);
 }
 if(typeof NINGCUN_TOUCH==='undefined')prepareLamp();
 return {open(){prepareLamp();dialog.showModal();document.body.classList.add('weaving');reset();find('[data-weave]').focus()},get active(){return dialog.open},frame,
  entry:[xs[0],z+4],inReach(x,pz){const distance=Math.hypot(x-xs[0],pz-z);if(distance<64)prepareLamp();return pz>performanceCourt.south&&distance<11}};
}
