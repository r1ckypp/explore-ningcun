import * as T from '../../../dist/three.module.js';
import {paperFigure} from '../../../dist/paper-figures.js';
import {dragonFair} from '../../../dist/dragon-fair.js';
import {villageClock} from '../../../dist/village-clock.js';
import {fairSound} from '../../../dist/soundscape.js';
import {keepsakeBag} from '../../../dist/keepsakes.js';
import {storyMemory,villageDialogue} from '../../../dist/dialogue.js';
import {villagers} from '../../../dist/village-stories.js';
import {clothStall,puppetTheatre} from '../../../dist/fair-crafts.js';
import {prop,dragon} from '../../../dist/life.js';
import {courtCenter,performanceCourt} from '../庙前石坪.js';

const $=id=>document.getElementById(id);
export async function villagePlay({scene,sky,sun,fill,life,avatar,reduced,height,stop,onLight,goTo,blocks}){
 const files=JSON.parse($('assets').textContent),asset=path=>files[path]??path;
 const sound=fairSound($('sound-control'),asset),memory=storyMemory();
 let pending=null,view=null,time=0,lens=.3;
 function halt(){stop();pending=null;$('craft-menu').open=false}
 const bag=keepsakeBag(memory,()=>{halt();sound.duck(true)},()=>sound.duck(false),asset);
 const dialogue=villageDialogue($('conversation'),memory,()=>{sound.duck(false);document.body.classList.remove('talking')},bag.give);
 const clock=villageClock(scene,sky,sun,fill,reduced,halt,[],[],null,avatar.position,{
  lightScale:18,onLight,crossings:()=>life.clockCrossings(avatar.position)
 });
 const enabled=$('lens-enabled'),strength=$('lens-strength');
 try{
  enabled.checked=localStorage.getItem('ningcun.lens')!=='off';
  const v=localStorage.getItem('ningcun.lensStrength');
  if(v!==null&&v.trim()&&Number.isFinite(+v))strength.value=v;
 }catch{}
 function updateLens(){
  lens=enabled.checked?strength.valueAsNumber/100:0;strength.disabled=!enabled.checked;
  $('lens-value').value=strength.value+'%';strength.setAttribute('aria-valuetext',strength.value+'%');
  try{localStorage.setItem('ningcun.lens',enabled.checked?'on':'off');localStorage.setItem('ningcun.lensStrength',strength.value)}catch{}
 }
 updateLens();enabled.onchange=strength.oninput=updateLens;
 $('open-settings').onclick=()=>{halt();$('settings').showModal()};$('close-settings').onclick=()=>$('settings').close();

 const stamps=new Set();
 try{
  const current=localStorage.getItem('ningcun-fair-stamps-v2');
  const saved=JSON.parse(current??localStorage.getItem('ningcun-fair-stamps-v1'));
  for(const i of Array.isArray(saved)?saved:[])if([0,1,2].includes(i))stamps.add(i);
 }catch{}
 function award(i){
  stamps.add(i);try{localStorage.setItem('ningcun-fair-stamps-v2',JSON.stringify([...stamps]))}catch{}
 }
 function menu(){halt();$('stamps').textContent=(stamps.has(0)?'✓ ':'○ ')+'识龙灯';$('fair-menu').showModal()}
 $('open-fair').onclick=menu;
 $('open-about').onclick=()=>{halt();$('about').showModal()};
 for(const btn of document.querySelectorAll('[data-close]'))btn.onclick=()=>btn.closest('dialog').close();
 const stage=new T.Group(),scale=4.1;
 const {x:cx,z:cz}=courtCenter;
 stage.scale.setScalar(scale);scene.add(stage);
 const danceView={at:new T.Vector3(cx,height(cx,cz)+1,cz),distance:89,pitch:66};
 const fair=dragonFair(stage,()=>{
  halt();view=danceView;avatar.visible=false;life.streetPeople.visible=false;sound.setMode('dragon');
 },()=>{view=null;avatar.visible=true;life.streetPeople.visible=true;sound.explore(0)},reduced,key=>{memory.remember(key);if(key==='dragon.finished')award(0)},sound.cue,true);
 stage.position.set(cx-scale*fair.origin.x,height(cx,cz)+.25,cz-scale*fair.origin.z);
 const join=$('join');
 document.querySelector('[data-game="0"]').onclick=()=>{$('fair-menu').close();fair.open()};
 const cloth=clothStall(),theatre=puppetTheatre(),cut=dragon();
 const exhibits={
  lantern:[prop('lantern',0),440,433,5,1.80,3.0,19,'竹丝福灯','看福字两侧交错的竹篾，以及灯肩收束的竹箍。'],
  cut:[cut,494,451,3.2,1.12,4.0,18,'龙身上的刻纹','龙灯的纸鳞取意乐清龙船花，透空处能看到街色。'],
  cloth:[cloth.group,490,427,4,.72,6.4,22,'蓝夹缬布摊','两人展开靛蓝被面，留白处透出戏曲人物。'],
  theatre:[theatre.group,438,426,4,1.02,6.9,19,'街角布袋戏','一偶探头，一偶回身，取意平阳单档布袋戏。']
 };
 // A single section of the procession serves as the cut-paper exhibit.

 const views={};let nextLayer=2;
 for(const [key,[mesh,x,z,k,y,d,pitch,title,note]] of Object.entries(exhibits)){
  mesh.position.set(x,height(x,z),z);mesh.scale.setScalar(k);scene.add(mesh);
  const at=mesh.position.clone();at.y+=y*k;
  if(key==='lantern')at.x+=.42*k;
  if(key==='cut'){
   const part=cut.userData.procession[4];cut.children.forEach(c=>c.visible=false);part.pivot.visible=true;part.dancer.visible=true;
   at.x+=part.pivot.position.x*k;at.z+=part.pivot.position.z*k;
  }
  const layer=nextLayer++;mesh.traverse(part=>part.layers.enable(layer));
  views[key]={at,distance:d*k,pitch,title,note,craft:true,layer};
  blocks.push([x,z,key==='lantern'?1:4,key==='theatre'?2:1]);
 }
 for(const b of document.querySelectorAll('[data-craft]'))b.onclick=()=>{
  $('fair-menu').close();halt();view=views[b.dataset.craft];avatar.visible=false;
  sound.setMode(b.dataset.craft==='lantern'?'street':b.dataset.craft);
  $('craft-caption').querySelector('strong').textContent=view.title;$('craft-caption').querySelector('p').textContent=view.note;
  $('craft-caption').hidden=false;document.body.classList.add('inspecting');$('leave-craft').focus();
 };
 $('leave-craft').onclick=()=>{view=null;avatar.visible=true;$('craft-caption').hidden=true;document.body.classList.remove('inspecting');sound.explore(0)};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&view?.craft)$('leave-craft').click()});
 const loader=new T.TextureLoader(),spots=[[451,436],[449,460],[495,443]];
 const residents=await Promise.all(villagers.map(async(character,i)=>{
  const [x,z]=spots[i],h=character.height*6;
  const art=asset(character.art),texture=await loader.loadAsync(art);texture.colorSpace=T.SRGBColorSpace;
  const print=new T.MeshLambertMaterial({map:texture,alphaTest:.45,side:T.DoubleSide});
  const npc=paperFigure(print,h*.75,h,{width:180,height:240,neck:71,hem:147,center:82});
  npc.position.set(x,height(x,z),z);life.streetPeople.add(npc);
  const tag=document.createElement('button');tag.className='villager-tag';$('villager-labels').append(tag);
  const resident={character:{...character,art},npc,tag,x,z,h};
  tag.onclick=()=>{halt();if(Math.hypot(avatar.position.x-x,avatar.position.z-z)<11)talk(resident);
   else if(goTo([x,z+2]))pending=resident};
  return resident;
 }));
 function talk(r){halt();sound.duck(true);document.body.classList.add('talking');dialogue.open(r.character)}
 const projected=new T.Vector3();
 function update(dt,now,camera,x,z,overview,walk,fairVisible){
  clock.update(dt);time+=dt;fair.update(now);
  if(view?.craft){cloth.update(reduced?4:time);theatre.update(reduced?2.2:time)}
  if(!view){sound.explore(x>580?12:0);sound.walk((x-466)/8,(z-445)/8,walk/8)}
  if(pending&&Math.hypot(x-pending.x,z-pending.z)<9)talk(pending);
  const busy=!!view||!!document.querySelector('dialog[open]');
  join.hidden=busy||overview||!fairVisible||x<performanceCourt.left||x>performanceCourt.right||z<performanceCourt.north||z>performanceCourt.south;
  for(const r of residents){
   const {tag}=r;projected.copy(r.npc.position);projected.y+=r.h*1.06;projected.project(camera);
   tag.hidden=busy||overview||Math.hypot(x-r.x,z-r.z)>43||Math.abs(projected.x)>.94||Math.abs(projected.y)>.9||Math.abs(projected.z)>1;
   if(!tag.hidden){tag.textContent=(dialogue.hasNew(r.character)?'!　':'')+r.character.name;
    tag.style.left=(50+50*projected.x)+'%';tag.style.top=(50-50*projected.y)+'%'}
  }
 }
 return {get minutes(){return clock.minutes},get view(){return view},get lens(){return lens},get locked(){return !!view||clock.open||!!document.querySelector('dialog[open]')},cancelApproach(){pending=null},update};
}
