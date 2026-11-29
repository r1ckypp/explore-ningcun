// Road positions are sampled from the same centreline used by the village tour.
export function streetWalkers(road, spawn, height, clear) {
 const range = (lo, hi) => lo + Math.random() * (hi - lo);
 const length = road.getTotalLength();
 const people = [];
 function roadPoint(distance, lane) {
  const p = road.getPointAtLength(distance);
  return {x:p.x, z:p.y + lane};
 }
 function openSegment(a, b) {
  const steps = Math.max(1, Math.ceil(Math.hypot(b.x-a.x, b.z-a.z) / 1.4));
  for (let i=1; i<=steps; i++) {
   if (!clear(a.x+(b.x-a.x)*i/steps, a.z+(b.z-a.z)*i/steps)) return false;
  }
  return true;
 }
 const perDistrict = 5;
 for (const [district, centre] of [43,120,204,277,361,421,550,623].entries()) {
  for (let i=0; i<perDistrict; i++) {
   for (let attempt=0; attempt<48; attempt++) {
    const offset = attempt<8 ? (i-2)*9+range(-3,3) : range(-31,31);
    const p = roadPoint(centre+offset, range(-5.5,5.5));
    if (!clear(p.x,p.z) || people.some(w=>Math.hypot(w.pos.x-p.x,w.pos.z-p.z)<4)) continue;
    const figure = spawn(district*perDistrict+i,p);
    people.push({figure, pos:figure.position, centre, target:null, speed:range(3.4,5.6),
     wait:range(.1,2.3), ready:range(1,5), partner:null, face:0, phase:range(0,6), talkEnd:0});
    break;
   }
  }
 }
 function pickWalk(w) {
  for (let attempt=0; attempt<5; attempt++) {
   const p = roadPoint(Math.max(1,Math.min(length-1,w.centre+range(-33,33))),range(-6,6));
   if (Math.hypot(w.pos.x-p.x,w.pos.z-p.z)>5 && openSegment(w.pos,p)) return p;
  }
  return null;
 }
 let time=0, nextMeeting=0;
 function meet() {
  for (const [i,a] of people.entries()) {
   if (a.partner || time<a.ready) continue;
   for (let j=i+1; j<people.length; j++) {
    const b=people[j], gap=Math.hypot(b.pos.x-a.pos.x,b.pos.z-a.pos.z);
    if (b.partner || time<b.ready || gap<3.4 || gap>7 || Math.random()>.48 || !openSegment(a.pos,b.pos)) continue;
    a.partner=b; b.partner=a;
    a.target=b.target=null;
    a.talkEnd=b.talkEnd=time+range(2,5);
    a.phase=0; b.phase=Math.PI;
    break;
   }
  }
 }
 return function update(dt, reduced) {
  if (reduced) return;
  time+=dt;
  if (time>=nextMeeting) {meet(); nextMeeting=time+range(.65,1.25)}
  for (const w of people) {
   const {pos,figure}=w;
   let lift=0, tilt=0;
   if (w.partner && time>=w.talkEnd) {
    w.partner=null; w.ready=time+range(10,23); w.wait=range(.15,1.4);
   }
   if (w.partner) {
    w.face=Math.tanh((w.partner.pos.x-pos.x)/2)*.58;
    tilt=.06*Math.max(0,Math.sin(time*2.8+w.phase))*Math.sign(w.face);
   } else if (w.target) {
    const dx=w.target.x-pos.x, dz=w.target.z-pos.z, distance=Math.hypot(dx,dz);
    const step=Math.min(w.speed*dt,distance), ratio=distance ? step/distance : 0;
    const x=pos.x+dx*ratio, z=pos.z+dz*ratio;
    const yielding=people.some(other=>{
     if (other===w) return false;
     const gap=Math.hypot(other.pos.x-x,other.pos.z-z);
     return gap<3.3 && gap<Math.hypot(other.pos.x-pos.x,other.pos.z-pos.z);
    });
    if (!yielding) {
     pos.x=x; pos.z=z; w.face=dx/Math.max(distance,.01)*.5;
     w.phase+=step*1.9; lift=Math.abs(Math.sin(w.phase))*.23; tilt=Math.sin(w.phase)*.026;
    }
    if (yielding || step>=distance) {w.target=null; w.wait=range(.5,2.6)}
   } else {
    w.wait-=dt;
    if (w.wait<=0) {w.target=pickWalk(w); w.wait=range(.6,1.8)}
   }
   figure.rotation.y+=(w.face-figure.rotation.y)*Math.min(1,dt*5);
   figure.rotation.z=tilt;
   if (w.target || lift || pos.y!==w.ground) {
    w.ground=height(pos.x,pos.z); pos.y=w.ground+lift;
   }
  }
 };
}
