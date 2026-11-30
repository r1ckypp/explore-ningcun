import * as T from '../../../dist/three.module.js';
import {person,uncutDragonPaper} from '../../../dist/life.js';

const titles={cut:'刻纸龙身',theatre:'街角布袋戏'};
const places={cut:'庙前广场北侧',theatre:'庙前广场西侧'};
const patterns=['柳叶鳞','月牙鳞'];
// Each gesture leaves the puppets in the opening pose for the next line.
const beats=[
 {title:'探头寻灯',cue:'向上提红衣偶，问问自己的小灯落在哪里。',key:'ArrowUp',speaker:0,line:'我的小灯，怎么不见了？',from:[-.43,.84],to:[-.43,1.40]},
 {title:'回身指路',cue:'向左带青衣偶，转身看看台阶边。',key:'ArrowLeft',speaker:1,line:'看，台阶边有一点亮！',from:[.49,1.30],to:[.10,1.30]},
 {title:'俯身找灯',cue:'向下压红衣偶，低头往台阶边找。',key:'ArrowDown',speaker:0,line:'找着了，卡在这里啦！',from:[-.40,1.40],to:[-.40,1.01]},
 {title:'托起小灯',cue:'向上托住灯底，帮红衣偶把灯提出来。',key:'ArrowUp',speaker:0,line:'还亮着！你也来照照。',from:[-.20,.92],to:[-.20,1.33]},
 {title:'递灯同看',cue:'把小灯向右递到青衣偶手边。',key:'ArrowRight',speaker:1,line:'有了灯，回去的路就亮了。',from:[-.20,1.33],to:[.24,1.33]},
 {title:'作揖道谢',cue:'向下压红衣偶作揖，两人提灯作伴。',key:'ArrowDown',speaker:0,line:'多谢！咱们一道回去。',from:[-.40,1.40],to:[-.40,1.02]}
];
export function streetHandcrafts(dialog,scene,layers,dragon,theatre,blocks,leave,reduced){
 const find=s=>dialog.querySelector(s),grip=find('.handcraft-grip'),target=find('.handcraft-target');
 const title=find('.bamboo-card h3'),hint=find('.bamboo-card [role=status]'),actions=find('.handcraft-actions');
 const camera=new T.OrthographicCamera(),focus=new T.Vector3(),v=new T.Vector3();
 const parts=dragon.userData.procession,part=parts[4],original=parts.map(p=>p.piece.material);
 const blank=uncutDragonPaper(),canvas=document.createElement('canvas');canvas.width=512;canvas.height=432;
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const material=part.piece.material.clone();material.map=texture;
 let game,stage,step,progress,pattern,drag,trail,elapsed=0,scale=1;
 const floor=find('.handcraft-floor'),sign=find('.cut-station'),bubble=find('.puppet-speech'),note=find('.puppet-note'),reading=find('.puppet-reading');
 const cutNote=find('.cut-note');
 for(const [summary,detail] of [[note,reading],[cutNote,find('.cut-reading')]]){
  summary.querySelector('button').onclick=()=>detail.showModal();
  detail.querySelector('button').onclick=()=>detail.close();
 }
 const shop=new T.Group();shop.position.copy(dragon.position);scene.add(shop);
 const visitor=person('visitor',37);visitor.scale.setScalar(3);shop.add(visitor);
 const sheet=part.piece.clone();sheet.material=material;sheet.scale.setScalar(3.2);shop.add(sheet);
 const stations=[[-14,6],[-7,6],[0,0]],stationNames=['纹样摊','刻纸案','龙身架'];
 const wood=new T.MeshLambertMaterial({color:'#ac7950'});
 for(const [x,z] of stations.slice(0,2)){
  blocks.push([shop.position.x+x,shop.position.z+z,2.7,1.9]);
  const table=new T.Group();table.position.set(x,0,z);shop.add(table);
  function box(w,h,d,a,b,c){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),wood);mesh.position.set(a,b,c);table.add(mesh)}
  box(5.4,.3,3.8,0,2.5,0);
  for(const a of [-2.25,2.25])for(const c of [-1.48,1.48])box(.28,2.5,.28,a,1.25,c);
 }
 const previews=[];
 for(const [i,x] of [-15.2,-12.8].entries()){
  const art=document.createElement('canvas');art.width=360;art.height=184;
  const g=art.getContext('2d');g.fillStyle='#b04731';g.fillRect(0,0,360,184);
  g.strokeStyle='#e4ad62';g.lineWidth=2;g.strokeRect(8,8,344,168);
  const pts=path(0,i),bounds=new T.Box2().setFromPoints(pts),center=bounds.getCenter(new T.Vector2());
  const zoom=Math.min(284/(bounds.max.x-bounds.min.x),124/(bounds.max.y-bounds.min.y));
  g.fillStyle='#fbe6ba';g.translate(art.width/2,art.height/2);g.scale(zoom,zoom);g.translate(-center.x,-center.y);
  g.beginPath();for(const [j,p] of pts.entries()){if(j===0)g.moveTo(p.x,p.y);else g.lineTo(p.x,p.y)}g.closePath();g.fill();
  art.setAttribute('aria-hidden','true');previews.push(art);
  const map=new T.CanvasTexture(art);map.colorSpace=T.SRGBColorSpace;
  const swatch=new T.Mesh(new T.PlaneGeometry(2,1.4),new T.MeshBasicMaterial({map,side:T.DoubleSide}));swatch.position.set(x,3.1,6);swatch.rotation.x=-.7;shop.add(swatch);
 }
 shop.traverse(o=>o.layers.enable(layers.cut));visitor.visible=sheet.visible=false;
 const entries={cut:[shop.position.x+stations[0][0],shop.position.z+stations[0][1]+3],theatre:[theatre.group.position.x,theatre.group.position.z+4]};
 function nearby(x,z){
  for(const key of Object.keys(entries)){
   const [sx,sz]=entries[key];if(Math.hypot(x-sx,z-sz)<6)return key;
  }
  if(Math.hypot(x-dragon.position.x,z-dragon.position.z)<6)return 'cut';
  return null;
 }
 const dest=new T.Vector3(),keys=new Set(),ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),-dragon.position.y);
 let stop=0,walking=false,patch=null;
 function walkTo(i){
  stop=i;stage='walk';walking=false;keys.clear();sign.textContent=stationNames[i];visitor.visible=true;
  panel('前往'+stationNames[i],stick?'长按空地拖动行走，也可以点工位牌。':'点工位牌或地面移动，也可用方向键行走。');floor.focus();
 }
 const stick=typeof NINGCUN_TOUCH==='undefined'?null:NINGCUN_TOUCH.craftStick(floor,()=>stage==='walk',()=>{walking=false});
 function go(x,z){dest.set(T.MathUtils.clamp(x,-17,2),0,T.MathUtils.clamp(z,2.8,10));walking=true;floor.focus()}
 sign.onclick=()=>go(stations[stop][0],stations[stop][1]+3);
 floor.onpointerdown=e=>{
  if(stage!=='walk'||e.target!==floor)return;
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
  if(ray.ray.intersectPlane(ground,v)){shop.worldToLocal(v);go(v.x,v.z)}
 };
 dialog.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();if(stage==='walk'&&['arrowright','arrowleft','arrowup','arrowdown','w','a','s','d'].includes(k)){e.preventDefault();keys.add(k)}
 });
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
 function carried(){sheet.rotation.set(-.25,0,.08);sheet.position.copy(visitor.position);sheet.position.x+=1.6;sheet.position.y+=1.3;sheet.scale.setScalar(1.8)}
 function walkFrame(dt){
  const p=visitor.position;
  const dx=(stick?.x||0)+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
  const dz=(stick?.z||0)+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
  if(dx||dz){walking=false;const k=dt*8/Math.max(1,Math.hypot(dx,dz));p.x=T.MathUtils.clamp(p.x+dx*k,-17,2);p.z=T.MathUtils.clamp(p.z+dz*k,2.8,10)}
  else if(walking){const d=p.distanceTo(dest);if(d<=dt*8){p.copy(dest);walking=false}else p.lerp(dest,dt*8/d)}
  if(stop>0)carried();
  const [x,z]=stations[stop];if(Math.hypot(p.x-x,p.z-z-3)>.92)return;
  stick?.release();walking=false;keys.clear();visitor.visible=false;
  if(stop===0){
   stage='pick';panel('选一道龙鳞纹样','左边是柳叶鳞，右边是月牙鳞。拿一张到刻纸案。',patterns.map((name,i)=>[name,()=>{pattern=i;sheet.visible=true;drawPaper();walkTo(1)}]));
  }else if(stop===1){
   sheet.scale.setScalar(3.2);sheet.position.set(-7,2.76,7.2);sheet.rotation.set(-Math.PI/2,0,0);play();
  }else{
   stage='paste';sheet.scale.setScalar(3.2);part.piece.getWorldPosition(v);patch=shop.worldToLocal(v.clone());
   sheet.rotation.copy(part.piece.rotation);sheet.position.copy(patch);sheet.position.x-=2.8;sheet.position.y+=1.5;sheet.position.z+=.18;
   panel('贴上龙身','把红纸拖到龙身中段的空位，松手贴牢。');grip.setAttribute('aria-label','将刻纸贴到龙身');grip.focus();
  }
 }
 function paste(){
  part.piece.material=material;part.piece.visible=true;sheet.visible=false;stage='applied';drag=null;
  panel(patterns[pattern]+' · 已贴牢','中段这片红鳞上，留着你刚刻出的三个透光孔。',[['看整条龙',()=>{stage='result';shop.visible=false;elapsed=0;panel('龙身见光','这片纸随着中段一起起伏。',[['再刻一条',start]])}]]);
 }
 function panel(heading,text,buttons=[]){
  title.textContent=heading;hint.textContent=text;actions.replaceChildren();
  cutNote.hidden=game!=='cut'||!['applied','result'].includes(stage);
  for(const [i,[label,fn]] of buttons.entries()){
   const b=document.createElement('button');b.textContent=label;b.onclick=fn;
   if(stage==='pick')b.prepend(previews[i]);
   actions.append(b);
  }
  grip.hidden=target.hidden=stage!=='play'&&stage!=='paste';sign.hidden=stage!=='walk';bubble.hidden=game!=='theatre'||stage==='intro'||!step;
  if(!grip.hidden)grip.focus();else actions.firstElementChild?.focus();
 }
 function path(i,variant=pattern){
  const x=18+34*i,y=57-6*Math.sin(i*1.5),curve=new T.CurvePath();
  const a=new T.Vector2(x,y),b=new T.Vector2(x+23,y-5);
  curve.add(new T.QuadraticBezierCurve(a,new T.Vector2(x+8,y-(variant?20:15)),b));
  curve.add(new T.QuadraticBezierCurve(b,new T.Vector2(x+13,y+(variant?-10:7)),a));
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
 const {littleLamp}=theatre;
 const redHand=new T.Vector3(),blueHand=new T.Vector3(),reach=new T.Vector3();
 function handPosition(puppet,out){
  puppet.updateMatrix();
  return out.set(.195,-.12,0).applyMatrix4(puppet.matrix);
 }
 function pose(beat,t){
  const [red,blue]=theatre.puppets;
  const amount=i=>beat===i?t:Number(beat>i);
  const lift=amount(0),turn=amount(1),bend=amount(2)-amount(3),raise=amount(3),pass=amount(4),bow=amount(5);
  red.position.set(-.43+.09*lift+.09*bend,.64+.60*lift-.08*bend-.13*bow,.025);
  red.rotation.z=-.14*lift-.33*bend+.16*raise-.15*pass-.48*bow;
  blue.position.set(.44-.16*turn,1.18-.08*bow,.02);blue.rotation.y=Math.PI*(.07+.78*turn);blue.rotation.z=.24*turn-.24*pass+.40*bow;
  littleLamp.visible=beat>2||(beat===2&&t>.45);
  handPosition(red,redHand);handPosition(blue,blueHand);
  reach.subVectors(blueHand,redHand).multiplyScalar(pass*(1-bow));
  red.position.add(reach);redHand.add(reach);
  littleLamp.position.copy(pass>=1?blueHand:redHand);
  littleLamp.position.z+=.009;
 }
 function say(beat){
  const {line,speaker}=beats[beat];
  bubble.textContent=line;bubble.dataset.speaker=String(speaker);bubble.hidden=false;
 }
 function start(){
  step=progress=elapsed=0;drag=null;stage='intro';
  if(game==='cut'){
   parts.forEach(p=>{p.pivot.visible=p.dancer.visible=true;p.pivot.position.y=0});part.piece.visible=false;
   shop.visible=true;sheet.visible=false;visitor.position.set(-16,0,3.8);drawPaper();walkTo(0);
  }else{pose(0,0);panel('演一折《庙会上相逢》','庙会快散了，红衣偶却丢了小灯。操纵两个手偶，帮它们照亮回家的路。',[['开戏',play]])}
 }
 function play(){
  stage='play';progress=0;
  if(game==='cut'){trail=path(step);drawPaper();panel(patterns[pattern]+' · 第 '+(step+1)+' 道','按住刀口的亮圈，沿虚线追着小点刻一圈。松手可以续刻。')}
  else{pose(step,0);panel(beats[step].title,beats[step].cue)}
  grip.setAttribute('aria-label',game==='cut'?'沿纹线刻纸；键盘可用右方向键':'操纵手偶；可用方向键');
  projectControls();
 }
 function advance(){
  step++;drag=null;elapsed=0;
  if(game==='cut')drawPaper();
  if(step===3&&game==='cut'){walkTo(2)}
  else if(game==='theatre'){
   if(step===beats.length){
    stage='result';panel('谢幕 · 提灯同归','灯找回来了。两个伙伴提着同一盏灯，走上回家的路。',[['再演一回',start]]);
   }else play();
   say(step-1);
  }
  else play();
 }
 function paperPoint(p){
  return sheet.localToWorld(v.set((p.x/128-.5)*.91,(1-p.y/108)*.69,.04));
 }
 function actorPoint(t){
  const {from,to}=beats[step];
  return theatre.group.localToWorld(v.set(T.MathUtils.lerp(from[0],to[0],t),T.MathUtils.lerp(from[1],to[1],t),.18));
 }
 function screen(world){const p=world.project(camera);return {x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2}}
 function mark(el,p){el.style.left=p.x+'px';el.style.top=p.y+'px'}
 function projectControls(){
  if(stage==='walk'){const [x,z]=stations[stop];mark(sign,screen(shop.localToWorld(v.set(x,4.8,z))));return}
  if(!bubble.hidden){mark(bubble,screen(theatre.puppets[Number(bubble.dataset.speaker)||0].localToWorld(v.set(0,.45,.06))))}
  if(stage==='paste'){mark(grip,screen(sheet.localToWorld(v.set(0,.34,.03))));mark(target,screen(part.piece.localToWorld(v.set(0,.34,.03))));return}
  if(stage!=='play')return;
  if(game==='cut'){mark(grip,screen(paperPoint(trail[progress])));mark(target,screen(paperPoint(trail[Math.min(32,progress+4)])))}
  else{mark(grip,screen(actorPoint(progress)));mark(target,screen(actorPoint(1)))}
 }
 grip.onpointerdown=e=>{
  if((stage!=='play'&&stage!=='paste')||drag)return;e.preventDefault();grip.focus();grip.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,progress,origin:sheet.position.clone()};
 };
 function move(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(stage==='paste'){sheet.position.x=drag.origin.x+(e.clientX-drag.x)/(scale/3.2);sheet.position.y=drag.origin.y-(e.clientY-drag.y)/(scale/3.2)*1.05;projectControls();return}
  if(stage!=='play')return;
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
 grip.onpointermove=move;grip.onpointerup=e=>{move(e);if(stage==='paste'&&drag?.id===e.pointerId&&Math.hypot(sheet.position.x-patch.x,sheet.position.y-patch.y)<.65)paste();drag=null};grip.onlostpointercapture=()=>{drag=null};
 grip.onclick=e=>{if(stage==='paste'&&e.detail===0)paste()};
 grip.onkeydown=e=>{
  if(stage!=='play'||e.key!==(game==='cut'?'ArrowRight':beats[step].key))return;
  e.preventDefault();if(game==='cut'){progress=Math.min(32,progress+4);drawPaper();if(progress===32)advance()}
  else{progress=Math.min(1,progress+.25);pose(step,progress);if(progress===1)advance()}projectControls();
 };
 function frame(renderer,dt){
  elapsed+=dt;const cutting=game==='cut',full=cutting&&stage==='result',aspect=innerWidth/innerHeight;
  const rig=cutting?dragon:theatre.group;
  let half,pitch=10;
  if(cutting){
   if(stage==='walk')walkFrame(dt);
   if(stage==='play'){sheet.localToWorld(focus.set(0,.34,.03));half=Math.max(1.4,1.7/aspect);pitch=120}
   else if(stage==='walk'||stage==='pick'){shop.localToWorld(focus.set(stage==='pick'?-14:-7,2,5));half=stage==='pick'?Math.max(3.2,3.7/aspect):Math.max(7,12.8/aspect);pitch=36}
   else if(full){dragon.localToWorld(focus.set(0,1.1,0));half=Math.max(3.6,12/aspect);pitch=13}
   else{part.piece.localToWorld(focus.set(stage==='paste'?-.36:0,.5,.03));half=Math.max(2.6,3.85/aspect);pitch=13}
  }else{rig.localToWorld(focus.set(0,.95,0));half=Math.max(4.3,5.9/aspect);if(innerWidth>680)focus.x-=half*aspect*.12}
  focus.y-=half*.12;scale=innerHeight/(2*half)*3.2;
  camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.near=.1;camera.far=170;
  camera.position.copy(focus);camera.position.z+=40;camera.position.y+=pitch;camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  if(stage==='result'&&!reduced){
   if(cutting)parts.forEach((p,i)=>{p.pivot.position.y=.055*Math.sin(elapsed*2-i*.64)});
   else pose(beats.length-1,.55+.45*Math.cos(Math.min(elapsed,1.6)*Math.PI/1.6));
  }
  projectControls();renderer.setRenderTarget(null);renderer.render(scene,camera);
 }
 find('.bamboo-exit').onclick=()=>dialog.close();
 dialog.onclose=()=>{drag=null;keys.clear();walking=false;shop.visible=true;visitor.visible=sheet.visible=false;part.piece.visible=true;parts.forEach((p,i)=>{p.pivot.position.y=0;p.pivot.visible=p.dancer.visible=i===4;p.piece.material=original[i]});littleLamp.visible=false;theatre.update(2);document.body.classList.remove('handcrafting');leave()};
 return {get active(){return dialog.open},frame,open(key){game=key;note.hidden=key!=='theatre';pattern=0;camera.layers.set(1);camera.layers.enable(layers[key]);
   find('small').textContent=places[key]+' · 庙会';find('h2').textContent=titles[key];document.body.classList.add('handcrafting');dialog.showModal();start()},
  entries,nearby,titles,showStalls(visible){shop.visible=dragon.visible=theatre.group.visible=visible}};
}
