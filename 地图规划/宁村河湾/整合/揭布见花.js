import * as T from '../../../dist/three.module.js';
import {person} from '../../../dist/life.js';
import {quiltPrint} from '../../../dist/fair-crafts.js';

import pickPhoto from '../../../美术素材/蓝夹缬实拍/花板.webp';
import alignPhoto from '../../../美术素材/蓝夹缬实拍/夹布.webp';
import dyePhoto from '../../../美术素材/蓝夹缬实拍/出缸.webp';
import revealPhoto from '../../../美术素材/蓝夹缬实拍/展布.webp';

const tones=['#f1e6c9','#749bab','#456f88','#244c68'];
const names={opera:'戏曲人物',birds:'花鸟双栖'};
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));

function birdPrint(g){
 const cream='#f0e4c5',blue='#234d65';
 g.fillStyle=blue;g.fillRect(0,0,512,272);g.strokeStyle=cream;
 for(const d of [8,14,24]){g.lineWidth=d===14?2:4;g.strokeRect(d,d,512-2*d,272-2*d)}
 for(let side=0;side<2;side++){
  g.save();if(side){g.translate(512,0);g.scale(-1,1)}
  g.fillStyle=cream;g.strokeStyle=cream;g.lineWidth=4;
  g.stroke(new Path2D('M42 218 Q133 197 221 126 M107 195 Q86 170 65 162 M174 159 Q169 124 181 103'));
  g.fill(new Path2D('M146 164 Q120 171 105 149 L67 122 L111 137 Q124 115 151 119 Q158 93 179 95 Q195 97 196 108 L211 112 L195 116 Q187 151 158 161 L158 169 L152 173Z'));
  g.strokeStyle=blue;g.lineWidth=3;g.stroke(new Path2D('M116 141 Q143 146 162 124 Q154 146 131 151'));
  g.fillStyle=blue;g.beginPath();g.arc(184,105,2.7,0,7);g.fill();
  for(const [x,y] of [[65,162],[183,99],[221,126],[87,175],[201,63]]){
   g.fillStyle=cream;
   for(let k=0;k<5;k++){const a=k*Math.PI*2/5;g.beginPath();g.ellipse(x+6*Math.cos(a),y+6*Math.sin(a),6,3.5,a,0,7);g.fill()}
  }g.restore();
 }
}
function textures(paint){
 const mask=document.createElement('canvas');mask.width=512;mask.height=272;
 const ctx=mask.getContext('2d');paint(ctx);
 const pixels=ctx.getImageData(0,0,512,272).data;
 function tint(bg,fg,wood){
  const c=mask.cloneNode();const g=c.getContext('2d'),img=g.createImageData(512,272);
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),base=rgb(bg),line=rgb(fg);
  for(let i=0;i<pixels.length;i+=4){
   const m=clamp((pixels[i]-35)/205,0,1),x=i/4%512,y=Math.floor(i/2048);
   const grain=wood?3*Math.sin(y*.8+Math.sin(x*.015))+2*Math.sin(y*.25+x*.012):(x%3===0?3:0)-(y%3===0?4:0);
   for(let k=0;k<3;k++)img.data[i+k]=base[k]+(line[k]-base[k])*m+grain;
   img.data[i+3]=255;
  }
  g.putImageData(img,0,0);return c;
 }
 return {wood:tint('#a67b4d','#654629',true),cloth:tones.map(t=>tint(t,'#f1e6c9',false))};
}

const places=[[-3,-2.45],[3,-2.45],[3,2.45],[-3,2.45]];
const labels=['花板架','夹布案','染缸','揭板台'];
// 工艺依据：苍南《苍南老工艺·夹缬》及中国非物质文化遗产网「蓝夹缬技艺」。
const lessons={
 pick:[pickPhoto,'刻好的木花板，可以看见板面上细密的纹样。','花板是怎样刻出来的？','匠人先把戏衣、花鸟的画稿描到木板上，再沿纹样下刀。板里还要凿出细沟，叫作「水路」，让靛液能流到花纹深处。','看看两套花板'],
 align:[alignPhoto,'匠人铺好白布，再叠上一块花板。','把白布夹进花板','把白布铺平，让上下两块板的纹样对齐，再夹紧。凸起的木面紧压住布，染液难以渗入，这些地方就留下了白纹。','动手合板'],
 dye:[dyePhoto,'整组布板从染缸吊起，露出的布边已经显蓝。','入缸，再提起见空气','布和花板一起沉入靛缸，染液沿水路浸进棉布。提起布板，让布接触空气，蓝色才逐渐显出来。反复浸染，颜色会更深。','试染一回'],
 reveal:[revealPhoto,'卸板后展开的夹缬布，一格格蓝白纹样连成整幅。','卸板才见全花','传统染坊会先冲去浮色，再松夹卸板。刚才只能从布边看深浅，现在抬起上板，就能看到木板护住的白纹和染蓝的布底。','亲手揭板']
};
const cultureNotes={
 opera:'在浙南，蓝夹缬曾被做成婚嫁被面。匠人把地方戏里的角色刻进花板，让台上的水袖和衣冠也留在了日常用的布上。',
 birds:'浙南的蓝夹缬被面常用花鸟寄托吉祥心愿。枝叶和羽纹间的白色，正是花板夹紧时保留下来的棉布本色。'
};
const workIndex={pick:0,align:1,dye:2,reveal:3,done:3};
const approach=i=>new T.Vector3(places[i][0],0,Math.sign(places[i][1])*.96);
function material(color){return new T.MeshLambertMaterial({color})}
function piece(parent,geometry,mat,x,y,z){
 const mesh=new T.Mesh(geometry,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function box(parent,mat,x,y,z,w,h,d){return piece(parent,new T.BoxGeometry(w,h,d),mat,x,y,z)}
function imageMat(canvas){
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshLambertMaterial({map,side:T.DoubleSide});
}
function plane(parent,mat,x,y,z,w,d){const m=piece(parent,new T.PlaneGeometry(w,d),mat,x,y,z);m.rotation.x=-Math.PI/2;return m}

function buildWorkshop(street,height){
 const scene=new T.Group();
 scene.position.set(521,height(521,481)+.16,481);scene.scale.setScalar(4);street.add(scene);
 const wood=material('#8e613e'),edge=material('#674c39'),light=material('#bf9968'),ink=material('#335367'),linen=material('#efe1bc');
 const art={};
 for(const [key,paint] of [['opera',quiltPrint],['birds',birdPrint]]){
  const t=textures(paint);art[key]={wood:imageMat(t.wood),cloth:t.cloth.map(imageMat)};
 }
 // Timber frame and drying line mark the edge of the open dye yard.
 for(const x of [-5.55,0,5.55])box(scene,wood,x,1.45,-4.02,.16,2.9,.16);
 box(scene,edge,0,2.85,-4.02,11.4,.14,.15);box(scene,wood,0,1.18,-4.02,11.4,.12,.14);
 for(let i=0;i<6;i++){
  const cloth=piece(scene,new T.PlaneGeometry(.78,i%2?1.18:1.38),i%2?art.opera.cloth[2]:art.birds.cloth[1],-2.15+i*.88,2.05,-3.98);
  cloth.rotation.z=.025*Math.sin(i*2);
 }
 const stations=places.map(([x,z],i)=>{
  const s=new T.Group();s.position.set(x,0,z);scene.add(s);
  if(i!==2){
   for(const sx of [-1.24,1.24])for(const sz of [-.65,.65])box(s,wood,sx,.48,sz,.13,.96,.13);
   box(s,edge,0,.8,0,2.7,.23,1.49);box(s,light,0,.99,0,2.92,.14,1.66);
  }
  return s;
 });
 for(const [i,k] of ['opera','birds'].entries()){
  const leaf=piece(stations[0],new T.BoxGeometry(1.24,.94,.11),wood,(i-.5)*1.34,1.6,-.12);leaf.rotation.x=-.32;
  piece(leaf,new T.PlaneGeometry(1.18,.86),art[k].wood,0,0,.057);
 }
 for(const [i,mat] of [[1,linen],[3,ink]])plane(stations[i],mat,0,1.065,0,2.5,1.34);
 const vat=stations[2];
 piece(vat,new T.CylinderGeometry(1.26,1.04,1.22,24,1,true),new T.MeshLambertMaterial({color:'#956947',side:T.DoubleSide}),0,.61,0);
 for(const y of [.25,.88,1.22]){
  const ring=piece(vat,new T.TorusGeometry(1.04+.22*y/1.22,.048,6,32),edge,0,y,0);ring.rotation.x=Math.PI/2;
 }
 const water=piece(vat,new T.CircleGeometry(1.21,40),material('#254e62'),0,1.05,0);water.rotation.x=-Math.PI/2;
 const ripple=piece(vat,new T.RingGeometry(.94,.97,36),new T.MeshBasicMaterial({color:'#93b8ba',transparent:true,opacity:0,side:T.DoubleSide}),0,1.056,0);ripple.rotation.x=-Math.PI/2;
 for(const x of [-1.37,1.37])box(vat,edge,x,1.22,-.27,.12,2.44,.12);
 box(vat,wood,0,2.45,-.27,2.98,.15,.17);
 const beam=new T.Group();beam.position.set(0,2.49,-.27);vat.add(beam);box(beam,light,0,0,.52,.16,.13,1.76);
 const pack=new T.Group();scene.add(pack);
 box(pack,wood,0,0,0,2.06,.1,1.10);
 const fabric=plane(pack,linen,0,.064,0,2.14,1.16);
 const hinge=new T.Group();pack.add(hinge);hinge.position.set(0,.083,-.53);
 box(hinge,wood,0,.04,.53,2,.08,1.06);
 const top=plane(hinge,art.opera.wood,0,.083,.53,1.98,1.05);
 for(const sx of [-.65,.65]){
  box(pack,linen,sx,.056,.554,.065,.04,.03);
  box(hinge,linen,sx,.087,1.04,.065,.022,.08);
 }
 const cords=[-.68,.68].map(x=>box(vat,light,x,1.9,0,.028,1,.028));
 const actor=person('visitor',37);actor.scale.setScalar(1.92);scene.add(actor);
 const shadowMat=new T.MeshBasicMaterial({color:'#674a36',transparent:true,opacity:.18,depthWrite:false});
 const shadow=piece(scene,new T.CircleGeometry(.48,24),shadowMat,0,.012,0);shadow.rotation.x=-Math.PI/2;
 const halo=piece(scene,new T.RingGeometry(.41,.49,36),new T.MeshBasicMaterial({color:'#fff3b6',side:T.DoubleSide}),0,.02,0);halo.rotation.x=-Math.PI/2;
 actor.visible=shadow.visible=halo.visible=pack.visible=false;cords.forEach(c=>c.visible=false);
 return {scene,stations,actor,pack,hinge,top,fabric,beam,ripple,shadow,halo,cords,art};
}

export function clothGame(dialog,reduced,street,height,blocks,onLeave){
 for(const [i,[x,z]] of places.entries())blocks.push([521+4*x,481+4*z,6,i===2?5:3.5]);
 let game;
 const prepare=()=>game||(game=createClothGame(dialog,reduced,street,height,onLeave));
 if(typeof NINGCUN_TOUCH==='undefined')return prepare();
 return {get active(){return dialog.open},open(){prepare().open()},frame(renderer,dt){prepare().frame(renderer,dt)},
  inReach(x,z){if(Math.abs(x-521)<100&&Math.abs(z-481)<100)prepare();return Math.abs(x-521)<25&&Math.abs(z-481)<19},
  prepare};
}
function createClothGame(dialog,reduced,street,height,onLeave){
 const find=s=>dialog.querySelector(s),floor=find('.work-floor'),grip=find('.work-grip'),hint=find('#cloth-hint');
 const signs=[...dialog.querySelectorAll('.work-stations button')],choices=[...dialog.querySelectorAll('[data-pattern]')];
 const replay=find('#cloth-replay'),lesson=find('.cloth-lesson'),proceed=find('.cloth-continue'),culture=find('.cloth-culture');
 const read=new Set();
 function dismissLesson(){
  read.add(phase);refresh();(phase==='pick'?choices[0]:grip.hidden?floor:grip).focus();
 }
 proceed.onclick=dismissLesson;
 find('.cloth-dismiss').onclick=dismissLesson;
 dialog.addEventListener('cancel',event=>{
  if(!lesson.hidden){event.preventDefault();dismissLesson()}
 });
 const camera=new T.OrthographicCamera(),ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0);
 const pos=new T.Vector3(),dest=new T.Vector3(),aim=new T.Vector3(),world=new T.Vector3(),screen=new T.Vector3(),keys=new Set();
 const room=buildWorkshop(street,height);ground.constant=-room.scene.position.y;
 for(const choice of choices){
  const preview=room.art[choice.dataset.pattern].wood.map.image;
  preview.setAttribute('aria-hidden','true');
  choice.prepend(preview);
 }
 let phase,pattern,rounds,depth,offset,lift,dipped,drag,walking,near,zoom=1,clock=0,transfer=0,wet=0,flash=0;
 const stick=typeof NINGCUN_TOUCH==='undefined'?null:NINGCUN_TOUCH.craftStick(floor,()=>lesson.hidden&&!drag&&phase!=='done'&&(grip.hidden||!near),()=>{walking=false});
 function canReveal(){return phase==='dye'&&rounds>0&&!dipped&&depth<.12}
 function refresh(){
  const station=workIndex[phase];near=pos.distanceTo(approach(station))<.52&&!walking;
  const teaching=near&&phase!=='done'&&!read.has(phase);
  if(teaching&&lesson.hidden){
   const [photo,caption,title,body,label]=lessons[phase];
   const image=lesson.querySelector('img');image.src=photo;image.alt=caption;
   lesson.querySelector('figcaption').textContent=caption;
   lesson.querySelector('small').textContent='蓝夹缬 · '+labels[station]+'　'+(station+1)+' / 4';
   lesson.querySelector('h3').textContent=title;lesson.querySelector('p').textContent=body;proceed.textContent=label;
   keys.clear();lesson.hidden=false;proceed.focus();
  }
  lesson.hidden=!teaching;floor.inert=teaching;hint.hidden=teaching;
  culture.hidden=phase!=='done';
  if(!culture.hidden)culture.querySelector('p').textContent=cultureNotes[pattern];
  signs.forEach((s,i)=>s.setAttribute('aria-current',i===(canReveal()?3:station)?'step':'false'));
  choices.forEach(b=>b.hidden=teaching||!(near&&phase==='pick'));
  grip.hidden=teaching||!near||!['align','dye','reveal'].includes(phase)||transfer>.05;
  replay.hidden=phase!=='done';
  const action={align:'【拖动】向右合板',dye:dipped?'【拖动】向上提板':'【拖动】向下入染',reveal:'【拖动】向上揭板'};
  if(!grip.hidden){grip.textContent=action[phase];grip.dataset.direction=phase==='align'?'right':phase==='dye'&&!dipped?'down':'up'}
  hint.textContent=phase==='done'?names[pattern]+' · '+['','浅靛','青靛','深靛'][rounds]:
   !near&&phase==='align'?'已取'+names[pattern]+'花板 · 前往夹布案':
   !near?'前往'+labels[canReveal()?3:station]+(stick?' · 长按空地拖动，或点工位牌':' · 点工位牌或地面移动'):
   ({pick:'点选花板，带到夹布案。',align:'【拖动】按住上板向右拖，让两层木板合齐。',dye:wet>0?'布边正在透气显蓝。':rounds===3?'深靛已成，直接走到揭板台。':rounds&&!dipped?'直接走到揭板台，或向下拖动再染一回。':dipped?'【拖动】向上提板，让布透气。':'【拖动】按住杠杆向下拖，再向上提。',reveal:'【拖动】按住近侧板沿，慢慢向上揭开。'})[phase];
  if(phase==='dye'&&(rounds===3||wet>0))grip.hidden=true;
 }
 function go(x,z){if(drag||phase==='done')return;dest.set(clamp(x,-5,5),0,clamp(z,-1.17,1.17));walking=true;refresh()}
 signs.forEach((b,i)=>{b.onclick=()=>{const p=approach(i);go(p.x,p.z);floor.focus()}});
 function change(next){drag=null;phase=next;transfer=.45;refresh()}
 for(const b of choices)b.onclick=()=>{pattern=b.dataset.pattern;room.top.material=room.art[pattern].wood;change('align');floor.focus()};
 function reset(){
  read.clear();lesson.hidden=true;phase='pick';pattern='opera';rounds=depth=lift=wet=flash=transfer=clock=0;offset=-.8;dipped=walking=false;drag=null;zoom=1;keys.clear();
  pos.set(0,0,0);dest.copy(pos);aim.set(0,.55,0);room.pack.visible=false;room.hinge.visible=true;room.fabric.material=room.art.opera.cloth[0];refresh();floor.focus();
 }
 function updateTool(){
  if(phase==='align'&&offset>=-.10){offset=0;change('dye')}
  if(phase==='dye'&&depth>=.78&&!dipped){dipped=true;flash=.7;refresh()}
  if(phase==='dye'&&dipped&&depth<=.12){rounds++;depth=0;wet=reduced?.08:.65;flash=.6;dipped=false;refresh()}
  if(phase==='reveal'&&lift>=.96){lift=1;change('done')}
 }
 function pointerMove(e){
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(phase==='align')offset=clamp(drag.v+dx/drag.span,-1.25,0);
  if(phase==='reveal')lift=clamp(drag.v-dy/drag.span,0,1);
  if(phase==='dye'&&wet===0&&rounds<3)depth=clamp(drag.v+dy/drag.span,0,1);
  updateTool();
 }
 function start(e){
  if(grip.hidden||drag||e.button!==0)return;
  e.preventDefault();drag={id:e.pointerId,x:e.clientX,y:e.clientY,v:phase==='align'?offset:phase==='dye'?depth:lift,span:Math.max(35,Math.min(110,innerWidth*.12))};floor.setPointerCapture(e.pointerId);
 }
 grip.onpointerdown=start;
 floor.onpointermove=pointerMove;
 floor.onpointerup=e=>{if(drag?.id===e.pointerId){pointerMove(e);drag=null}};
 floor.onpointercancel=floor.onlostpointercapture=()=>{drag=null};
 grip.onclick=e=>{if(e.detail||grip.hidden)return;if(phase==='align')offset=0;else if(phase==='dye')depth=dipped?0:1;else lift=1;updateTool()};
 floor.onpointerdown=e=>{
  if(e.target!==floor||!room)return;
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
  const picked=ray.intersectObjects(room.stations,true)[0];
  if(picked){let node=picked.object;while(node&&!room.stations.includes(node))node=node.parent;
   const idx=room.stations.indexOf(node);
   if(idx===workIndex[phase]&&near&&!grip.hidden){start(e);return}
   const p=approach(idx);go(p.x,p.z);
  }else if(ray.ray.intersectPlane(ground,world)){room.scene.worldToLocal(world);go(world.x,world.z)}
  floor.focus();
 };
 const moves=['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s'];
 dialog.addEventListener('keydown',e=>{const key=e.key.toLowerCase();if(lesson.hidden&&moves.includes(key)&&!drag&&phase!=='done'){e.preventDefault();keys.add(key)}});
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
 replay.onclick=reset;find('#cloth-leave').onclick=()=>dialog.close();
 dialog.onclose=()=>{keys.clear();drag=null;room.actor.visible=room.shadow.visible=room.halo.visible=room.pack.visible=false;room.cords.forEach(c=>c.visible=false);room.beam.rotation.x=0;room.ripple.material.opacity=0;document.body.classList.remove('dyeing');onLeave()};
 function project(el,v){room.scene.localToWorld(screen.copy(v)).project(camera);el.style.left=((screen.x+1)*50)+'%';el.style.top=((1-screen.y)*50)+'%'}
 function frame(renderer,dt){
  const r=room;clock+=dt;
  const mx=(stick?.x||0)+Number(keys.has('arrowright')||keys.has('d'))-Number(keys.has('arrowleft')||keys.has('a'));
  const mz=(stick?.z||0)+Number(keys.has('arrowdown')||keys.has('s'))-Number(keys.has('arrowup')||keys.has('w'));
  const oldX=pos.x,oldZ=pos.z,prevWalk=walking;
  if(mx||mz){walking=false;const k=dt*4/Math.max(1,Math.hypot(mx,mz));pos.x=clamp(pos.x+mx*k,-5,5);pos.z=clamp(pos.z+mz*k,-1.17,1.17)}
  else if(walking){const d=pos.distanceTo(dest);if(d<=dt*4.6){pos.copy(dest);walking=false}else pos.lerp(dest,dt*4.6/d)}
  const moved=oldX!==pos.x||oldZ!==pos.z;
  if(canReveal()&&!walking&&pos.distanceTo(approach(3))<.52)change('reveal');
  const arrived=pos.distanceTo(approach(workIndex[phase]))<.52&&!walking;
  if(arrived!==near||prevWalk!==walking){refresh();if(!lesson.hidden)stick?.release()}
  if(wet>0){wet=Math.max(0,wet-dt);if(!wet)refresh()}
  if(transfer>0){transfer=Math.max(0,transfer-dt);if(!transfer)refresh()}
  flash=Math.max(0,flash-dt);
  r.actor.visible=r.shadow.visible=phase!=='done';
  r.actor.position.copy(pos);r.actor.position.y=reduced||!moved?0:Math.abs(Math.sin(clock*13))*.09;
  r.actor.rotation.z=moved&&!reduced?Math.sin(clock*13)*.04:0;r.shadow.position.set(pos.x,.012,pos.z);
  const idx=workIndex[phase],station=r.stations[idx].position;
  r.halo.position.copy(approach(canReveal()?3:idx));r.halo.position.y=.06;r.halo.scale.setScalar(reduced?1:1+.15*Math.sin(clock*4));r.halo.visible=(!near||canReveal())&&phase!=='done';
  r.beam.rotation.x=phase==='dye'?depth*.6:0;r.ripple.material.opacity=flash*.9;r.ripple.scale.setScalar(1+(1-flash)*.21);
  if(phase!=='pick'){
   const carried=!near&&phase!=='done',wasHidden=!r.pack.visible;
   r.pack.visible=true;world.set(pos.x+1.28,.73,pos.z+.08);
   if(!carried){world.set(station.x,idx===2?1.85-depth*1.24:1.11,station.z)}
   if(wasHidden)r.pack.position.set(-3,1.55,-2.45);
   const blend=reduced?1:1-Math.exp(-dt*9);
   if(carried&&!wasHidden&&r.pack.position.distanceTo(world)<.55)r.pack.position.copy(world);else r.pack.position.lerp(world,blend);
   r.pack.scale.lerp(screen.setScalar(carried?.54:1),blend);
   r.hinge.position.x=phase==='align'&&near?offset:0;r.hinge.rotation.x=phase==='reveal'||phase==='done'?lift*-1.58:0;
   r.hinge.visible=phase!=='done';r.fabric.material=r.art[pattern].cloth[rounds];
   r.fabric.material.color.setRGB(1-wet*.34,1-wet*.15,1-wet*.28);
  }
  for(const cord of r.cords){
   cord.visible=near&&phase==='dye';
   if(cord.visible){const bottom=r.pack.position.y+.14;cord.position.y=(bottom+2.45)/2;cord.scale.y=Math.max(.01,2.45-bottom)}
  }
  // Keep the aisles visible while travelling, then ease closer to the active workbench.
  const close=near&&phase!=='pick'&&!(phase==='dye'&&rounds>0);
  const k=reduced?1:1-Math.exp(-dt*4.4);
  const aspect=innerWidth/innerHeight,overviewHalf=Math.max(4.45,6.75/aspect);
  const targetZoom=phase==='done'?overviewHalf/Math.max(1.25,(innerWidth>=720?1.85:1.46)/aspect):(close?1.55:1);
  zoom+=(targetZoom-zoom)*k;
  if(phase==='done')world.set(station.x-(innerWidth>=720?.49:0),1.17,station.z);
  else world.set(close?station.x*.86:0,close?1:.6,close?station.z*.9:0);
  aim.lerp(world,k);
  const half=overviewHalf/zoom;
  const extent=half*room.scene.scale.x;camera.left=-extent*aspect;camera.right=extent*aspect;camera.top=extent;camera.bottom=-extent;camera.near=.1;camera.far=180;
  camera.position.copy(aim).add(screen.set(1.65,12,14));room.scene.localToWorld(camera.position);camera.lookAt(room.scene.localToWorld(world.copy(aim)));camera.updateProjectionMatrix();camera.updateMatrixWorld();
  for(let i=0;i<4;i++){const s=signs[i];s.hidden=phase==='done';if(!s.hidden)project(s,world.set(places[i][0],i===2?2.98:2.3,places[i][1]))}
  if(!grip.hidden){world.copy(station);
   if(phase==='align')world.add(screen.set(offset+.83,1.36,.44));
   if(phase==='dye')world.add(screen.set(0,2.49-Math.sin(depth*.6)*1.35,1));
   if(phase==='reveal')world.add(screen.set(.79,1.33+Math.sin(lift*1.58),.48-lift*.95));
   project(grip,world);
  }
  renderer.setRenderTarget(null);renderer.render(street,camera);
 }
 return {inReach(x,z){return Math.abs(x-room.scene.position.x)<25&&Math.abs(z-room.scene.position.z)<19},get active(){return dialog.open},frame,open(){room.actor.visible=room.shadow.visible=true;document.body.classList.add('dyeing');dialog.showModal();reset()}};
}
