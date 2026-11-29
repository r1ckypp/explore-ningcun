import * as T from '../../../dist/three.module.js';
import {uncutDragonPaper} from '../../../dist/life.js';

const titles={cut:'刻纸龙身',theatre:'街角布袋戏'};
const places={cut:'庙前广场东北侧',theatre:'庙前街西口'};
const patterns=['柳叶鳞','月牙鳞'];
const beats=[
 ['挑偶出场','向上提红衣偶，让它从台沿探头。'],
 ['回身应答','向左带动青衣偶，让它转身应门。'],
 ['同台作揖','向下压红衣偶，青衣偶会跟着还礼。']
];
export function streetHandcrafts(dialog,scene,layers,dragon,theatre,leave,reduced){
 const find=s=>dialog.querySelector(s),grip=find('.handcraft-grip'),target=find('.handcraft-target');
 const title=find('h3'),hint=find('[role=status]'),actions=find('.handcraft-actions');
 const camera=new T.OrthographicCamera(),focus=new T.Vector3(),v=new T.Vector3();
 const parts=dragon.userData.procession,part=parts[4],original=parts.map(p=>p.piece.material);
 const blank=uncutDragonPaper(),canvas=document.createElement('canvas');canvas.width=512;canvas.height=432;
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const material=part.piece.material.clone();material.map=texture;
 let game,stage,step,progress,pattern,drag,trail,elapsed=0,scale=1;
 function panel(heading,text,buttons=[]){
  title.textContent=heading;hint.textContent=text;actions.replaceChildren();
  for(const [label,fn] of buttons){const b=document.createElement('button');b.textContent=label;b.onclick=fn;actions.append(b)}
  grip.hidden=target.hidden=stage!=='play';
  if(!grip.hidden)grip.focus();else actions.firstElementChild?.focus();
 }
 function arrange(full){
  for(const [i,p] of parts.entries()){
   p.pivot.visible=p.dancer.visible=full||i===4;
   p.piece.material=full&&i>0&&i<8?material:i===4?material:original[i];
  }
 }
 function path(i){
  const x=18+34*i,y=57-6*Math.sin(i*1.5),curve=new T.CurvePath();
  const a=new T.Vector2(x,y),b=new T.Vector2(x+23,y-5);
  curve.add(new T.QuadraticBezierCurve(a,new T.Vector2(x+8,y-(pattern?20:15)),b));
  curve.add(new T.QuadraticBezierCurve(b,new T.Vector2(x+13,y+(pattern?-10:7)),a));
  return curve.getSpacedPoints(32);
 }
 function drawPaper(){
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,512,432);ctx.drawImage(blank,0,0,512,432);
  ctx.save();ctx.scale(4,4);
  for(let i=0;i<3;i++){
   if(i>step)break;
   const pts=path(i);
   function line(n){ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let j=1;j<=n;j++)ctx.lineTo(pts[j].x,pts[j].y)}
   if(i<step){ctx.globalCompositeOperation='destination-out';line(32);ctx.fill();ctx.globalCompositeOperation='source-over'}
   else{line(32);ctx.strokeStyle='#f7d98b';ctx.lineWidth=.9;ctx.setLineDash([1.6,1.3]);ctx.stroke();ctx.setLineDash([]);
    line(progress);ctx.strokeStyle='#542d26';ctx.lineWidth=1.4;ctx.stroke()}
  }
  ctx.restore();texture.needsUpdate=true;
 }
 function pose(beat,t){
  const [red,blue]=theatre.puppets;
  const lift=beat===0?t:1,turn=beat<1?0:beat===1?t:1,bow=beat===2?t:0;
  red.position.set(-.43+.11*lift,.64+.55*lift-.14*bow,.025);red.rotation.z=-.14*lift-.48*bow;
  blue.position.set(.44-.20*turn,1.18-.11*bow,.02);blue.rotation.y=Math.PI*(.07+.78*turn);blue.rotation.z=.44*bow;
 }
 function start(){
  step=progress=elapsed=0;drag=null;stage='intro';
  if(game==='cut'){
   arrange(false);drawPaper();panel('选一道龙鳞纹样','在红纸上沿纹线走一圈，刻掉的地方会透光。',patterns.map((name,i)=>[name,()=>{pattern=i;play()}]));
  }else{pose(0,0);panel('演一折《庙会上相逢》','红衣偶来赴会，青衣偶在台口等它。你来操偶，让两人见上一面。',[['开戏',play]])}
 }
 function play(){
  stage='play';progress=0;
  if(game==='cut'){trail=path(step);drawPaper();panel(patterns[pattern]+' · 第 '+(step+1)+' 道','按住刀口的亮圈，沿虚线追着小点刻一圈。松手可以续刻。')}
  else{pose(step,0);panel(beats[step][0],beats[step][1])}
  grip.setAttribute('aria-label',game==='cut'?'沿纹线刻纸；键盘可用右方向键':'操纵手偶；可用方向键');
  projectControls();
 }
 function advance(){
  step++;drag=null;elapsed=0;
  if(game==='cut')drawPaper();
  if(step===3){stage='result';if(game==='cut')arrange(true);
   panel(game==='cut'?patterns[pattern]+' · 龙身见光':'谢幕 · 庙会上相逢',game==='cut'?'你刻出的三道透空纹样已经排上整条龙身。':'你刚演的探头、回身、作揖，连起来就是这场相逢。',[[game==='cut'?'再刻一条':'再演一回',start]]);
  }else if(game==='theatre'){stage='reply';panel(step===1?'红衣偶：「赶得上庙会吗？」':'青衣偶：「赶得上，一道走！」','',[['接下一招',play]])}
  else play();
 }
 function paperPoint(p){
  return part.piece.localToWorld(v.set((p.x/128-.5)*.91,(1-p.y/108)*.69,.04));
 }
 function actorPoint(t){
  const coords=[[-.43,.83,-.32,1.42],[.53,1.27,-.06,1.27],[-.32,1.37,-.32,1.01]][step];
  return theatre.group.localToWorld(v.set(coords[0]+(coords[2]-coords[0])*t,coords[1]+(coords[3]-coords[1])*t,.18));
 }
 function screen(world){const p=world.project(camera);return {x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2}}
 function mark(el,p){el.style.left=p.x+'px';el.style.top=p.y+'px'}
 function projectControls(){
  if(stage!=='play')return;
  if(game==='cut'){mark(grip,screen(paperPoint(trail[progress])));mark(target,screen(paperPoint(trail[Math.min(32,progress+4)])))}
  else{mark(grip,screen(actorPoint(progress)));mark(target,screen(actorPoint(1)))}
 }
 grip.onpointerdown=e=>{
  if(stage!=='play'||drag)return;e.preventDefault();grip.focus();grip.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,progress};
 };
 function move(e){
  if(!drag||drag.id!==e.pointerId||stage!=='play')return;
  if(game==='cut'){
   let best=progress,nearest=Infinity;
   for(let j=progress+1;j<=Math.min(32,progress+5);j++){const p=screen(paperPoint(trail[j])),d=Math.hypot(e.clientX-p.x,e.clientY-p.y);
    if(d<nearest&&d<Math.max(13,scale*.035)){nearest=d;best=j}}
   if(best===progress)return;progress=best;drawPaper();if(progress===32)advance();
  }else{
   const a=screen(actorPoint(0)),b=screen(actorPoint(1)),dx=b.x-a.x,dy=b.y-a.y;
   progress=T.MathUtils.clamp(drag.progress+((e.clientX-drag.x)*dx+(e.clientY-drag.y)*dy)/(dx*dx+dy*dy),0,1);
   pose(step,progress);if(progress>=.96)advance();
  }
  projectControls();
 }
 grip.onpointermove=move;grip.onpointerup=e=>{move(e);drag=null};grip.onlostpointercapture=()=>{drag=null};
 grip.onkeydown=e=>{
  if(stage!=='play'||e.key!==(game==='cut'?'ArrowRight':['ArrowUp','ArrowLeft','ArrowDown'][step]))return;
  e.preventDefault();if(game==='cut'){progress=Math.min(32,progress+4);drawPaper();if(progress===32)advance()}
  else{progress=Math.min(1,progress+.25);pose(step,progress);if(progress===1)advance()}projectControls();
 };
 function frame(renderer,dt){
  elapsed+=dt;const cutting=game==='cut',full=cutting&&stage==='result',aspect=innerWidth/innerHeight;
  const rig=cutting?dragon:theatre.group;
  if(cutting&&!full){part.piece.localToWorld(focus.set(0,.34,.03))}
  else rig.localToWorld(focus.set(0,cutting?1.1:.95,0));
  const half=Math.max(cutting?(full?3.6:1.3):4.3,(cutting?(full?12:1.68):5.9)/aspect);
  focus.y-=half*.12;scale=innerHeight/(2*half)*3.2;
  camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.near=.1;camera.far=85;
  camera.position.copy(focus);camera.position.z+=40;camera.position.y+=cutting?13:10;camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  if(stage==='result'&&!reduced){
   if(cutting)parts.forEach((p,i)=>{p.pivot.position.y=.055*Math.sin(elapsed*2-i*.64)});
   else pose(2,.5+.5*Math.cos(Math.min(elapsed,1.6)*Math.PI/1.6));
  }
  projectControls();renderer.setRenderTarget(null);renderer.render(scene,camera);
 }
 find('.bamboo-exit').onclick=()=>dialog.close();
 dialog.onclose=()=>{drag=null;parts.forEach((p,i)=>{p.pivot.position.y=0;p.pivot.visible=p.dancer.visible=i===4;p.piece.material=original[i]});theatre.update(2);document.body.classList.remove('handcrafting');leave()};
 return {get active(){return dialog.open},frame,open(key){game=key;pattern=0;camera.layers.set(1);camera.layers.enable(layers[key]);
   find('small').textContent=places[key]+' · 庙会';find('h2').textContent=titles[key];document.body.classList.add('handcrafting');dialog.showModal();start()},
  nearby(x,z){for(const [key,rig] of [['cut',dragon],['theatre',theatre.group]])if(Math.hypot(x-rig.position.x,z-rig.position.z)<9)return key;return null},titles};
}
