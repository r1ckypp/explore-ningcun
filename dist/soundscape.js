// Original arrangements share a 96 BPM pulse. Starting at the same transport
// position keeps the outgoing drums and incoming melody together during a fade.
const tracks=['street','dragon','cut','cloth','theatre','river'];
const outdoors=id=>id==='street'||id==='river';
const corners=[
 {x:-2.3,z:-2.65,clip:'street-strings'},
 {x:1.7,z:-3.3,clip:'street-strings'},
 {x:-7.2,z:7.1,clip:'street-gong'},
 {x:8,z:2.6,clip:'street-guitar'}
];
export function fairSound(button,asset=path=>path){
 let riverbank=false;
 let ctx,master,music,ambient,epoch=0,mode='street',muted=false,serial=0;
 let musicStartsAfter=0;
 let nextStreet=0,stride=0,lastStep=-1,quiet=false;
 const cache=new Map(),loops=new Map();
 try{muted=localStorage.getItem('ningcun-sound')==='off'}catch{}
 function paint(){
  button.textContent=!ctx&&!muted?'开启声音':muted?'声音关':'声音开';
  button.setAttribute('aria-pressed',String(!!ctx&&!muted));
 }
 function glide(param,value,duration){
  const now=ctx.currentTime;
  if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);
  else{const current=param.value;param.cancelScheduledValues(now);param.setValueAtTime(current,now)}
  param.linearRampToValueAtTime(value,now+duration);
 }
 function load(id){
  if(!cache.has(id))cache.set(id,fetch(asset('./audio/'+id+'.mp3')).then(r=>{
   if(!r.ok)throw Error(r.statusText);return r.arrayBuffer()
  }).then(data=>ctx.decodeAudioData(data)).catch(error=>{cache.delete(id);throw error}));
  return cache.get(id);
 }
 async function mix(){
  const revision=++serial,id=mode;
  if(!ctx||muted)return;
  const buffer=await load(id).catch(()=>null);
  if(!buffer||revision!==serial||muted)return;
  const now=Math.max(ctx.currentTime,musicStartsAfter),fade=id==='theatre'?.22:1.8;
  if(!loops.has(id)){
   const gain=ctx.createGain();gain.gain.value=0;gain.connect(music);
   const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(gain);
   source.start(now,(now-epoch)%buffer.duration);
   loops.set(id,{source,gain});
  }
  for(const [key,stem] of loops)glide(stem.gain.gain,key===id?1:0,fade);
 }
 function init(){
  if(!ctx){
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   ctx=new Audio();master=ctx.createGain();master.gain.value=.68;master.connect(ctx.destination);
   music=ctx.createGain();music.gain.value=quiet?.23:.61;music.connect(master);
   ambient=ctx.createGain();ambient.gain.value=quiet||!outdoors(mode)?0:1;ambient.connect(master);
   epoch=ctx.currentTime;nextStreet=epoch+3;
   void mix();for(const id of [...tracks,'step-stone','step-wood'])void load(id).catch(()=>{});
  }
  if(!document.hidden)void ctx.resume().catch(()=>{});
  paint();
 }
 function gesture(e){if(!muted&&e.target!==button&&(!ctx||ctx.state!=='running'))init()}
 document.addEventListener('pointerdown',gesture,true);document.addEventListener('click',gesture,true);document.addEventListener('keydown',gesture,true);
 button.onclick=()=>{
  if(!ctx||muted){muted=false;init();if(ctx){glide(master.gain,.68,.18);void mix()}}
  else{muted=true;serial++;glide(master.gain,0,.12)}
  try{localStorage.setItem('ningcun-sound',muted?'off':'on')}catch{}
  paint()
 };
 document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)void ctx.suspend().catch(()=>{});else if(!muted)void ctx.resume().catch(()=>{})});
 function setMode(id){
  if(mode===id)return;
  const theatreChange=id==='theatre'||mode==='theatre';
  mode=id;stride=0;if(!ctx)return;
  if(theatreChange){
   // Finish the outgoing cue before starting the next one, even on a quick exit.
   musicStartsAfter=ctx.currentTime+.08;
   for(const {source,gain} of loops.values()){
    glide(gain.gain,0,.08);source.onended=()=>{source.disconnect();gain.disconnect()};source.stop(musicStartsAfter);
   }
   loops.clear();
  }
  nextStreet=ctx.currentTime+3;glide(ambient.gain,outdoors(id)&&!quiet?1:0,theatreChange?.08:.32);void mix()
 }
 function duck(value){
  quiet=value;if(!ctx)return;glide(music.gain,value?.23:.61,.55);
  glide(ambient.gain,outdoors(mode)&&!value?1:0,.28);nextStreet=ctx.currentTime+4;
 }
 async function oneShot(id,volume,pan,rate,bus,streetOnly=false){
  if(!ctx||muted||ctx.state!=='running')return;
  const buffer=await load(id).catch(()=>null);
  if(!buffer||muted||ctx.state!=='running'||streetOnly&&(!outdoors(mode)||quiet))return;
  const src=ctx.createBufferSource(),gain=ctx.createGain(),position=ctx.createStereoPanner();
  gain.gain.value=volume;position.pan.value=pan;src.buffer=buffer;src.playbackRate.value=rate;
  src.connect(gain);gain.connect(position);position.connect(bus);src.onended=()=>{src.disconnect();gain.disconnect();position.disconnect()};src.start();
 }
 function walk(x,z,delta){
  if(!ctx||muted||ctx.state!=='running'||quiet||!outdoors(mode))return;
  stride+=delta;
  if(stride>.82&&ctx.currentTime-lastStep>.24){
   stride=0;lastStep=ctx.currentTime;void oneShot('step-stone',.19,0,.85+Math.random()*.32,ambient,true);
  }
  if(mode==='river'||ctx.currentTime<nextStreet)return;
  const audible=corners.map(c=>({c,d:Math.hypot(x-c.x,z-c.z)})).filter(v=>v.d<4.7).sort((a,b)=>a.d-b.d);
  if(!audible.length){nextStreet=ctx.currentTime+.9;return}
  const {c,d}=audible[Math.random()<.25&&audible.length>1?1:0];
  nextStreet=ctx.currentTime+5+Math.random()*5;
  void oneShot(c.clip,.45*Math.max(.15,1-d/5),Math.max(-.85,Math.min(.85,(c.x-x)/4)),1,ambient,true)
 }
 function cue(id){
  if(!ctx)return;
  if(id==='done')void oneShot('street-gong',.43,0,1,master);
  if(id==='formed')void oneShot('step-wood',.26,0,1.32,master);
 }
 function explore(z){
  riverbank=riverbank?z>7.7:z>8.3;
  setMode(riverbank?'river':'street');
 }
 paint();return {setMode,explore,duck,walk,cue}
}
