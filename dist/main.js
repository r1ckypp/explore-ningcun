import * as T from './three.module.js';
import {architecture} from './architecture.js';
import {person,dragon,updateDragon,prop} from './life.js';
import {planting} from './planting.js';
import {ground,groundHeight} from './ground.js';
import {navigatorFor} from './navigation.js';

const canvas=document.querySelector('#world'),status=document.querySelector('#status');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,1,.15,340);
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}
catch(error){status.textContent='浏览器需要启用 WebGL 2 才能展开纸景。';throw error}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
scene.background=new T.Color(0x9c794d);
scene.add(new T.HemisphereLight(0xffeed7,0xc4a78a,1.48));
const sun=new T.DirectionalLight(0xffe2bf,2.10);sun.position.set(-10,18,8);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-23,right:23,top:20,bottom:-20,near:.2,far:65});
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.014;sun.shadow.bias=-.00015;
scene.add(sun,sun.target);
const fill=new T.DirectionalLight(0xc9def1,.5);fill.position.set(5,6,-4);scene.add(fill);
scene.add(ground(),planting());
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
for(const [i,[x,z,s]] of [[-3.7,-5.4,1.2],[3.5,-7.4,1.05],[-4.2,6.4,1.24],[3.7,5.8,.95],[-8.3,4.8,1.2],[-10.9,-4.9,.95],[10.8,2.8,.92],[-12.8,7.8,1.18],[12,7,1.2],[14.5,4.2,1.3],[-5.4,-10.4,1.1],[5.4,-10.9,1.3],[8,11.9,1],[-11,12.4,1.2],[-14.6,-5.6,1.2],[14.8,-9.8,1.1]].entries()){
  const tree=prop('tree',i+2);tree.scale.setScalar(s);piece(tree,x,z,(i%3-1)*.17,[.32,.32]);
}
for(const [i,[x,z]] of [[-5.9,.4],[6.65,1],[-10,1.9],[8.9,4.35]].entries())piece(prop('stall',i),x,z,0,[1.25,.75]);
for(const [i,[x,z]] of [[-2.4,-.6],[2,-.6],[-4.9,3.7],[5.4,3.9],[-9,0],[9.8,1],[-3.1,-6],[2.9,-6]].entries())piece(prop('lantern',i),x,z,0,[.15,.15]);
const parade=dragon();piece(parade,-.6,2.12,0,null,false);
for(const [i,[x,z]] of [[-3.8,3.4],[-4.45,3.8],[2.8,3.4],[3.6,3.8],[4.2,1.1],[-5.1,1.25],[5.95,1.75],[-1.7,-3.2],[1.2,-3.8],[3.9,-1.85],[-7.1,-.7],[8.2,2.6],[-7,5.6],[-9.7,3.1],[.5,-5.2],[2,6.5],[-3.4,7.6],[9,5.55]].entries()){
  const g=person(i%6===0?'vendor':'local',i+3);piece(g,x,z,(i%5-2)*.13,null,false);crowd.push(g);
}
const player=person('visitor',37);scene.add(player);
const home=new T.Vector3(-1.75,0,3.95),pos=home.clone(),focus=new T.Vector3(-.7,0,-1.85);
const nav=navigatorFor(blocks),pressed=new Set(),ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0);
const mark=new T.Mesh(new T.RingGeometry(.16,.19,30),new T.MeshBasicMaterial({color:0x913e22,side:T.DoubleSide}));
mark.rotation.x=-Math.PI/2;mark.visible=false;scene.add(mark);
let route=[],wide=false,travelling=false,t=0,last=0,distance=27.5;
const view=document.querySelector('#view'),place=document.querySelector('#place');
function setWide(value){wide=value;view.textContent=wide?'回到街上':'看全村';view.setAttribute('aria-pressed',String(wide))}
view.onclick=()=>{setWide(!wide);canvas.focus()};document.querySelector('#reset').onclick=()=>{pos.copy(home);route=[];travelling=false;mark.visible=false;setWide(false);canvas.focus()};
onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','w','a','s','d'].includes(e.key.length===1?e.key.toLowerCase():e.key)){e.preventDefault();pressed.add(e.key.toLowerCase())}};
onkeyup=e=>pressed.delete(e.key.toLowerCase());onblur=()=>pressed.clear();
canvas.onpointerdown=e=>{
  canvas.focus();const b=canvas.getBoundingClientRect();
  ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},camera);
  const hit=ray.ray.intersectPlane(floor,new T.Vector3());if(!hit)return;
  hit.x=T.MathUtils.clamp(hit.x,-17,17);hit.z=T.MathUtils.clamp(hit.z,-13,13);
  route=nav.path(pos,hit);
  if(route.length){const end=route.at(-1);mark.position.set(end.x,groundHeight(end.x,end.z)+.035,end.z);mark.visible=true;travelling=true}
};
// Narrow-lens miniature framing, with a soft focus falloff at the near and far edges.
const target=new T.WebGLRenderTarget(1,1,{samples:2});
const postScene=new T.Scene(),postCamera=new T.Camera();
const post=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{map:{value:target.texture},pixel:{value:new T.Vector2()}},
vertexShader:'varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`uniform sampler2D map;uniform vec2 pixel;varying vec2 coord;
void main(){
 vec2 uv=coord;float radius=smoothstep(.28,.55,abs(uv.y-.50))*2.5;
 vec2 stepSize=pixel*radius;vec3 c=texture2D(map,uv).rgb*.28;
 for(int i=0;i<8;i++){float a=float(i)*.785398; c+=texture2D(map,uv+stepSize*vec2(cos(a),sin(a))).rgb*.09;}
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
 if(dx||dz){route=[];mark.visible=false;travelling=true}
 else if(route.length){const next=route[0];dx=next.x-pos.x;dz=next.z-pos.z;if(Math.hypot(dx,dz)<.095){route.shift();if(!route.length)mark.visible=false}}
 const len=Math.hypot(dx,dz);
 if(len>.001){const step=Math.min(dt*2.7,route.length?len:Infinity);dx=dx/len*step;dz=dz/len*step;
 if(nav.inside(pos.x+dx,pos.z))pos.x+=dx;if(nav.inside(pos.x,pos.z+dz))pos.z+=dz}
 const bob=reduced?0:len>.01?Math.abs(Math.sin(t*11))*.05:0;
 player.position.set(pos.x,groundHeight(pos.x,pos.z)+bob,pos.z);player.rotation.z=len>.01&&!reduced?Math.sin(t*11)*.04:0;
 const desired=wide?new T.Vector3(0,0,-.2):travelling?new T.Vector3(pos.x,0,pos.z-1.15):new T.Vector3(-.7,0,-1.85);
 focus.lerp(desired,1-Math.exp(-dt*2.3));
 const wanted=wide?Math.max(48,85/camera.aspect):(travelling?16.4:27.5)*Math.max(1,Math.min(1.5,1.22/camera.aspect));
 distance+=(wanted-distance)*(1-Math.exp(-dt*2.4));
 const pitch=(wide?55:42)*Math.PI/180;
 camera.position.set(focus.x+distance*.10,focus.y+distance*Math.sin(pitch),focus.z+distance*Math.cos(pitch));
 camera.lookAt(focus);
 for(const f of flaps){
  const r=Math.hypot(f.x-pos.x,f.z-pos.z);
  if(r<13.5)f.seen=true;
  const goal=wide||reduced||f.seen?1:.13;
  f.v+=((goal-f.p)*47-f.v*10)*dt;f.p+=f.v*dt;
  f.hinge.rotation.x=(1-f.p)*-1.31;
 }
 if(!reduced){updateDragon(parade,t);crowd.forEach((g,i)=>g.rotation.z=Math.sin(t*1.6+i*2)*.018)}
 place.textContent=wide?'宁村全景':pos.z>8?'所城河岸':pos.z<-.9&&Math.abs(pos.x)<5?'汤和庙院':pos.x>5?'东街集市':pos.x< -5?'西街铺市':'庙前街';
}
function frame(ms){const dt=Math.min(.10,(ms-last)/1000||.016);last=ms;t+=dt;const steps=Math.ceil(dt/.025)||1;for(let i=0;i<steps;i++)update(dt/steps);renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(postScene,postCamera);requestAnimationFrame(frame)}
status.textContent='';requestAnimationFrame(frame);
