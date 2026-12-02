import * as T from './three.module.js';
import {dragon} from './life.js';

const words='天下太平',choices=['福天丰平安','年谷下吉太','安顺平太天','康丰天福平'];
// Original choreography uses tail-first order and measures distances along one shared route.
const scores=[
 [[285,88,435,88,2],[468,154,252,154,2],[361,88,353,166,1],[353,166,321,227,1],[321,227,253,283,1],[356,158,400,228,1],[400,228,468,283,1]],
 [[250,88,470,88,4],[355,88,355,290,3],[355,148,460,213,2]],
 [[245,133,462,133,3],[363,69,347,185,2],[347,185,262,282,1],[352,161,458,278,2],[361,236,387,267,1]],
 [[242,82,468,82,2],[286,113,311,151,1],[427,110,400,153,1],[465,178,247,178,2],[356,82,356,292,3]]
];
const P=(x,y)=>({x,y}),mix=(a,b,t)=>a+(b-a)*t;
function route(points){
 const samples=[{...points[0],s:0}],marks=[0];let s=0;
 for(let i=0;i<points.length-1;i++){
  const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];
  for(let j=1;j<=24;j++){const t=j/24;
   const coord=k=>mix(b[k],c[k],t)+(t*(1-t))*((1-t)*(.5*(c[k]-a[k])-(c[k]-b[k]))+t*((c[k]-b[k])-.5*(d[k]-b[k])));
   const x=coord('x'),y=coord('y'),last=samples.at(-1);s+=Math.hypot(x-last.x,y-last.y);samples.push({x,y,s});
  }marks.push(s);
 }
 function at(v){let lo=0,hi=samples.length-1;while(lo+1<hi){const m=(lo+hi)>>1;if(samples[m].s<v)lo=m;else hi=m}const a=samples[lo],b=samples[hi],t=Math.max(0,Math.min(1,(v-a.s)/(b.s-a.s||1)));return P(mix(a.x,b.x,t),mix(a.y,b.y,t))}
 return {marks,at,samples}
}
function formation(score){return score.flatMap(([x,y,X,Y,n])=>Array.from({length:n},(_,i)=>({...P(mix(x,X,(i+.5)/n),mix(y,Y,(i+.5)/n)),angle:Math.atan2(Y-y,X-x),len:Math.hypot(X-x,Y-y)/n+1})))}

const groundScale=.018;
const origin=new T.Vector3(-.55,0,2.18);
function choreography(n,court=false){
 const prior=n?formation(scores[n-1]):Array.from({length:9},(_,j)=>({...P(court?175+j*40:-350+j*40,court?310:244),angle:0,len:38}));
 const dest=formation(scores[n]);
 const via=court
  ? [P(533,270),P(545,158),P(485,72),P(332,64),P(217,98)]
  : n?[P(558,313),P(632,206),P(560,48),P(308,39),P(191,68)]:[P(94,244),P(158,194),P(186,108)];
 return {prior,dest,path:route([...prior,...via,...dest])};
}
const dances=scores.map((_,n)=>choreography(n));
// A circle enclosing the longest, widest lantern at any turn, plus its carrier and the spectator.
const lanes=dances.map(({path,prior,dest})=>({
 radius:Math.hypot(Math.max(...[...prior,...dest].map(p=>p.len))*groundScale/2,.42)+.57,
 points:path.samples.map(p=>new T.Vector2(origin.x+(p.x-356)*groundScale,origin.z+(p.y-180)*groundScale))
}));
export function spectatorClearance(x,z){
 let gap=Infinity;
 for(const {radius,points} of lanes)for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.y-a.y;
  const t=T.MathUtils.clamp(((x-a.x)*dx+(z-a.y)*dz)/(dx*dx+dz*dz||1),0,1);
  gap=Math.min(gap,Math.hypot(x-a.x-t*dx,z-a.y-t*dz)-radius);
 }
 return gap;
}
function turn(angle,target,weight){
 return angle+Math.atan2(Math.sin(target-angle),Math.cos(target-angle))*weight;
}
export function dragonFair(scene,onEnter,onExit,reduced,onStoryEvent=()=>{},onCue=()=>{},court=false){
 const routes=court?scores.map((_,i)=>choreography(i,true)):dances;
 const id=s=>document.getElementById(s);
 const entry=id('join'),panel=id('dragon-panel'),answer=id('answers'),message=id('dragon-message'),photo=id('celebration');
 const stage=new T.Group();stage.position.copy(origin);stage.visible=false;scene.add(stage);
 const lantern=dragon();
 stage.add(lantern);
 const parts=[...lantern.userData.procession].reverse();
 let round=0,phase='idle',started=0,path,prior,dest;
 function begin(n){
  round=n;phase='dance';started=performance.now();
  answer.replaceChildren();photo.hidden=true;id('dragon-count').textContent=(n+1)+' / 4';
  message.textContent=n?'龙队正在变阵…':'龙灯入场…';
  ({prior,dest,path}=routes[n]);
  pose(0);
 }
 function pose(u){
  const eased=u*u*(3-2*u);
  parts.forEach(({pivot,piece,dancer},j)=>{
   const distance=mix(path.marks[j],path.marks.at(j-parts.length),eased);
   const p=path.at(distance),a=path.at(distance-2),b=path.at(distance+2);
   let angle=Math.atan2(b.y-a.y,b.x-a.x);
   angle=turn(angle,prior[j].angle,Math.max(0,1-u*9));
   angle=turn(angle,dest[j].angle,Math.max(0,9*u-8));
   const x=(p.x-356)*groundScale,z=(p.y-180)*groundScale;
   const hop=reduced?0:.035*Math.sin(Math.PI*u)*Math.abs(Math.sin(u*38-j*.6));
   dancer.position.set(x,hop,z+.04);dancer.scale.setScalar(.54);
   pivot.position.set(x,hop,z);pivot.rotation.y=Math.PI-angle;pivot.scale.setScalar(.54);
   const width=piece.geometry.parameters.width,height=piece.geometry.parameters.height;
   const length=mix(prior[j].len,dest[j].len,eased)*groundScale;
   // Centre each printed lantern above its own carrier. The artwork faces left in local space.
   piece.rotation.set(-1.40,0,0);
   const breadth=j===parts.length-1?1.75:1.35;
   piece.scale.set(length/(width*.54),breadth,1);
   piece.position.set(0,1.09,height*breadth*.5);
  });
 }
 function finish(){
  onCue('done');onStoryEvent('dragon.finished');phase='done';answer.replaceChildren();message.textContent='天下太平 · 合影已收入背包';photo.hidden=false;
  try{const key='ningcun-fair-stamps-v2',saved=JSON.parse(localStorage.getItem(key)||'[]');const stamps=new Set(Array.isArray(saved)?saved:[]);stamps.add(0);localStorage.setItem(key,JSON.stringify([...stamps]))}catch{}
  const report=id('report-bearer');(report&&!report.hidden?report:id('replay')).focus();
 }
 function ask(){
  onCue('formed');phase='guess';message.textContent='看龙队的阵形，拼的是哪个字？';
  for(const ch of choices[round]){
   const b=document.createElement('button');b.textContent=ch;
   b.onclick=()=>{if(phase!=='guess')return;if(ch!==words[round]){if(words[round]==='太')onStoryEvent('dragon.missedTai');b.disabled=true;message.textContent='再看一眼龙灯摆出的笔画。';return}if(round===3)finish();else begin(round+1)};
   answer.append(b);
  }
 }
 function open(){
  if(phase!=='idle')return;
  onEnter();document.body.classList.add('performing');stage.visible=true;panel.hidden=false;entry.hidden=true;begin(0);id('quit').focus();
 }
 function close(){
  if(phase==='idle')return;phase='idle';stage.visible=false;panel.hidden=true;photo.hidden=true;document.body.classList.remove('performing');onExit();entry.hidden=false;entry.focus();
 }
 entry.onclick=open;id('quit').onclick=close;id('return').onclick=close;id('replay').onclick=()=>begin(0);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&phase!=='idle'){e.preventDefault();close()}});
 return {get active(){return phase!=='idle'},open,close,origin,update(now){
  if(phase!=='dance')return;
  const u=T.MathUtils.clamp((now-started)/(reduced?140:round?6400:4400),0,1);
  pose(u);
  if(u===1)ask();
 }};
}
