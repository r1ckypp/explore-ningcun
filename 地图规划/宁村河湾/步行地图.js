import {shopIllumination} from './灯彩与杆线.js';
import {horizonShader} from './山海远景合成.js';
import {streetBreeze} from './街风.js';
import {bridgeWildlife} from './桥畔水鸟.js';
import {riverReflection} from './纸景水面.js';
import {oppositeBank} from './南河对岸.js';
import {dressRiverfront} from './河岸人家.js';
import {buildEmbankment,bankStepHeight,bankLevel,behindBankRail,bankEntry,bankTurn} from './南河埠岸.js';
import {buildHome} from './立体书/河岸民居.js';
import {villagePlay} from './整合/游村.js';
import {foldDirector} from './立体书/街区折页.js';
import {villageLife} from './河湾人间.js';
import {templeRise,templeMargin,templeBlocked,inTempleLot,templeX,gateZ,templeScale,stageZ} from './汤和庙院.js';
import horizonUrl from './远景素材/山海远景.webp';
import {landscapeGeometry} from './山脚远村.js';
import {plantFields} from './纸田作物.js';
import {fieldRidges} from './塘内田埂.js';
import {tidalFlats} from './河湾潮滩.js';
import {furnishDike} from './海塘工程.js';
import {bridgeAxis,bridgeLevel,stoneCrossing} from './城河石桥.js';
import {equipQuay,landingHeight} from './码头作业区.js';
import {placeBoats} from './河湾船舶.js';
import * as T from '../../dist/three.module.js';
import {person} from '../../dist/life.js';
import {footbridge} from '../../dist/ground.js';
import {groundMaterial,finishBridge} from './地表铺装.js';
import {characterVisibility} from './人物遮挡.js';
import {createLights} from './立体书/纸材质/日景灯光.js';
import {createPost} from './立体书/纸材质/日景合成.js';
import {patchShadowChunk} from './立体书/纸材质/街景软阴影.js';
import {QUALITY,lights as daylightLights} from './立体书/纸材质/日景参数.js';
import {mountPaperShop} from './立体书/纸材质/纸面.js';
import {populate} from './河湾景物.js';
import plan from './地形与用地.svg';
const $=id=>document.getElementById(id);
const doc=new DOMParser().parseFromString(plan,'image/svg+xml'), svg=doc.documentElement;
for(const id of ['labels','sheet']) doc.getElementById(id).remove();
svg.setAttribute('viewBox','0 114 1230 451');
svg.setAttribute('height','451');
$('paths').append(svg);
function profile(selector){
 const path=svg.querySelector(selector),len=path.getTotalLength(), rows=[];
 for(let i=0;i<=Math.ceil(len);i++){
  const p=path.getPointAtLength(Math.min(i,len));rows[Math.round(p.y)]=p.x;
 }
 return z=>rows[Math.max(114,Math.min(565,Math.round(z)))];
}
const coast=profile('#seawall path'),river=profile('#inland-water path');
function lineByX(selector){
 const path=svg.querySelector(selector),rows=[],len=path.getTotalLength();
 for(let s=0;s<=Math.ceil(len);s+=.5){const p=path.getPointAtLength(Math.min(s,len));rows[Math.round(p.x)]=p.y}
 return x=>rows[Math.round(x)]??Infinity;
}
const southRiver=lineByX('#south-river path'),bankWalk=lineByX('#river-walk path');
const ridges=fieldRidges(svg);
const dock=new Path2D('M735 420L747 420 745 409 809 404 817 466 752 472 748 442 735 442Z');
const ctx=document.createElement('canvas').getContext('2d');
const onDock=(x,z)=>ctx.isPointInPath(dock,x,z);

function bridge(x,z){return x>=575&&x<=646&&Math.abs(z-bridgeAxis(x))<8}
const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
const quayElevation=(x,z)=>4.4+4.6*smooth((coast(z)-x+21)/21);
function height(x,z,deck=true){
 if(deck){const up=templeRise(x,z)||ridges.rise(x,z);if(up>0)return height(x,z,false)+up}
 const shore=coast(z)-x,r=Math.abs(x-river(z));
 if(deck&&bridge(x,z))return bridgeLevel(x);
 if(deck){const step=bankStepHeight(southRiver,x,z);if(step!==null)return step}
 if(deck){const stair=landingHeight(x,z);if(stair!==null)return stair}
 if(onDock(x,z) && (deck||x<750))return quayElevation(x,z);
 if(shore<0)return -2.8+11.8*smooth((shore+20)/20);
 const inlandRun=14+32*smooth(1-Math.abs(z-431)/20);
 if(shore<inlandRun)return 1+8*smooth(1-shore/inlandRun);
 const delta=z-southRiver(x),southDistance=Math.abs(delta);
 const town=smooth((river(z)-x-22)/30)*smooth((575-x)/28);
 const waterfront=smooth((z-481)/26)*smooth((575-x)/12);
 const land=1+(bankLevel-1)*Math.max(town,waterfront);
 let level=land;
 if(delta<0&&Number.isFinite(delta)){
  // Cut back the terrain behind the stone faces so the masonry reads from the water.
  const blend=smooth((564-x)/1)*smooth((x-132)/6);
  if(delta>-13.5&&(!deck||delta>-11))level=T.MathUtils.lerp(land,-2,blend);
 }
 if(southDistance<11)level=Math.min(level,-2+(level+2)*smooth((southDistance-8.5)/2.5));
 const riverScale=.23+.77*smooth((z-130)/105);
 if(r<22*riverScale)level=Math.min(level,-2+3*smooth((r/riverScale-16)/6));
 return level+60*smooth((templeMargin(x,z)-5)/85)*smooth((380-z-.22*x)/200)*smooth((r-22)/110);
}
const blocks=[];
let life;
function canWalk(x,z){
 return !templeBlocked(x,z) && !behindBankRail(southRiver,x,z) && !life?.blocked(x,z) && !blocks.some(([cx,cz,w,d,yaw=0])=>{
  const dx=x-cx,dz=z-cz,c=Math.cos(yaw),s=Math.sin(yaw);
  return Math.abs(dx*c-dz*s)<w+.48 && Math.abs(dx*s+dz*c)<d+.48;
 }) && x>133&&x<819&&(z>268||inTempleLot(x,z))&&((z<517||(x<575&&z<southRiver(x)-11))&&Math.abs(z-southRiver(x))>10||bankStepHeight(southRiver,x,z)!==null)&&(x<coast(z)+3||onDock(x,z)||landingHeight(x,z)!==null)&&(Math.abs(x-river(z))>21||bridge(x,z));
}
// Most clicks stay on the street; search the nearby walkable grid only if a facade or bank interrupts the segment.
function walkingPath(start,end){
 function clear(a,b){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.6);
  for(let i=1;i<=n;i++)if(!canWalk(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;
  return true;
 }
 if(clear(start,end))return [end];
 const open=[{point:start,cost:0,score:0,prev:null}],costs=new Map();
 for(let count=0;open.length&&count<6500;count++){
  open.sort((a,b)=>b.score-a.score);const node=open.pop(),[x,z]=node.point;
  if(node.cost>(costs.get(x+','+z)??0))continue;
  const remaining=Math.hypot(end[0]-x,end[1]-z);
  if(remaining<7&&clear(node.point,end)){
   const route=[end];for(let n=node;n.prev;n=n.prev)route.push(n.point);
   return route.reverse();
  }
  for(const [dx,dz] of [[4,0],[-4,0],[0,4],[0,-4],[4,4],[4,-4],[-4,4],[-4,-4]]){
   const point=[x+dx,z+dz],key=point.join(','),cost=node.cost+Math.hypot(dx,dz);
   if(cost>=(costs.get(key)??Infinity)||!clear(node.point,point))continue;
   costs.set(key,cost);open.push({point,cost,score:cost+Math.hypot(point[0]-end[0],point[1]-end[1]),prev:node});
  }
 }
 return [];
}

const scene=new T.Scene();
scene.background=new T.Color(0xada078);
const mobileControls=typeof NINGCUN_TOUCH==='undefined'?null:NINGCUN_TOUCH;
const renderQuality=mobileControls?'low':'high';
const renderer=new T.WebGLRenderer({antialias:true,canvas:$('world')});
renderer.setPixelRatio(Math.min(mobileControls?1:1.5,devicePixelRatio));
const unit=8, camera=new T.PerspectiveCamera(27,1,.15*unit,8000);
const sky=new T.HemisphereLight(0xffeed7,0xc4a78a,1.48);scene.add(sky);
const sun=new T.DirectionalLight(0xffe2bf,2.1);
sun.position.set(335,390,572);sun.target.position.set(463,0,414);scene.add(sun,sun.target);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 Object.assign(sun.shadow.camera,{left:-420,right:420,top:330,bottom:-330,far:1050});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);
 sun.castShadow=true;sun.shadow.bias=-.0004;sun.shadow.normalBias=.1;
const fillLight=new T.DirectionalLight(0xc9def1,.5);
fillLight.position.set(5,6,-4);scene.add(fillLight);
const target=new T.WebGLRenderTarget(1,1,{samples:mobileControls?0:2});
target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
const postScene=new T.Scene(),postCamera=new T.Camera();
const horizonUniforms={panorama:{value:null},daylight:{value:1},scenicSlope:{value:0},unproject:{value:new T.Matrix4()},eye:{value:new T.Vector3()}};
const post=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{...horizonUniforms,map:{value:target.texture},foregroundBlur:{value:true},pixel:{value:new T.Vector2()},depthMap:{value:target.depthTexture},clip:{value:new T.Vector2()},lens:{value:new T.Vector4()}},
vertexShader:'varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`uniform sampler2D map,depthMap;
uniform vec2 pixel,clip;uniform bool foregroundBlur;
${horizonShader}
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
  float radius=lens.w*smoothstep(lens.z,lens.z+.43,abs(offset))*(offset<0.?float(foregroundBlur):.85);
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
 c=blendHorizon(c,uv,texture2D(depthMap,uv).r);
 float vig=smoothstep(.23,.72,length((uv-.5)*vec2(.94,1.)));c*=1.-.19*vig;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`});
postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),post));
async function start(){
 const horizonLoad=new T.TextureLoader().loadAsync(horizonUrl);
 // Open the output device during load; playback still starts on a user gesture.
 let audioOutput;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(Audio&&localStorage.getItem('ningcun-sound')!=='off'){
   audioOutput=new Audio();
   if(audioOutput.state==='running')void audioOutput.suspend().catch(()=>{});
  }
 }catch{} // Some WebViews only allow creation inside the gesture itself.
 const horizon=await horizonLoad;horizon.colorSpace=T.SRGBColorSpace;horizon.anisotropy=renderer.capabilities.getMaxAnisotropy();post.uniforms.panorama.value=horizon;
 // Lay the original folded stone bridge along the new east-west crossing.
 const originalBridge=footbridge(), deck=originalBridge.geometry;
 const deckVerts=deck.attributes.position;
 for(let i=0;i<deckVerts.count;i++){
  const u=deckVerts.getX(i),v=deckVerts.getZ(i),x=575+(v-8.5)*71/3;
  const originalY=.36*(1-((v-10)/1.5)**2);
  deckVerts.setXYZ(i,x,height(x,bridgeAxis(x))+.12+(deckVerts.getY(i)-originalY)*unit,
   bridgeAxis(x)-(u+4)*9.5);
 }
 deck.computeVertexNormals();finishBridge(originalBridge);scene.add(originalBridge);
 stoneCrossing(scene,river,blocks);
 const updateWildlife=bridgeWildlife(scene,river);
 const ground=landscapeGeometry(height);
 const terrain=new T.Mesh(ground,await groundMaterial(renderer,ground,svg,dock,unit,horizon.image,mobileControls?1:2));
 const updateWater=riverReflection(renderer,scene,camera,terrain);
 terrain.receiveShadow=true;scene.add(terrain,ridges.build(height,river,blocks));
 const crops=plantFields(scene,svg,height);
 furnishDike(scene,svg.querySelector('#seawall path'),coast,height,onDock,blocks);
 tidalFlats(scene,svg,coast);
 placeBoats(scene);
 const stairs=equipQuay(scene,blocks,terrain.material,quayElevation);
 const {setCoatWind,banyanTip,stageDeck,scenery,seasonal,squareLighting,streetLighting,courtVisit,shopVisit,shopSight,streetShops,folds}=await populate(T,scene,height,unit,blocks,svg,river,coast,terrain.material.userData.markLot);
 const breeze=streetBreeze(scene,river,setCoatWind,banyanTip);
 stairs.push(...buildEmbankment(scene,southRiver));
 await oppositeBank(scene,southRiver);
 // Separate rows at real passages. Within a row the occupied strips meet at the party walls.
 const look=new URLSearchParams(location.search).get('look');
 const villageLook=!look||look==='village';
 const streetStudy=villageLook||look==='street',daylightStudy=streetStudy||look==='heartland';
 const measureCamera=camera.clone(),photoFocus=new T.Vector3(),traveller={position:new T.Vector3()};
 const moonFill=new T.Color(0x6686c7);
 let rig,photography;
 if(daylightStudy){
  const lights=new T.Group();lights.scale.setScalar(unit);scene.add(lights);
  rig=createLights({scene:lights,unit,quality:renderQuality});
  for(const light of [sky,sun,fillLight])light.visible=false;
  for(const light of [rig.hemi,rig.key,rig.fill,rig.lantern])light.layers.enable(1);
  if(!patchShadowChunk(QUALITY[renderQuality]))throw new Error('街景软阴影着色器不兼容');
  renderer.shadowMap.type=T.BasicShadowMap;
  photography=createPost({renderer,scene,camera,measurementCamera:measureCamera,streetStudy,horizonUniforms,quality:renderQuality});
 }
 const serviceDrop=await dressRiverfront(scene,southRiver,height,blocks,scenery);
 const bankRows=[
  [[160,0],[178.95,1],[200.25,2]],
  [[220,0],[236,2],[257,1],[276.45,0]],
  [[300,1],[321.4,2]],
  [[357,2],[378,1],[397.5,0]],
  [[417.8,2],[439,1],[458.5,0],[474.4,2]]
 ];
 for(const row of bankRows){
  let previous=null;
  for(const [hx,type] of row){
   const model=buildHome(type),scale=6.7;
   const pavement=bankWalk(hx),front=[1.08,1.23,1.46][type],hz=southRiver(hx)-20.5-front*scale;
   model.root.position.set(hx,height(hx,hz),hz);model.root.scale.setScalar(scale);scene.add(model.root);
   const halfWidth=[.82,1.75,1.22][type]*scale,halfDepth=[1.09,1.24,1.46][type]*scale;
   terrain.material.userData.markLot(hx,hz,0,halfWidth*2,-halfDepth,front*scale);
   blocks.push([hx,hz,halfWidth,halfDepth]);
   if(previous){
    const left=previous.right,right=hx-halfWidth;
    const back=Math.max(previous.back,hz-halfDepth),front=Math.min(previous.front,hz+halfDepth);
    blocks.push([(left+right)/2,(back+front)/2,(right-left)/2,(front-back)/2]);
   }
   previous={right:hx+halfWidth,back:hz-halfDepth,front:hz+halfDepth};
   const stop=new T.Vector3(hx,height(hx,pavement),pavement);
   const drop=type===1?serviceDrop(model.root):null;
   folds.push({anchor:new T.Vector3(hx,model.root.position.y+6,hz),stop,pose:v=>{model.pose(v);drop?.()},near:8});
  }
 }
 const route=svg.querySelector('#street-network path');
 life=villageLife(scene,height,unit,canWalk,blocks,route,southRiver);
 let squareDaylight=1;
 for(const object of seasonal)object.visible=true;
 const updateVisibility=characterVisibility(scenery,unit);
 const avatar=person('visitor',37);avatar.traverse(o=>{o.castShadow=false});avatar.scale.setScalar(unit);scene.add(avatar);
 const shade=new T.Mesh(new T.CircleGeometry(1.7,20),new T.MeshBasicMaterial({color:0x64523b,transparent:true,opacity:.24,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
 shade.rotation.x=-Math.PI/2;scene.add(shade);
 const focus=new T.Vector3(),desired=new T.Vector3(),lensPoint=new T.Vector3();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let cameraPitch=42,distance=27.5*unit,travelling=false,goals=[];
 let x,z,overview=false,dist=0,phase=0,joyX=0,joyY=0;
 const folding=foldDirector(folds);
 function foldSetting(id,key,format){
  const input=$(id),output=$(id+'-value');
  try{
   const saved=Number(localStorage.getItem(key));
   if(Number.isInteger(saved)&&saved>=+input.min&&saved<=+input.max&&(saved-input.min)%input.step===0)input.value=saved;
  }catch{}
  function show(){
   output.value=format(input.valueAsNumber);input.setAttribute('aria-valuetext',output.value);
  }
  input.oninput=()=>{show();try{localStorage.setItem(key,input.value)}catch{}};
  show();return input;
 }
 const foldRange=foldSetting('fold-range','ningcun.foldRange',v=>(v/100).toFixed(2)+' 倍');
 const foldLimit=foldSetting('fold-limit','ningcun.foldLimit',v=>v+' 栋');
 $('replay-fold').onclick=()=>{folding.reset();crops.reset();$('settings').close()};

 let shopPause=0;
 const keys=new Set();function reset(){cameraPitch=42;x=villageLook?340:daylightStudy?352:340;z=villageLook?468:daylightStudy?457:454;shopPause=0;folding.reset();crops.reset();focus.set(x,height(x,z),z-1.85*unit);distance=27.5*unit;travelling=false;goals=[];overview=false;dist=0;keys.clear();refresh()}
 function refresh(){resize();$('map').textContent=overview?'回到人物':'全图';$('map').classList.toggle('return-view',overview)}
 reset();$('reset').onclick=reset;$('map').onclick=()=>{overview=!overview;refresh();if(overview)game.startMapGuide()};
 function goTo(point,via=[]){
   const route=[];let from=[x,z];
   for(const to of [...via,point]){
    const leg=walkingPath(from,to);
    if(!leg.length){goals=[];return false}
    route.push(...leg);from=to;
   }
   goals=route;return true;
  }
 const visit=document.createElement('button');visit.textContent='去小宅巷口';visit.id='visit-court';$('reset').after(visit);
 visit.onclick=()=>{
  overview=false;
  const turn=[340,421];
  if(z>turn[1]+4 && x<river(z)){
   const firstLeg=walkingPath([x,z],turn),lastLeg=walkingPath(turn,courtVisit);
   goals=firstLeg.length&&lastLeg.length?[...firstLeg,...lastLeg]:walkingPath([x,z],courtVisit);
  }else goals=walkingPath([x,z],courtVisit);
  refresh();
 };
 const tour=document.createElement('button');tour.id='visit-shop';tour.textContent='逛南货店和小宅';visit.after(tour);
 tour.onclick=()=>{
  overview=false;shopPause=0;goals=[];
  let from=[x,z];
  for(const stop of [shopVisit,[340,454],[340,421],courtVisit]){
   const leg=walkingPath(from,stop);
   if(!leg.length){goals=[];break}
   goals.push(...leg);from=stop;
  }
  refresh();
 };
 const streetButton=document.createElement('button');streetButton.textContent='看十字街民居';streetButton.id='visit-street-homes';visit.after(streetButton);
 streetButton.onclick=()=>{
  overview=false;goals=walkingPath([x,z],[309,423]);refresh();
 };
 const templeWalk=document.createElement('button');templeWalk.id='visit-temple-front';templeWalk.textContent='走到汤和庙前';tour.after(templeWalk);
 templeWalk.onclick=()=>{
  overview=false;
  const front=[templeX,gateZ+26],via=[];
  if(inTempleLot(x,z)&&z<gateZ+6){
   const side=templeX+(x>templeX?13:-13);
   if(z<stageZ+8&&z>stageZ-24){
    via.push([side,z],[side,stageZ+12],[templeX,stageZ+12]);
   }
   via.push([templeX,gateZ+7],[side,gateZ+13],[side,front[1]]);
  }
  if(!goTo(front,via)&&via.length)goTo(front);
  refresh();
 };
 for(const key of ['cut','theatre'])$('visit-'+key).onclick=()=>{overview=false;goals=walkingPath([x,z],game.handcraft.entries[key]);refresh()};
 $('visit-bamboo').onclick=()=>{overview=false;goals=walkingPath([x,z],game.bamboo.entry);refresh()};
 const bankButton=document.createElement('button');bankButton.id='visit-bank';bankButton.textContent='逛南河岸';tour.after(bankButton);
 bankButton.onclick=()=>{
  overview=false;goals=walkingPath([x,z],[340,bankWalk(340)]);
  if(goals.length){for(let hx=344;hx<=558;hx+=4)goals.push([hx,bankWalk(hx)])}
  refresh();
 };
 // Keep the street paving and its lighting in a craft close-up while clearing foreground props.
 for(const object of [terrain,sky,sun,fillLight])object.layers.enable(1);
 const soupSteam=[];scene.traverse(o=>{if(o.userData.steamPhase!==undefined)soupSteam.push(o)});
 const updateShopLights=shopIllumination(scene,terrain);
 const updatePaperShadow=await mountPaperShop(shopSight.root,renderer,rig?.key??sun,unit,villageLook?scene.children:streetStudy?streetShops:[]);
 let releaseStick=()=>{};
 const game=await villagePlay({stageDeck,courtVisit,audioOutput,scene,sky,sun,fill:fillLight,life,avatar,reduced,height,blocks,
  stop(){releaseStick();goals=[];keys.clear();joyX=joyY=0;overview=false;refresh()},
  onLight(daylight){squareDaylight=daylight;squareLighting(daylight,true);streetLighting(daylight);post.uniforms.daylight.value=daylight;renderer.shadowMap.needsUpdate=true},
  showMap(replay=false,directions=false){overview=true;refresh();if(!directions)game.startMapGuide(replay)},
  goTo
 });

 $('status').textContent='';
 document.querySelector('nav').addEventListener('click',e=>{if(e.target.closest('button')){game.cancelApproach();$('craft-menu').open=false}});
 onkeydown=e=>{if(game.locked)return;
  if(e.key==='Escape'&&overview&&!e.repeat&&!e.defaultPrevented){
   if($('craft-menu').open){$('craft-menu').open=false;return}
   e.preventDefault();$('map').click();$('map').focus();return;
  }
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','s','a','d','W','S','A','D'].includes(e.key)){e.preventDefault();game.cancelApproach();keys.add(e.key.toLowerCase());goals=[];refresh()}};
 onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>{keys.clear();joyX=joyY=0};
 const ray=new T.Raycaster(),surfaces=[originalBridge,terrain,...stairs];
 $('world').onpointerdown=e=>{
  if(game.locked)return;game.cancelApproach();
  const bounds=renderer.domElement.getBoundingClientRect();
  ray.setFromCamera({x:(e.clientX-bounds.left)/bounds.width*2-1,y:1-(e.clientY-bounds.top)/bounds.height*2},camera);
  const hit=ray.intersectObjects(surfaces,false)[0];if(!hit||!canWalk(hit.point.x,hit.point.z))return;
  const dest=hit.point,side=x-river(z),other=dest.x-river(dest.z);
  const via=side*other<0?(side<0?[[575,437],[646,436]]:[[646,436],[575,437]]):[];
  const sourceEntry=bankEntry(southRiver,x,z),destEntry=bankEntry(southRiver,dest.x,dest.z);
  if(sourceEntry!==destEntry){
   if(sourceEntry!==null)via.unshift(...bankTurn(southRiver,sourceEntry).reverse());
   if(destEntry!==null)via.push(...bankTurn(southRiver,destEntry));
  }
  via.push([dest.x,dest.z]);goals=[];refresh();
  let from=[x,z];
  for(const to of via){const leg=walkingPath(from,to);if(!leg.length){goals=[];return}goals.push(...leg);from=to}
 };
 const pad=$('pad');function stick(e){const b=pad.getBoundingClientRect(),a=e.clientX-b.left-b.width/2,c=e.clientY-b.top-b.height/2,k=Math.max(25,Math.hypot(a,c));joyX=a/k;joyY=-c/k}
 pad.onpointerdown=e=>{if(game.locked)return;game.cancelApproach();goals=[];refresh();pad.setPointerCapture(e.pointerId);stick(e)};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))stick(e)};pad.onpointerup=pad.onpointercancel=()=>{joyX=joyY=0};
 if(mobileControls){
  $('world').onpointerdown=null;
  releaseStick=mobileControls.bindStick($('world'),()=>{
   if(game.locked)return false;
   game.cancelApproach();goals=[];keys.clear();overview=false;refresh();return true;
  },(right,forward)=>{joyX=right;joyY=forward});
 }
 let foldShadowDirty=false,lastFoldShadow=-Infinity,lastOverviewShadow=-Infinity;
 let firstMapReady=false,firstPullback=0;
 function frame(now){
  const dt=Math.max(0,Math.min(.075,(now-last)/1000));last=now;
  const activity=game.handcraft.active?game.handcraft:game.bamboo.active?game.bamboo:game.workshop;
  if(activity.active){
   activity.frame(renderer,dt);
   requestAnimationFrame(frame);return;
  }
  let dx=0,dz=0;
  if(goals.length){const [gx,gz]=goals[0],d=Math.hypot(gx-x,gz-z);if(d<.05){if(goals[0]!==shopVisit||(shopPause+=dt)>=1.2)goals.shift()}else{dx=(gx-x)/d;dz=(gz-z)/d}}
  else{const forward=joyY+Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));
   const right=joyX+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
   dx=right;dz=-forward}
  const targetPoint=goals[0];
  const remaining=targetPoint?Math.hypot(targetPoint[0]-x,targetPoint[1]-z):Infinity;
  const visiting=goals.length>0&&goals[goals.length-1]===courtVisit;
  const nearStop=visiting?Math.min(Math.hypot(x-courtVisit[0],z-courtVisit[1]),Math.hypot(x-shopVisit[0],z-shopVisit[1])):Infinity;
  const pace=visiting?10+10*T.MathUtils.smoothstep(nearStop,26,40):20;
  const scale=Math.min(dt*pace,remaining)/Math.max(1,Math.hypot(dx,dz)),oldX=x,oldZ=z;
  if(canWalk(x+dx*scale,z))x+=dx*scale;if(canWalk(x,z+dz*scale))z+=dz*scale;
  const step=Math.hypot(x-oldX,z-oldZ);
  if(step>.001)travelling=true;else if((dx||dz)&&dt>0)goals=[];
  dist+=step*.25;phase+=dt*11;
  const y=height(x,z),walking=step>.001&&!reduced;
  crops.update(x,z,dt,reduced||overview||!!game.view,foldRange.valueAsNumber/100);
  if(!game.view)life.update(dt,x,z,reduced,game.minutes);
  avatar.position.set(x,y+(walking?Math.abs(Math.sin(phase))*.4:0),z);
  avatar.rotation.z=walking?Math.sin(phase)*.04:0;shade.position.set(x+.65,y+.14,z+.35);
  const exhibit=game.view;
  if(exhibit)desired.copy(exhibit.at);else if(overview)desired.set(453,0,260);else desired.set(x,y,z-1.15*unit);
  // Open the first view gradually so newly visible geometry uploads across frames.
  const firstMap=overview&&!exhibit&&!firstMapReady;
  if(firstMap)firstPullback+=dt;else firstPullback=0;
  const reveal=firstMap ? .16+.84*T.MathUtils.smoothstep(firstPullback,0,.6) : 1;
  const blend=1-Math.exp(-dt*2.3*reveal);if(exhibit)focus.copy(desired);else focus.lerp(desired,blend);
  const wanted=overview?Math.max(790,1830/camera.aspect):(travelling?16.4:27.5)*unit*Math.max(1,Math.min(1.5,1.22/camera.aspect));
  if(exhibit)distance=exhibit.distance*Math.max(1,1.42/camera.aspect);else distance+=(wanted-distance)*blend;
  const laneView=1-T.MathUtils.smoothstep(Math.hypot(focus.x-courtVisit[0],focus.z+1.15*unit-courtVisit[1]),3,13);
  const targetPitch=overview?28:42-13*laneView;
  if(exhibit)cameraPitch=exhibit.pitch;else cameraPitch+=(targetPitch-cameraPitch)*blend;
  post.uniforms.scenicSlope.value+=((overview&&!exhibit?0.42:0)-post.uniforms.scenicSlope.value)*blend;
  const pitch=cameraPitch*Math.PI/180;
  camera.position.set(focus.x+(exhibit?0:.10)*distance,focus.y+distance*Math.sin(pitch),focus.z+(exhibit?.fromNorth?-1:1)*distance*Math.cos(pitch));camera.lookAt(focus);
  camera.layers.set(exhibit?.craft?1:0);
  if(exhibit?.craft)camera.layers.enable(exhibit.layer);
  const near=exhibit?.craft?Math.max(1,distance-10):.15*unit;
  if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
  camera.updateMatrixWorld();
  post.uniforms.unproject.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);post.uniforms.eye.value.copy(camera.position);

  lensPoint.copy(exhibit||overview?focus:avatar.position);if(!exhibit)lensPoint.y+=.45*unit;
  const depth=-lensPoint.clone().applyMatrix4(camera.matrixWorldInverse).z;
  post.uniforms.clip.value.set(camera.near,camera.far);
  post.uniforms.foregroundBlur.value=!overview||!!exhibit;
  post.uniforms.lens.value.set(depth,lensPoint.project(camera).y*.5+.5,overview||exhibit?.24:.13,game.lens*target.height*(overview?.006:.012));
  if(folding.update(camera,x,z,overview,reduced,dt,foldRange.valueAsNumber/100,foldLimit.valueAsNumber))foldShadowDirty=true;
  if(foldShadowDirty&&now-lastFoldShadow>=120){
   renderer.shadowMap.needsUpdate=true;foldShadowDirty=false;lastFoldShadow=now;
  }
  if(daylightStudy){
   measureCamera.position.copy(camera.position).divideScalar(unit);
   measureCamera.quaternion.copy(camera.quaternion);
   measureCamera.near=camera.near/unit;measureCamera.far=camera.far/unit;
   measureCamera.aspect=camera.aspect;measureCamera.fov=camera.fov;measureCamera.updateMatrixWorld();
   traveller.position.copy(avatar.position).divideScalar(unit);
   rig.update(dt,traveller,measureCamera);
   if(villageLook){
    rig.key.color.set(daylightLights.key.color);
    rig.fill.color.set(daylightLights.fill.color);
    rig.hemi.color.set(daylightLights.hemi.sky);
    rig.hemi.groundColor.set(daylightLights.hemi.ground);
    photography.blurScale=game.lens/.30;
    const night=1-squareDaylight;
    photography.night=night;
    rig.lantern.intensity*=1-.88*night;
    for(const [light,source] of [[rig.key,sun],[rig.hemi,sky],[rig.fill,fillLight]]){
     light.color.lerp(source.color,night);
     light.intensity=T.MathUtils.lerp(light.intensity,source.intensity,night);
    }
    rig.hemi.groundColor.lerp(sky.groundColor,night);
    rig.fill.color.lerp(moonFill,night);
   }
   photoFocus.copy(traveller.position);photoFocus.y+=.36;
   if(villageLook&&(overview||exhibit))photoFocus.copy(focus).divideScalar(unit);
   photography.edgeFadeScale=T.MathUtils.lerp(photography.edgeFadeScale,overview && !exhibit ? .18 : 1,blend);
   photography.foregroundBlur=post.uniforms.foregroundBlur.value;
   photography.setFocus(photoFocus);
  }
  for(const wisp of soupSteam){
   const t=((reduced ? .35 : now*.00059)+wisp.userData.steamPhase)%1;
   wisp.position.y=.35+t*.13;wisp.scale.setScalar(.09+.91*Math.sin(Math.PI*t));
   wisp.visible=game.minutes>=360 && game.minutes<1320;
  }
  updateShopLights(squareDaylight,focus.x,focus.z);
  updatePaperShadow();
  updateVisibility(camera,avatar,overview,dt,Math.hypot(x-shopVisit[0],z-shopVisit[1])<32 && z>=shopVisit[1]-5?shopSight:null);
  $('place-name').textContent=z>516&&x<580?'南河岸民居':Math.hypot(x-courtVisit[0],z-courtVisit[1])<8?'小宅巷口':landingHeight(x,z)!==null?'码头石阶':onDock(x,z)&&x>768?'码头':Math.abs(coast(z)-x)<36?'海塘':bridge(x,z)?'城河桥':x>river(z)?'堤内田路':inTempleLot(x,z)?'汤和庙院':x>366?'庙前街':'十字街一带';
  shade.visible=avatar.visible;const busy=game.update(dt,now,camera,x,z,overview,step,true);
  breeze(dt,travelling&&!busy&&!reduced,game.minutes,focus.x,focus.z,overview);
  const reach=distance*Math.max(1,camera.aspect)*.34;
  const seeWater=overview||Math.abs(focus.x-river(focus.z))<reach+22||Math.abs(focus.z-southRiver(focus.x))<reach+12||focus.x>river(focus.z);
  updateWildlife(reduced?0:now*.001,overview||Math.hypot(focus.x-610,focus.z-437)<reach+68);
  const mirrorGain=firstMap?T.MathUtils.smoothstep(firstPullback,.65,1):1;
  if(firstMap&&mirrorGain===1)firstMapReady=true;
  updateWater(now,focus.x>coast(focus.z)?-2.8:-2,seeWater,reduced,squareDaylight,overview&&!exhibit,mirrorGain);
  $('distance').textContent=Math.round(dist)+' 米';
  if(daylightStudy){
   if(!overview||exhibit){
    renderer.shadowMap.needsUpdate=true;
    lastOverviewShadow=-Infinity;
   }else{
    // Keep moving shadows current during the pullback, then reuse them between distant frames.
    const interval=Math.abs(distance-wanted)>wanted*.02?120:500;
    if(now-lastOverviewShadow>=interval)renderer.shadowMap.needsUpdate=true;
    if(renderer.shadowMap.needsUpdate)lastOverviewShadow=now;
   }
   photography.render(dt);
  }
  else {renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(postScene,postCamera)}
  requestAnimationFrame(frame)
 }
 function resize(){
  const inset=overview && innerWidth/innerHeight<1.15;
  const canvas=renderer.domElement,h=inset?Math.round(innerWidth/1.65):innerHeight;
  canvas.style.height=h+'px';canvas.style.marginTop=inset?Math.floor((innerHeight-h)/2)+'px':'0';
  document.body.style.background=inset?'#c8b890':'';
  if(target.width===Math.floor(innerWidth*renderer.getPixelRatio()) && target.height===Math.floor(h*renderer.getPixelRatio()) && camera.aspect===innerWidth/h)return;
  renderer.setSize(innerWidth,h,false);target.setSize(renderer.domElement.width,renderer.domElement.height);post.uniforms.pixel.value.set(1/target.width,1/target.height);camera.aspect=innerWidth/h;camera.updateProjectionMatrix()}onresize=resize;resize();let last=performance.now();requestAnimationFrame(frame)
}
start().catch(e=>{$('status').textContent='地图载入失败，请使用支持 WebGL 2 的浏览器重新打开。';$('place-name').textContent='地图载入失败';console.error(e)});
