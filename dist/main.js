import * as T from './three.module.js';
import {villageClock} from './village-clock.js';
import {fairSound} from './soundscape.js';
import {architecture} from './architecture.js';
import {person,spectator,villageTree,dragon,updateDragon,prop} from './life.js';
import {spectatorCount} from './spectators.js';
import {dragonFair,spectatorClearance} from './dragon-fair.js';
import {clothStall,puppetTheatre} from './fair-crafts.js';
import {keepsakeBag} from './keepsakes.js';
import {villagers} from './village-stories.js';
import {storyMemory,villageDialogue} from './dialogue.js';
import {streetLife} from './street-life.js';
import {countryside} from './countryside.js';
import {planting} from './planting.js';
import {ground,groundHeight,offRoad} from './ground.js';
import {navigatorFor} from './navigation.js';

const sound=fairSound(document.getElementById('sound-control'));
const canvas=document.querySelector('#world'),status=document.querySelector('#status');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,1,.15,340);
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}
catch(error){status.textContent='浏览器需要启用 WebGL 2 才能展开纸景。';throw error}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
scene.background=new T.Color(0x9c794d);
const skyLight=new T.HemisphereLight(0xffeed7,0xc4a78a,1.48);scene.add(skyLight);
const sun=new T.DirectionalLight(0xffe2bf,2.10);sun.position.set(-10,18,8);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-23,right:23,top:20,bottom:-20,near:.2,far:65});
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.014;sun.shadow.bias=-.00015;
scene.add(sun,sun.target);
const fill=new T.DirectionalLight(0xc9def1,.5);fill.position.set(5,6,-4);scene.add(fill);
scene.add(countryside(),ground(),planting());
const blocks=[],flaps=[],crowd=[];
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function piece(object,x,z,angle=0,foot=null,fold=true){
  const root=new T.Group(),hinge=new T.Group();root.position.set(x,0,z);root.rotation.y=angle;root.add(hinge);hinge.add(object);scene.add(root);
  if(foot){const [w,d]=foot;blocks.push({x,z,w:Math.abs(Math.cos(angle))*w+Math.abs(Math.sin(angle))*d,d:Math.abs(Math.sin(angle))*w+Math.abs(Math.cos(angle))*d})}
  if(fold)flaps.push({hinge,x,z,p:1,v:0,seen:false});
  return root;
}
function building(kind,x,z,a,w,d){piece(architecture(kind),x,z,a,[w,d])}
building('temple',0,-7.1,0,5.05,3.1);
building('stage',4.8,-3.9,-.28,3.45,2.25);
building('gate',-.2,-1.2,0,0,0);blocks.pop();
for(const x of [-1.63,1.23])blocks.push({x,z:-1.2,w:.36,d:.8});
building('screen',.3,5.9,0,2.9,.44);
for(const [kind,x,z,a] of [
 ['shop',-5.5,-1.75,.1],['house',-8.8,-3.25,.22],['shop',8.4,-.95,-.12],
 ['house',12,-2,-.22],['house',-12.2,-1,.08],['shop',-14.5,4.6,1.12],
 ['house',-6.2,-7.7,.1],['house',-9.1,-8.5,.12],['house',9.3,-8,-.15],
 ['shop',6.7,6.5,-.16],['house',10.1,6,-.12],['house',-11,6.3,.25],
 ['house',14,-7,-.1],['house',-14,-8.4,.2]])building(kind,x,z,a,2.34,1.92);
const treeSites=[];
for(const [i,[kind,x,z,scale]] of [
 ['citrus',-3.3,-9.6,.93],['shade',3.3,-9.7,1.06],['bamboo',-4.4,-4.7,.8],
 ['citrus',-2.3,4.9,.84],['bamboo',4.95,5.3,.83],['willow',-.7,8.25,1.0],
 ['shade',-10.9,-5.2,1.04],['citrus',11, .05,.87],['willow',-12.8,7.85,1.1],
 ['shade',13,5.45,.94],['bamboo',15.8,5.6,1.08],['bamboo',-5.4,-10.4,1.05],
 ['shade',5.4,-10.9,1.1],['willow',6.3,12.05,1.0],['willow',-11,12.4,1.1],
 ['bamboo',-14.6,-5.6,1.1],['citrus',14.8,-9.8,.96],['citrus',-6.1,5.03,.81]
].entries()){
 if(!offRoad(x,z,.22*scale)||Math.abs(z-2.45)<1.77+1.1*scale)continue;
 const tree=villageTree(kind,i+2);tree.scale.setScalar(scale);piece(tree,x,z,0,[.32,.32]);
 treeSites.push({kind,x,z,height:2.2*scale});
}
// Small groves interrupt the field edges, leaving openings along the lane and water.
const fieldTrees=['shade','willow','bamboo'].map((kind,i)=>villageTree(kind,38+i));
for(const [cx,cz,count,kind] of [
 [-17.9,-5.8,4,2],[18.4,-3.6,5,0],[-18.8,6.2,3,1],[18.6,12.5,3,1],
 [-11.8,-14.7,5,0],[4.6,-15.1,4,2],[13.1,-14.9,3,0],
 [-14.8,14.7,4,1],[3.5,15.7,4,2],[10.4,16.2,3,0]
]){
 for(let i=0;i<count;i++){
  const tree=fieldTrees[kind].clone(),along=(i-(count-1)/2)*.92;
  const side=Math.abs(cx)>17;
  tree.position.set(cx+(side?.37*Math.sin(i*2):along),0,cz+(side?along:.46*Math.cos(i*2)));
  tree.scale.setScalar(.68+.29*(.5+.5*Math.sin(cx+i*4)));scene.add(tree);
 }
}
for(const [i,[x,z]] of [[-5.9,.4],[6.65,1],[-10,1.9],[8.9,4.35]].entries())piece(prop('stall',i),x,z,0,[1.25,.75]);
for(const [i,[x,z]] of [[-2.4,-.6],[2,-.6],[-4.9,3.7],[5.4,3.9],[-9,0],[9.8,1],[-3.1,-6],[2.9,-6]].entries())piece(prop('lantern',i),x,z,0,[.15,.15]);
const parade=dragon();piece(parade,-.6,2.12,0,null,false);
const cloth=clothStall(),theatre=puppetTheatre();
piece(cloth.group,1.7,-3.3,0,[2.75,.8],false);
piece(theatre.group,-7.2,7.1,.08,[3.05,2.0],false);
const craftViews={
 lantern:{at:new T.Vector3(-4.48,1.82,3.7),distance:2.65,pitch:18,title:'街口的竹丝福灯',note:'朱红染篾，金字迎人。沿着灯肩看一圈，细竹丝在福字底下一挑一压，收进两端的竹箍。'},
 cut:{at:new T.Vector3(-.62,1.14,2.02),distance:3.4,pitch:17,title:'龙身上的刻纹',note:'借乐清龙船花的透空刀纹画宁村拼字龙灯。看背脊漏出的街色，再看连成一笔的朱红灯腹。'},
 cloth:{at:new T.Vector3(1.7,.7,-3.26),distance:6.2,pitch:19,title:'展开一床蓝夹缬',note:'两人展开靛蓝被面，留白的戏中人从布褶里现身。纹样取意温州蓝夹缬的戏曲题材。'},
 theatre:{at:new T.Vector3(-7.2,1.02,7.1),distance:6.9,pitch:17,title:'街角的单档布袋戏',note:'一偶探头，一偶回身，小观众也跟着踮脚。这段纸偶小戏取意平阳单档布袋戏。'}
};
const labelLayer=document.querySelector('#villager-labels'),loader=new T.TextureLoader();
const residents=villagers.map(character=>{
 const [x,z]=character.at,texture=loader.load(character.art);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const geo=new T.PlaneGeometry(character.height*.75,character.height,2,1);
 geo.translate(0,character.height/2,0);
 const verts=geo.attributes.position;
 for(let i=0;i<verts.count;i++)if(Math.abs(verts.getX(i))<.001)verts.setZ(i,.035);
 geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map:texture,side:T.DoubleSide,alphaTest:.5}));
 mesh.castShadow=mesh.receiveShadow=true;mesh.rotation.x=-.18;
 const root=piece(mesh,x,z,0,[.42,.32],false);
 const tag=document.createElement('button');tag.className='villager-tag';tag.textContent=character.name;
 const badge=document.createElement('span');badge.className='story-mark';badge.textContent='!';badge.setAttribute('aria-hidden','true');tag.prepend(badge);
 tag.setAttribute('aria-label','和'+character.name+'交谈');labelLayer.append(tag);
 const resident={character,root,mesh,tag,anchor:new T.Vector3(x,character.height+.06,z)};
 tag.onclick=()=>approach(resident);return resident;
});
// Loose family and friend groups leave the gate, stalls and the western procession entrance open.
const gatheringSpots=[
 [-4.55,-.48],[-4.6,1.05],[5.5,1.1],[4.9,-.78],[-3.7,-1.65],[1.8,-2.35],[3.85,-.6],[5.95,2.65],[4.8,4.55],
 [2.65,5.7],[-2.2,5.85],[-5.0,5.35],[-6.45,1.18],[-8.8,1.35],
 [-3.7,-3.05],[.25,-3.25],[6.55,4.15],[-6.05,6.85],[1.65,7.15]
];
const guitarist=person('local',7);
const instrument=new T.Group();instrument.position.set(.06,.34,.08);instrument.rotation.z=-.67;guitarist.add(instrument);
function guitarPart(geometry,color,x,y,z,sx,sy,sz){
 const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({color}));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);instrument.add(mesh);
}
const disc=new T.CircleGeometry(1,20),stick=new T.BoxGeometry(1,1,1);
guitarPart(disc,0xb87b43,0,0,.01,.15,.17,1);guitarPart(disc,0xc48e52,0,.15,.012,.125,.12,1);
guitarPart(disc,0x523927,0,.12,.016,.042,.042,1);guitarPart(stick,0x735338,0,.34,.014,.038,.28,.022);
guitarPart(stick,0xac7a48,0,.49,.016,.067,.09,.028);
piece(guitarist,8,2.6,0,[.42,.34],false);
const seats=[];
for(const [gx,gz] of gatheringSpots){
 let seated=0;
 for(const [dx,dz] of [[0,0],[.58,.12],[-.52,.34],[.85,-.55],[-.8,-.5],[.12,.86],[-.25,-.84],[1.25,.5],[-1.3,.12]]){
  const x=gx+dx,z=gz+dz;
  if(spectatorClearance(x,z)<.12 || Math.hypot(x+1.75,z-3.95)<.68)continue;
  if(blocks.some(b=>Math.abs(x-b.x)<b.w/2+.38&&Math.abs(z-b.z)<b.d/2+.40))continue;
  if(seats.some(p=>Math.hypot(p.x-x,p.z-z)<.57))continue;
  const i=seats.length,id=(i*13)%spectatorCount;
  const guest=spectator(id);guest.rotation.x=-.28;piece(guest,x,z,Math.max(-.47,Math.min(.47,(-.55-x)*.12)),null,false);
  seats.push({x,z});crowd.push(guest);
  if(++seated===4)break;
 }
}
const updateStreetLife=streetLife(scene,treeSites,[...blocks,...seats.map(p=>({...p,w:.32,d:.32})),{x:-.6,z:2.12,w:6.4,d:1.05}]);
const player=person('visitor',37);player.position.set(-1.75,0,3.95);scene.add(player);
const home=new T.Vector3(-1.75,0,3.95),pos=home.clone(),focus=new T.Vector3(-.7,0,-1.85);
const nav=navigatorFor(blocks),pressed=new Set(),ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0);
const mark=new T.Mesh(new T.RingGeometry(.16,.19,30),new T.MeshBasicMaterial({color:0x913e22,side:T.DoubleSide}));
mark.rotation.x=-Math.PI/2;mark.visible=false;scene.add(mark);
let route=[],wide=false,travelling=false,t=0,last=0,distance=27.5;
const view=document.querySelector('#view'),place=document.querySelector('#place-name');
const join=document.getElementById('join');
let destination=null;
const memory=storyMemory();
const bag=keepsakeBag(memory,()=>{
 route=[];destination=null;mark.visible=false;pressed.clear();craftMenu.open=false;sound.duck(true);
},()=>{sound.duck(false);canvas.focus()});
const dialogue=villageDialogue(document.getElementById('conversation'),memory,()=>{
 sound.duck(false);document.body.classList.remove('talking');refreshStoryMarks();canvas.focus();
},bag.give);
function refreshStoryMarks(){
 for(const {tag,character} of residents){
  const fresh=dialogue.hasNew(character);
  tag.querySelector('.story-mark').hidden=!fresh;
  tag.setAttribute('aria-description',fresh?'有新对话':'可再次交谈');
 }
}
refreshStoryMarks();
function beginTalk(resident){
 route=[];destination=null;mark.visible=false;pressed.clear();craftMenu.open=false;
 sound.duck(true);document.body.classList.add('talking');dialogue.open(resident.character);
}
function approach(resident){
 if(currentCraft||fair.active||dialogue.active)return;
 const [x,z]=resident.character.at;
 if(Math.hypot(pos.x-x,pos.z-z)<1.35){beginTalk(resident);return}
 setWide(false);craftMenu.open=false;pressed.clear();travelling=true;destination=resident;
 route=nav.path(pos,{x,z:z+.68});mark.visible=false;
}
function placeVillagerLabels(){
 labelLayer.hidden=!!currentCraft||fair.active||dialogue.active;
 if(labelLayer.hidden)return;
 for(const {tag,anchor} of residents){
  const v=anchor.clone().project(camera);
  tag.hidden=Math.abs(v.x)>.98||Math.abs(v.y)>.95||Math.abs(v.z)>1;
  tag.style.left=(50+50*v.x)+'%';tag.style.top=(50-50*v.y)+'%';
 }
}
const fair=dragonFair(scene,()=>{
  sound.setMode('dragon');
  destination=null;route=[];mark.visible=false;pressed.clear();for(const r of residents)if(r.character.inParade)r.root.visible=false;parade.visible=false;player.visible=false;
},()=>{sound.explore(pos.z);for(const r of residents)r.root.visible=true;parade.visible=true;player.visible=true;pressed.clear();refreshStoryMarks() },reduced,memory.remember,sound.cue);
const craftMenu=document.getElementById('craft-menu'),caption=document.getElementById('craft-caption');
let currentCraft=null,craftTime=0;
function inspectCraft(key){
 if(key!=='lantern')sound.setMode(key);destination=null;currentCraft=craftViews[key];craftTime=0;craftMenu.open=false;route=[];mark.visible=false;pressed.clear();
 caption.querySelector('strong').textContent=currentCraft.title;caption.querySelector('p').textContent=currentCraft.note;
 caption.hidden=false;document.body.classList.add('inspecting');document.getElementById('leave-craft').focus();
}
function leaveCraft(){
 sound.explore(pos.z);currentCraft=null;caption.hidden=true;document.body.classList.remove('inspecting');canvas.focus();
}
document.querySelectorAll('[data-craft]').forEach(b=>b.onclick=()=>inspectCraft(b.dataset.craft));
document.getElementById('leave-craft').onclick=leaveCraft;
function setWide(value){destination=null;wide=value;view.textContent=wide?'回到街上':'看全村';view.setAttribute('aria-pressed',String(wide))}
view.onclick=()=>{setWide(!wide);canvas.focus()};document.querySelector('#reset').onclick=()=>{pos.copy(home);route=[];travelling=false;mark.visible=false;setWide(false);canvas.focus()};
onkeydown=e=>{if(dialogue.active||bag.open||settings.open||villageTime.open)return;if(currentCraft){if(e.key==='Escape')leaveCraft();return}if(fair.active)return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','w','a','s','d'].includes(e.key.length===1?e.key.toLowerCase():e.key)){e.preventDefault();pressed.add(e.key.toLowerCase())}};
onkeyup=e=>pressed.delete(e.key.toLowerCase());onblur=()=>pressed.clear();
canvas.onpointerdown=e=>{
  if(fair.active||currentCraft||dialogue.active||villageTime.open)return;destination=null;craftMenu.open=false;canvas.focus();const b=canvas.getBoundingClientRect();
  ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},camera);
  const villagerHit=ray.intersectObjects(residents.map(r=>r.mesh),false)[0];
  if(villagerHit){approach(residents.find(r=>r.mesh===villagerHit.object));return}
  for(const [key,obj] of [['cloth',cloth.group],['theatre',theatre.group]]){
   if(ray.intersectObject(obj,true).length){inspectCraft(key);return}
  }
  if(!join.hidden&&ray.intersectObject(parade,true).length){fair.open();return}
  const hit=ray.ray.intersectPlane(floor,new T.Vector3());if(!hit)return;
  hit.x=T.MathUtils.clamp(hit.x,-17,17);hit.z=T.MathUtils.clamp(hit.z,-13,13);
  route=nav.path(pos,hit);
  if(route.length){const end=route.at(-1);mark.position.set(end.x,groundHeight(end.x,end.z)+.035,end.z);mark.visible=true;travelling=true}
};
// Narrow-lens miniature framing, with a soft focus falloff at the near and far edges.
const target=new T.WebGLRenderTarget(1,1,{samples:2});
target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
const settings=document.getElementById('settings');
const lensEnabled=document.getElementById('lens-enabled');
const lensStrength=document.getElementById('lens-strength');
const lensValue=document.getElementById('lens-value');
try{
 lensEnabled.checked=localStorage.getItem('ningcun.lens')!=='off';
 const saved=localStorage.getItem('ningcun.lensStrength');
 if(saved!==null&&saved.trim()!==''&&Number.isFinite(Number(saved)))lensStrength.value=saved;
}catch{}
let lensMultiplier=1;
function updateLens(){
 const percent=lensStrength.valueAsNumber;
 lensValue.value=percent+'%';
 lensStrength.setAttribute('aria-valuetext',percent+'%');
 lensStrength.disabled=!lensEnabled.checked;
 lensMultiplier=lensEnabled.checked?percent/100:0;
}
function saveLens(){
 try{
  localStorage.setItem('ningcun.lens',lensEnabled.checked?'on':'off');
  localStorage.setItem('ningcun.lensStrength',lensStrength.value);
 }catch{}
}
lensStrength.oninput=updateLens;
lensStrength.onchange=saveLens;
lensEnabled.onchange=()=>{updateLens();saveLens()};
updateLens();
document.getElementById('open-settings').onclick=()=>{
 pressed.clear();route=[];destination=null;mark.visible=false;craftMenu.open=false;
 settings.showModal();
};
document.getElementById('close-settings').onclick=()=>settings.close();
const focalPoint=home.clone(),lensAnchor=new T.Vector3(),lensProjection=new T.Vector3();
const postScene=new T.Scene(),postCamera=new T.Camera();
const post=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{map:{value:target.texture},pixel:{value:new T.Vector2()},depthMap:{value:target.depthTexture},clip:{value:new T.Vector2()},lens:{value:new T.Vector4()}},
vertexShader:'varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`uniform sampler2D map,depthMap;
uniform vec2 pixel,clip;
uniform vec4 lens; // focus distance, focus line, clear half-band, maximum radius
varying vec2 coord;
float depthAt(vec2 uv){
 float raw=texture2D(depthMap,uv).r;
 return clip.x*clip.y/(clip.y-raw*(clip.y-clip.x));
}
void main(){
 vec2 uv=coord;
 vec3 c=texture2D(map,uv).rgb;
 if(lens.w>0.){
  float depth=depthAt(uv);
  float offset=mix(uv.y-lens.y,2.6*(depth-lens.x)/lens.x,.72);
  float radius=lens.w*smoothstep(lens.z,lens.z+.43,abs(offset))*(offset<0.?1.:.85);
  if(radius>.5){
   vec3 sum=c;float total=1.;
   for(int i=0;i<16;i++){
    float n=float(i)+.5;
    vec2 disc=sqrt(n/16.)*vec2(cos(n*2.399963),sin(n*2.399963));
    vec2 tap=uv+pixel*radius*disc;
    float weight=1.-smoothstep(.025,.13,abs(depthAt(tap)-depth)/max(depth,1.));
    sum+=texture2D(map,tap).rgb*weight;total+=weight;
   }
   c=sum/total;
  }
 }
 float vig=smoothstep(.23,.72,length((uv-.5)*vec2(.94,1.)));c*=1.-.19*vig;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`});
postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),post));
function resize(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio,1.5);renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
 target.setSize(Math.round(w*dpr),Math.round(h*dpr));post.uniforms.pixel.value.set(1/target.width,1/target.height);camera.aspect=w/h;camera.updateProjectionMatrix()}
onresize=resize;resize();
function update(dt){
 let dx=Number(pressed.has('d')||pressed.has('arrowright'))-Number(pressed.has('a')||pressed.has('arrowleft'));
 let dz=Number(pressed.has('s')||pressed.has('arrowdown'))-Number(pressed.has('w')||pressed.has('arrowup'));
 if(dx||dz){destination=null;route=[];mark.visible=false;travelling=true}
 else if(route.length){const next=route[0];dx=next.x-pos.x;dz=next.z-pos.z;if(Math.hypot(dx,dz)<.0001){route.shift();if(!route.length)mark.visible=false}}
 const fromX=pos.x,fromZ=pos.z;
 const len=Math.hypot(dx,dz);
 if(len>.001){const step=Math.min(dt*2.7,route.length?len:Infinity);dx=dx/len*step;dz=dz/len*step;
 if(nav.inside(pos.x+dx,pos.z))pos.x+=dx;if(nav.inside(pos.x,pos.z+dz))pos.z+=dz}
 if(destination){
  const [x,z]=destination.character.at;
  if(Math.hypot(pos.x-x,pos.z-z)<1.35)beginTalk(destination);
  else if(!route.length)destination=null;
 }
 if(!fair.active&&!currentCraft)sound.explore(pos.z);
 sound.walk(pos.x,pos.z,Math.hypot(pos.x-fromX,pos.z-fromZ));
 const bob=reduced?0:len>.01?Math.abs(Math.sin(t*11))*.05:0;
 player.position.set(pos.x,groundHeight(pos.x,pos.z)+bob,pos.z);player.rotation.z=len>.01&&!reduced?Math.sin(t*11)*.04:0;
 const desired=currentCraft?currentCraft.at:fair.active?new T.Vector3(-.55,.22,2.62):wide?new T.Vector3(0,0,-.2):travelling?new T.Vector3(pos.x,0,pos.z-1.15):new T.Vector3(-.7,0,-1.85);
 focus.lerp(desired,1-Math.exp(-dt*2.3));
 const wanted=currentCraft?currentCraft.distance*Math.max(1,1.32/camera.aspect):fair.active?Math.max(21.4,16.7/camera.aspect):wide?Math.max(48,85/camera.aspect):(travelling?16.4:27.5)*Math.max(1,Math.min(1.5,1.22/camera.aspect));
 distance+=(wanted-distance)*(1-Math.exp(-dt*2.4));
 const pitch=(currentCraft?currentCraft.pitch:fair.active?63:wide?55:42)*Math.PI/180;
 camera.position.set(focus.x+distance*(currentCraft||fair.active?0:.10),focus.y+distance*Math.sin(pitch),focus.z+distance*Math.cos(pitch));
 camera.lookAt(focus);
 // In craft closeups cut away the foreground scenery between the lens and the exhibit.
 const near=currentCraft?Math.max(.15,camera.position.distanceTo(focus)-2.0):.15;
 if(Math.abs(camera.near-near)>.015){camera.near=near;camera.updateProjectionMatrix()}
 for(const f of flaps){
  const r=Math.hypot(f.x-pos.x,f.z-pos.z);
  if(r<13.5)f.seen=true;
  const goal=wide||reduced||f.seen?1:.13;
  f.v+=((goal-f.p)*47-f.v*10)*dt;f.p+=f.v*dt;
  f.hinge.rotation.x=(1-f.p)*-1.31;
 }
 if(!reduced){updateDragon(parade,t);crowd.forEach((g,i)=>g.rotation.z=Math.sin(t*1.6+i*2)*.018)}
 join.hidden=fair.active||wide||Math.hypot(pos.x+.6,pos.z-2.12)>4.4;
 place.textContent=wide?'宁村全景':pos.z>8?'所城河岸':pos.z<-.9&&Math.abs(pos.x)<5?'汤和庙院':pos.x>5?'东街集市':pos.x< -5?'西街铺市':'庙前街';
}
const villageTime=villageClock(scene,skyLight,sun,fill,reduced,()=>{
 pressed.clear();route=[];destination=null;mark.visible=false;craftMenu.open=false;
},crowd,seats,nav,pos);
function frame(ms){const dt=Math.min(.10,(ms-last)/1000||.016);last=ms;t+=dt;villageTime.update(dt);const steps=Math.ceil(dt/.025)||1;for(let i=0;i<steps;i++)update(dt/steps);fair.update(ms);updateStreetLife(dt,!reduced&&!fair.active&&!currentCraft&&!dialogue.active&&!bag.open,focus);camera.updateMatrixWorld();placeVillagerLabels();craftTime+=dt;
 const clock=currentCraft?craftTime:t;
 cloth.update(reduced?4:clock);theatre.update(reduced?2.2:clock);
 if(wide||fair.active||currentCraft)lensAnchor.copy(focus);
 else{lensAnchor.copy(player.position);lensAnchor.y+=.45}
 focalPoint.lerp(lensAnchor,1-Math.exp(-dt*5));
 const focalDepth=-lensProjection.copy(focalPoint).applyMatrix4(camera.matrixWorldInverse).z;
 const focalY=lensProjection.copy(focalPoint).project(camera).y*.5+.5;
 post.uniforms.clip.value.set(camera.near,camera.far);
 post.uniforms.lens.value.set(focalDepth,focalY,fair.active||wide?.24:.13,lensMultiplier*target.height*(fair.active||wide?.006:.012));
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(postScene,postCamera);requestAnimationFrame(frame)}
status.textContent='';requestAnimationFrame(frame);
