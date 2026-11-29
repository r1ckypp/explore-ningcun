import * as T from './three.module.js';

const wrap=minutes=>(minutes%1440+1440)%1440;
function format(minutes){
  const value=wrap(Math.round(minutes));
  return [Math.floor(value/60),value%60].map(n=>String(n).padStart(2,'0')).join(':');
}
export function villageClock(scene,sky,sun,fill,reduced,stopWalking,crowd,seats,nav,player,world={}){
  const dialog=document.querySelector('#village-clock'),slider=document.querySelector('#clock-range');
  const preview=document.querySelector('#clock-preview'),face=document.querySelector('#clock-face');
  const lamps=new Set(),localLights=[];
  scene.traverse(object=>{
    const {material}=object;
    if(object.isPointLight && object.userData.lampPower)localLights.push(object);
    for(const mat of Array.isArray(material)?material:[material])if(mat?.userData.lampColor)lamps.add(mat);
  });
  let minutes=600,transition=null;
  try{
    const saved=localStorage.getItem('ningcun.minute');
    if(saved!==null&&/^[0-9]+$/.test(saved)&&+saved<1440&&+saved%15===0)minutes=+saved;
  }catch{}
  const nightSky=new T.Color(0xa5b6da),daySky=new T.Color(0xffeed7);
  const nightSoil=new T.Color(0x83899e),daySoil=new T.Color(0xc4a78a);
  const moon=new T.Color(0xb3c8f0),sunset=new T.Color(0xffb174),daySun=new T.Color(0xffe2bf);
  const nightHaze=new T.Color(0x272e47),dayHaze=scene.background.clone();
  function illuminate(time){
    const angle=(time-360)*Math.PI/720,altitude=Math.sin(angle);
    const daylight=T.MathUtils.smoothstep(altitude,-.22,.32);
    sky.color.copy(nightSky).lerp(daySky,daylight);
    sky.groundColor.copy(nightSoil).lerp(daySoil,daylight);
    sky.intensity=.84+.64*daylight;fill.intensity=.30+.20*daylight;
    sun.color.copy(moon).lerp(sunset,daylight).lerp(daySun,T.MathUtils.smoothstep(altitude,.1,.75));
    sun.intensity=.45+1.65*T.MathUtils.smoothstep(altitude,-.12,.66);
    sun.position.set(-18*Math.cos(angle),4+16*Math.max(0,altitude),8).multiplyScalar(world.lightScale??1).add(sun.target.position);
    world.onLight?.(daylight);
    scene.background.copy(nightHaze).lerp(dayHaze,daylight);
    const glow=1-T.MathUtils.smoothstep(altitude,-.14,.04);
    function brightness({lampPower=1,closingHour}){
      const open=closingHour===undefined?1:T.MathUtils.smoothstep(time/60,5,6)*(1-T.MathUtils.smoothstep(time/60,closingHour,closingHour+.5));
      return glow*lampPower*open;
    }
    for(const mat of lamps){
      mat.emissive.setHex(mat.userData.lampColor);
      mat.emissiveIntensity=brightness(mat.userData);
    }
    for(const light of localLights)light.intensity=brightness(light.userData);
  }
  function showSelection(){
    const label=format(360+15*slider.valueAsNumber);
    preview.value=label;slider.setAttribute('aria-valuetext',label);
  }
  function choose(time){slider.value=wrap(time-360)/15;showSelection()}
  document.querySelector('#place').onclick=()=>{
    if(transition)return;stopWalking();choose(minutes);dialog.showModal();slider.focus();
  };
  slider.oninput=showSelection;
  for(const button of dialog.querySelectorAll('[data-minute]'))button.onclick=()=>choose(+button.dataset.minute);
  document.querySelector('#clock-cancel').onclick=()=>dialog.close();
  // Exchange nearby spectator spots along opposite arcs. Reserve each swept route during the jump.
  function crossings(){
    const roots=crowd.map(person=>person.parent.parent),used=new Set(),paths=[];
    for(const a of roots){
      if(used.has(a)||a.position.distanceTo(player)>12)continue;
      for(const b of roots){
        const dx=b.position.x-a.position.x,dz=b.position.z-a.position.z,len=Math.hypot(dx,dz);
        if(used.has(b)||len<1.05||len>3.5)continue;
        const ax=a.position.x,az=a.position.z;
        const point=(t,side)=>({x:ax+dx*t-side*dz/len*.33*Math.sin(t*Math.PI),z:az+dz*t+side*dx/len*.33*Math.sin(t*Math.PI)});
        const samples=[];
        for(let i=0;i<=12;i++)for(const side of [-1,1])samples.push(point(i/12,side));
        if(samples.some(p=>!nav.inside(p.x,p.z)||Math.hypot(p.x-player.x,p.z-player.z)<.5||
          seats.some(s=>Math.hypot(s.x-ax,s.z-az)>.01&&Math.hypot(s.x-b.position.x,s.z-b.position.z)>.01&&Math.hypot(p.x-s.x,p.z-s.z)<.39)||
          paths.some(path=>path.samples.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<.42))))continue;
        paths.push({a,b,point,samples});used.add(a);used.add(b);break;
      }
      if(paths.length===4)break;
    }
    return paths;
  }
  document.querySelector('#clock-apply').onclick=()=>{
    const goal=wrap(360+15*slider.valueAsNumber);
    if(goal===minutes){dialog.close();return}
    const delta=(goal-minutes+2160)%1440-720;
    transition={start:minutes,delta:delta===-720?720:delta,goal,t:0,paths:reduced?[]:(world.crossings??crossings)()};
    dialog.close();
  };
  face.textContent=format(minutes);illuminate(minutes);
  return {
    get minutes(){return minutes},
    get open(){return dialog.open||!!transition},
    update(dt){
      if(!transition)return;
      const jump=transition;
      jump.t=Math.min(1,jump.t+(reduced?1:dt/1.65));
      const t=jump.t,u=t*t*(3-2*t);
      minutes=wrap(jump.start+jump.delta*u);
      illuminate(minutes);face.textContent=format(minutes);
      for(const {a,b,point} of jump.paths){
        const p=point(u,1),q=point(1-u,-1),lift=.045*Math.abs(Math.sin(Math.PI*8*t));
        a.position.set(p.x,(p.y??0)+lift,p.z);b.position.set(q.x,(q.y??0)+lift,q.z);
      }
      if(t===1){
        minutes=jump.goal;transition=null;
        try{localStorage.setItem('ningcun.minute',String(minutes))}catch{}
      }
    }
  };
}
