import {mapGuide} from './全图引导.js';
import * as T from '../../../dist/three.module.js';
import {paperFigure} from '../../../dist/paper-figures.js';
import {dragonFair} from '../../../dist/dragon-fair.js';
import {villageClock} from '../../../dist/village-clock.js';
import {fairSound} from '../../../dist/soundscape.js';
import {keepsakeBag} from '../../../dist/keepsakes.js';
import {storyMemory,villageDialogue} from '../../../dist/dialogue.js';
import {villagers} from '../../../dist/village-stories.js';
import {puppetTheatre} from '../../../dist/fair-crafts.js';
import {dragon} from '../../../dist/life.js';
import {templeX,gateZ,stageZ,onStagePassage} from '../汤和庙院.js';
import {courtCenter,performanceCourt} from '../庙前石坪.js';

import {bambooGame,carriedLantern} from './竹丝福灯.js';
import {streetHandcrafts} from './街头手艺.js';
import {clothGame} from './揭布见花.js';

const $=id=>document.getElementById(id);
export async function villagePlay({stageDeck,courtVisit,audioOutput,scene,sky,sun,fill,life,avatar,reduced,height,stop,onLight,goTo,showMap,blocks}){
 const files=JSON.parse($('assets').textContent),asset=path=>files[path]??path;
 const sound=fairSound($('sound-control'),asset,audioOutput),memory=storyMemory();
 let pending=null,view=null,lens=.3;
 function halt(){stop();pending=null;$('craft-menu').open=false}
 const bag=keepsakeBag(memory,()=>{halt();sound.duck(true)},()=>sound.duck(false),asset);
 const marker=document.createElement('button');
 marker.className='court-marker';marker.textContent='走到庙前广场看龙灯 ›';marker.hidden=true;
 document.body.append(marker);
 let guiding=memory.matches(['bearer.promise'])&&!memory.matches(['dragon.finished']);
 marker.onclick=()=>{halt();goTo([performanceCourt.left+11,performanceCourt.north+10])};
 const dialogue=villageDialogue($('conversation'),memory,()=>{sound.duck(false);document.body.classList.remove('talking');guiding=memory.matches(['bearer.promise'])&&!memory.matches(['dragon.finished'])},bag.give,()=>{guiding=true;memory.remember('guide.map.seen');showMap(false,true)});
 const carried=carriedLantern(avatar);
 const lanternKey='ningcun-carried-lantern';
 try{
  const saved=localStorage.getItem(lanternKey);
  if(saved==='open'||saved==='cross')carried.equip(saved);
 }catch{}
 const clock=villageClock(scene,sky,sun,fill,reduced,halt,[],[],null,avatar.position,{
  lightScale:18,onLight(value){onLight(value);carried.setDaylight(value)},crossings:()=>life.clockCrossings(avatar.position)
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

 $('replay-guide').onclick=()=>{$('settings').close();showMap(true)};
 const confirmation=$('reset-confirm');
 $('reset-progress').onclick=()=>{$('reset-error').hidden=true;confirmation.showModal()};
 $('cancel-reset').onclick=()=>confirmation.close();
 confirmation.oncancel=e=>{if($('confirm-reset').disabled)e.preventDefault()};
 $('confirm-reset').onclick=async()=>{
  const button=$('confirm-reset');button.disabled=$('cancel-reset').disabled=true;
  try{
   const keys=['ningcun-village-stories-v1','ningcun-fair-stamps-v1','ningcun-fair-stamps-v2','ningcun.minute',lanternKey];
   if(typeof NINGCUN_TOUCH!=='undefined')await NINGCUN_TOUCH.storage.removeItems(keys);
   else for(const key of keys)localStorage.removeItem(key);
  }catch{button.disabled=$('cancel-reset').disabled=false;$('reset-error').hidden=false;return}
  location.reload();
 };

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
  halt();view=danceView;avatar.visible=false;life.streetPeople.visible=false;handcraft.showStalls(false);sound.setMode('dragon');
 },()=>{view=null;avatar.visible=true;life.streetPeople.visible=true;handcraft.showStalls(true);sound.explore(0)},reduced,key=>{
  memory.remember(key);
  if(key==='dragon.finished'){
   guiding=false;
   award(0);
   $('photo-inscription').textContent=bag.photoStory();
   $('report-bearer').hidden=!memory.matches(['bearer.promise'])||memory.matches(['dialogue.read.bearer.report']);
  }
 },sound.cue,true);
 stage.position.set(cx-scale*fair.origin.x,height(cx,cz)+.25,cz-scale*fair.origin.z);
 const join=$('join');
 document.querySelector('[data-game="0"]').onclick=()=>{$('fair-menu').close();fair.open()};
 const theatre=puppetTheatre(),cut=dragon();
 const exhibits={
  cut:[cut,cx+10,performanceCourt.north-11,3.2],theatre:[theatre.group,performanceCourt.left-10,cz,4]
 };
 const layers={cut:2,theatre:3};
 for(const [key,[mesh,x,z,k]] of Object.entries(exhibits)){
  mesh.position.set(x,height(x,z),z);mesh.scale.setScalar(k);scene.add(mesh);
  mesh.traverse(part=>part.layers.enable(layers[key]));
  blocks.push([x,z,4,key==='theatre'?2:1]);
 }
 for(const [i,part] of cut.userData.procession.entries())part.pivot.visible=part.dancer.visible=i===4;
 const workshop=clothGame($('cloth-game'),reduced,scene,height,blocks,()=>{
  avatar.visible=true;life.streetPeople.visible=true;handcraft.showStalls(true);sound.explore(0);$('open-fair').focus();
 });
 const bambooEntry=$('enter-bamboo');
 const isDaytime=()=>clock.minutes>=360&&clock.minutes<1080;
 let lampHintTimer;
 const bamboo=bambooGame($('bamboo-game'),scene,height,blocks,finished=>{
  view=null;avatar.visible=true;life.streetPeople.visible=true;sound.explore(0);$('open-fair').focus();
  if(finished&&isDaytime()){
   const time=$('place');time.classList.add('lantern-time');time.focus();
   clearTimeout(lampHintTimer);lampHintTimer=setTimeout(()=>time.classList.remove('lantern-time'),6500);
  }
 },reduced,pattern=>{
  carried.equip(pattern);try{localStorage.setItem(lanternKey,pattern)}catch{}
 },isDaytime);
 function enterBamboo(){halt();avatar.visible=false;life.streetPeople.visible=false;sound.setMode('street');bamboo.open()}
 bambooEntry.onclick=enterBamboo;
 document.querySelector('[data-game="bamboo"]').onclick=()=>{$('fair-menu').close();enterBamboo()};
 const yardEntry=$('enter-dye-yard');
 function enterDyeYard(){halt();avatar.visible=false;life.streetPeople.visible=false;handcraft.showStalls(false);sound.setMode('cloth');workshop.open()}
 yardEntry.onclick=enterDyeYard;
 document.querySelector('[data-game="dye"]').onclick=()=>{$('fair-menu').close();enterDyeYard()};
 const handcraft=streetHandcrafts($('handcraft-game'),scene,layers,cut,theatre,blocks,()=>{
  avatar.visible=true;life.streetPeople.visible=true;sound.explore(0);$('open-fair').focus();
 });
 function enterHandcraft(key){
  if($('fair-menu').open)$('fair-menu').close();
  halt();avatar.visible=false;life.streetPeople.visible=false;sound.setMode(key);handcraft.open(key);
 }
 const handEntry=$('enter-handcraft');
 for(const key of Object.keys(exhibits))document.querySelector('[data-game="'+key+'"]').onclick=()=>enterHandcraft(key);
 handEntry.onclick=()=>enterHandcraft(handEntry.dataset.game);
 const stallLabels=Object.entries(handcraft.entries).map(([key,[sx,sz]])=>{
  const label=document.createElement('button');label.className='plaza-game-label';label.hidden=true;
  label.textContent=handcraft.titles[key];document.body.append(label);
  label.onclick=()=>{halt();if(handcraft.nearby(avatar.position.x,avatar.position.z)===key)enterHandcraft(key);else goTo([sx,sz])};
  return {label,sx,sz,anchor:new T.Vector3(sx,height(sx,sz)+(key==='cut'?5:8),sz-3)};
 });
 const loader=new T.TextureLoader(),spots=[[344,451],[449,460],[495,443]];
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
 $('report-bearer').onclick=()=>{
  fair.close();guiding=false;
  const bearer=residents.find(r=>r.character.id==='bearer');
  if(goTo([bearer.x,bearer.z+2]))pending=bearer;
  else{$('reset').click();bearer.tag.click()}
 };
 function talk(r){halt();sound.duck(true);document.body.classList.add('talking');dialogue.open(r.character)}
 const discovery=$('street-discovery'),houseStory=$('house-story');
 const stageStory=$('stage-story');
 const stageView={at:new T.Vector3(templeX,height(templeX,stageZ)+4,stageZ),distance:36,pitch:14,fromNorth:true};
 function showStage(line){
  view=stageView;stageStory.querySelector('p').textContent=line;stageStory.showModal();
 }
 stageStory.addEventListener('close',()=>{if(view===stageView){view=null;stageDeck(deck)}});
 const wingStop=[templeX-12,stageZ-12],entryStop=[templeX,stageZ+12];
 let deck=memory.matches(['temple.stage'])?1:0,raising=false,bowTime=0;
 stageDeck(deck);
 function discover(action,label){
  if(discovery.dataset.action!==action||discovery.textContent!==label){discovery.dataset.action=action;discovery.textContent=label}
  discovery.hidden=false;
 }
 discovery.onclick=()=>{
  const action=discovery.dataset.action;halt();
  if(action==='approach'){
   // Give the wide screen wall a berth, then line up with the opening of the main gate.
   const {x,z}=avatar.position,sideX=templeX+(x>templeX?13:-13),via=[];
   if(z>gateZ+22)via.push([sideX,gateZ+26]);
   if(z>gateZ+14)via.push([sideX,gateZ+13]);
   if(z>gateZ+7)via.push([templeX,gateZ+7]);
   if(!goTo(entryStop,via))goTo(entryStop);
   return;
  }
  if(action==='around'){goTo(wingStop);return}
  if(action==='raise'){raising=true;memory.remember('temple.stage');showStage('借过，铺台板喽！');return}
  if(action==='watch'){bowTime=0;showStage('从旁门回头，演员已经站在刚才过人的地方，向院里的看客作揖。');return}
  const knows=memory.matches(['keeper.patch']);
  memory.remember('house.patch');
  houseStory.querySelector('p').textContent=knows?'紫褂子，左兜上一块浅色补丁。把阿婆送的小照片举到晾衣杆旁，连那一角歪歪的针脚都对上了。':'晾衣杆上挂着一件洗软的紫褂子。左兜补了一小块浅布，四角缝得特别密。照壁旁那位捧着照片的阿婆，也许认得它。';
  houseStory.showModal();
 };
 const projected=new T.Vector3();
 function update(dt,now,camera,x,z,overview,walk,fairVisible){
  if(overview)workshop.prepare?.();
  clock.update(dt);fair.update(now);

  if(!view){sound.explore(x>580?12:0);sound.walk((x-466)/8,(z-445)/8,walk/8)}
  if(pending&&Math.hypot(x-pending.x,z-pending.z)<9)talk(pending);
  const busy=!!view||!!document.querySelector('dialog[open]');
  if(raising){
   deck=reduced?1:Math.min(1,deck+dt*.65);stageDeck(deck);
   if(deck===1){raising=false;if(stageStory.open)stageStory.querySelector('p').textContent='最后一块木板落平了。平日过人的门道成了戏台，看戏的人从旁门进院。'}
  }
  if(view===stageView&&deck===1){
   bowTime=Math.min(2,bowTime+dt);
   stageDeck(1,reduced?.7:Math.sin(bowTime*Math.PI/2));
  }
  const houseNear=Math.hypot(x-courtVisit[0],z-courtVisit[1])<12;
  const stageNear=Math.hypot(x-templeX,z-stageZ)<20;
  discovery.hidden=true;
  if(!busy&&!overview){
   if(houseNear)discover('house',memory.matches(['keeper.patch'])?'看看阿婆说的左口袋':'看看门边晾的紫褂子');
   else if(stageNear&&!onStagePassage(x,z)){
    if(raising)discover('raising','木板一扇扇落下……');
    else if(deck===0)discover('raise','「借过，要搭台啦！」 · 看看怎么搭台');
    else if(z>=stageZ)discover('around','中门搭起了戏台 · 绕到旁门看戏');
    else discover('watch','回头看戏台 · 台上人正向院里作揖');
   }else if(!deck&&Math.hypot(x-templeX,z-(gateZ+12))<22)discover('approach','二门里传来搬木板的声音 · 走近听听');
  }
  discovery.disabled=raising;
  for(const {label,sx,sz,anchor} of stallLabels){
   projected.copy(anchor).project(camera);
   label.hidden=busy||!fairVisible||overview||Math.hypot(x-sx,z-sz)>58||Math.abs(projected.x)>.89||Math.abs(projected.y)>.88||Math.abs(projected.z)>1;
   if(!label.hidden){label.style.left=(50+50*projected.x)+'%';label.style.top=(50-50*projected.y)+'%'}
  }
  const nearby=handcraft.nearby(x,z);
  handEntry.hidden=busy||overview||!fairVisible||!nearby;
  if(!handEntry.hidden){handEntry.dataset.game=nearby;handEntry.textContent='玩'+handcraft.titles[nearby]}
  bambooEntry.hidden=busy||overview||!fairVisible||!bamboo.inReach(x,z);
  yardEntry.hidden=busy||overview||!fairVisible||!workshop.inReach(x,z);
  join.hidden=busy||!!nearby||overview||!fairVisible||x<performanceCourt.left||x>performanceCourt.right||z<performanceCourt.north||z>performanceCourt.south;
  marker.hidden=!guiding||busy||!join.hidden;
  $('map').classList.toggle('court-directions',guiding&&overview&&!busy);
  if(!marker.hidden){
   projected.set(cx,height(cx,cz)+4,cz).project(camera);
   marker.style.left=Math.max(22,Math.min(78,50+50*projected.x))+'%';
   marker.style.top=Math.max(20,Math.min(75,50-50*projected.y))+'%';
  }
  for(const r of residents){
   const {tag}=r;projected.copy(r.npc.position);projected.y+=r.h*1.06;projected.project(camera);
   tag.hidden=busy||overview||Math.hypot(x-r.x,z-r.z)>43||Math.abs(projected.x)>.94||Math.abs(projected.y)>.9||Math.abs(projected.z)>1;
   if(!tag.hidden){
    const bearer=r.character.id==='bearer';
    const greeting=bearer&&!memory.matches(['bearer.promise'])&&!memory.matches(['dragon.finished']);
    tag.dataset.greeting=greeting?'头一回来？点我聊聊龙灯。':'';
    tag.textContent=(dialogue.hasNew(r.character)?'!　':'')+r.character.name;
    tag.style.left=(50+50*projected.x)+'%';tag.style.top=(50-50*projected.y)+'%'}
  }
  return busy;
 }
 return {startMapGuide:mapGuide(memory),workshop,bamboo,handcraft,get minutes(){return clock.minutes},get view(){return view},get lens(){return lens},get locked(){return !!view||clock.open||!!document.querySelector('dialog[open]')},cancelApproach(){pending=null},update};
}
