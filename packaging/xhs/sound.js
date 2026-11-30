// Perform the original note events with short-lived Web Audio voices.
export function fairSound(button,_asset,audioOutput){
 let ctx,bus,timer,origin,index=0,mode='street',quiet=false,stride=0,nextStreet=0;
 let muted=town.storage.getItem('ningcun-sound')==='off',riverbank=false;
 const active=new Set();
 const tracks=town.score;for(const notes of Object.values(tracks))notes.sort((a,b)=>a[0]-b[0]);
 function voice(kind,pitch,duration,volume,time){
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type=kind==='string'||kind==='guitar'?'triangle':'sine';
  const hz=440*2**((pitch-69)/12);osc.frequency.setValueAtTime(hz,time);
  if(kind==='drum'||kind==='wood')osc.frequency.exponentialRampToValueAtTime(hz*.55,time+duration);
  gain.gain.setValueAtTime(.0001,time);gain.gain.exponentialRampToValueAtTime(Math.max(.001,volume),time+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
  osc.connect(gain);gain.connect(bus);active.add(osc);
  osc.onended=()=>{active.delete(osc);osc.disconnect();gain.disconnect()};osc.start(time);osc.stop(time+duration);
 }
 function stop(){clearInterval(timer);timer=null;for(const osc of active)osc.stop();active.clear()}
 function pump(){
  const notes=tracks[mode],now=ctx.currentTime;
  while(true){
   const [beat,kind,pitch,dur,volume]=notes[index%notes.length];
   const time=origin+(64*Math.floor(index/notes.length)+beat)*town.beat;
   if(time>now+.15)break;
   if(time>=now)voice(kind,pitch,dur,volume,time);
   index++;
  }
 }
 function start(){
  stop();if(!ctx||muted||document.hidden)return;
  ctx.resume().catch(()=>{});origin=ctx.currentTime+.03;index=0;pump();timer=setInterval(pump,60);
 }
 function enable(){
  if(!ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   ctx=audioOutput??new Audio();bus=ctx.createGain();bus.connect(ctx.destination);duck(quiet)}
  start();paint();
 }
 function paint(){button.textContent=muted?'声音关':ctx?'声音开':'开启声音';button.setAttribute('aria-pressed',String(!!ctx&&!muted))}
 document.addEventListener('pointerdown',e=>{if(!ctx&&!muted&&e.target!==button)enable()},true);
 button.onclick=()=>{muted=ctx?!muted:false;town.storage.setItem('ningcun-sound',muted?'off':'on');if(muted)stop();else enable();paint()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(ctx)ctx.suspend().catch(()=>{})}else start()});
 function setMode(next){if(next!==mode&&tracks[next]){mode=next;start()}}
 function duck(on){quiet=on;if(bus)bus.gain.value=on?.10:.28}
 function explore(z){riverbank=z>(riverbank?7.7:8.3);setMode(riverbank?'river':'street')}
 function walk(x,z,delta){
  if(!timer||quiet)return;stride+=delta;const now=ctx.currentTime;
  if(stride>.82){stride=0;voice('wood',42,.12,.18,now)}
  if(mode==='street'&&now>nextStreet){nextStreet=now+6;
   for(const [px,pz,pitch] of [[-2,-3,69],[2,-3,71],[-7,7,61],[8,3,50]])if(Math.hypot(x-px,z-pz)<4.7){voice('string',pitch,.7,.16,now);break}}
 }
 function cue(id){if(timer&&(id==='done'||id==='formed'))voice(id==='done'?'gong':'wood',id==='done'?61:68,.4,.23,ctx.currentTime)}
 paint();return {setMode,duck,explore,walk,cue};
}
