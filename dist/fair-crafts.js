import * as T from './three.module.js';
import {spectator} from './life.js';

function print(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 g.lineJoin='round';g.lineCap='round';paint(g);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return new T.MeshLambertMaterial({map:tex,alphaTest:.4,side:T.DoubleSide});
}
function shape(g,d,color){g.fillStyle=color;g.fill(new Path2D(d))}
function line(g,d,color,width){g.strokeStyle=color;g.lineWidth=width;g.stroke(new Path2D(d))}
function box(group,x,y,z,w,h,d,color){
 const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}));
 m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m);return m;
}
function actor(g,robe,ink,skin,scholar){
 // A profile, water sleeves, distinct headgear and a turned-up cloth shoe.
 shape(g,'M37 112l-4 11 13 1 9-9 10 7 13-1-7-10Z',ink);
 shape(g,'M38 56q8-7 16-4l16 10 15 23-10 7-16-14 12 34q-21 11-44 0l7-34-17 12-11-8 13-12Z',robe);
 line(g,'M44 59l10 12 9-11m-8 12-4 38m-17-5q13 5 27 2',skin,2);
 shape(g,'M18 72l9 9-12 12-12-6 6-5Z M74 81l12-5 8 10-7 8-10-4Z',skin);
 shape(g,'M37 25q3-14 19-12 19 5 16 23l6 6-8 2-1 6-14 7-14-7Z',skin);
 shape(g,'M39 23l23-4 9 5-1 8-12-3-3 8-8 1-3 15-8-3Z',ink);
 shape(g,scholar?'M30 25l6-8 1-12 23-3 6 13 12 4 1 7Z':'M33 24l5-11 9 1 8-12 8 12 10-3 3 12Z',robe);
 line(g,'M35 22q18-7 37 0 M62 36l6-1 M63 46l6 1',ink,2);
}
export function quiltPrint(g){
 const blue='#234d65',ivory='#f0e4c5';g.fillStyle=blue;g.fillRect(0,0,512,272);
 for(let f=0;f<3;f++){g.strokeStyle=ivory;g.lineWidth=f===0?5:2;g.strokeRect(7+f*8,7+f*8,498-f*16,258-f*16)}
 for(let x=32;x<490;x+=24)for(const y of [18,254])shape(g,'M'+x+' '+y+'l7-4 7 4-7 4Z',ivory);
 for(let j=0;j<2;j++){
  g.save();g.translate(j?441:71,61);g.scale(j?-1.18:1.18,1.18);actor(g,ivory,blue,ivory,j===0);
  line(g,'M41 58l13 14 11-13 M52 75l-4 33 M35 88l-5 14m31-16 4 14 M18 78l7 4 M77 86l7-5',blue,1.8);
  for(const y of [82,90,98]){g.fillStyle=blue;g.fillRect(54,y,2,2)}
  g.restore();
 }
 line(g,'M192 192q65-37 128 0 M198 187q24-18 27-47m-9 22-14-15m15 10 18-14 M287 163q14-23 6-40',ivory,3);
 for(const [x,y] of [[225,139],[207,148],[236,143],[294,124],[282,148],[255,101],[66,65],[445,202]]){
  for(let k=0;k<5;k++){g.save();g.translate(x,y);g.rotate(k*1.2566);g.fillStyle=ivory;g.beginPath();g.ellipse(0,-5,2.5,4,0,0,7);g.fill();g.restore()}
 }
 for(const x of [37,475])for(let y=44;y<241;y+=22){line(g,'M'+x+' '+y+'q-8 7 0 15 8-8 0-15',ivory,1.6)}
}
export function clothStall(){
 const group=new T.Group(),fabric=new T.PlaneGeometry(1,1,12,1);
 const quilt=new T.Mesh(fabric,print(512,272,quiltPrint));quilt.castShadow=quilt.receiveShadow=true;quilt.frustumCulled=false;group.add(quilt);
 box(group,0,.35,-.15,1.85,.09,.48,'#936b46');
 for(const x of [-.78,.78])box(group,x,.17,-.15,.07,.34,.35,'#775638');
 const people=[spectator(29),spectator(14)];group.add(...people);
 const arms=people.map((p,i)=>box(p,0,.64,.07,.075,.31,.075,i?'#6889a6':'#658b87'));
 for(const arm of arms){const hand=box(arm,0,.17,0,.075,.07,.075,'#dba77d');hand.rotation.z=.2}
 function update(t){
  const spread=.38+.62*T.MathUtils.smoothstep((1-Math.cos(t*.77))/2,.08,.66);
  const mid=.36;
  people.forEach((p,i)=>{p.position.set((i?1:-1)*(1.1*spread+.17),0,.06);arms[i].rotation.z=(i?1:-1)*.63});
  const pos=fabric.attributes.position,uv=fabric.attributes.uv;
  for(let i=0;i<pos.count;i++){const u=uv.getX(i),v=uv.getY(i);
   pos.setXYZ(i,(u-.5)*2.2*spread,mid+v*.48-.07*Math.sin(u*Math.PI),.16+.23*(1-v)+(i%13%2)*(.015+.21*(1-spread)))}
  pos.needsUpdate=true;fabric.computeVertexNormals();
 }
 update(5);return {group,update};
}
export function puppetTheatre(){
 const group=new T.Group(),wine='#954837',wood='#624938',gold='#c5a369';
 box(group,0,.72,-.22,2.05,1.42,.09,'#4d5656');
 for(const x of [-.97,.97])box(group,x,.89,0,.15,1.77,.35,wine);
 box(group,0,.44,.16,2.08,.86,.13,wine);
 box(group,0,.86,.19,2.13,.06,.2,gold);
 box(group,0,1.74,0,2.26,.18,.5,wood);
 box(group,0,1.64,.18,2.12,.08,.14,gold);
 for(const x of [-.8,.8])box(group,x,1.34,.12,.20,.58,.05,'#af6946');
 for(let i=0;i<7;i++){const loz=box(group,(i-3)*.25,.52,.234,.12,.12,.015,gold);loz.rotation.z=Math.PI/4}
 const puppets=['#b55c46','#65938f'].map((color,i)=>{
  const mat=print(200,256,g=>{g.scale(2,2);actor(g,color,'#463e36','#f3d7a3',i===1)});
  const m=new T.Mesh(new T.PlaneGeometry(.55,.72),mat);m.castShadow=true;group.add(m);return m});
 // The top of the paper handle is the grip point.
 const paper=new T.PlaneGeometry(.15,.20);
 paper.translate(0,-.10,0);
 const littleLamp=new T.Mesh(paper,print(96,128,g=>{
  line(g,'M25 32L48 3 71 32','#dfb76c',5);
  shape(g,'M24 32H72L89 49 92 69 84 85 69 96H27L12 84 4 65 9 47Z','#ad4733');
  shape(g,'M29 36H67L77 50 79 69 70 89H26L17 69 19 50Z','#dc6948');
  line(g,'M34 36Q21 61 34 91 M62 36Q75 61 62 91','#ad4733',3);
  shape(g,'M23 29H73V37H23Z M27 89H69V97H27Z','#e8ba69');
  line(g,'M48 97v10','#e8ba69',4);
  shape(g,'M44 105h8l5 17-7-2-3 5-7-3Z','#cb593d');
 }));
 littleLamp.visible=false;group.add(littleLamp);
 const child=spectator(6),elder=spectator(25);group.add(child,elder);child.position.set(-1.23,0,.90);elder.position.set(1.24,0,.84);
 function update(t){
  const beat=(t%8)/8,peek=T.MathUtils.smoothstep(beat,.05,.25)*(1-T.MathUtils.smoothstep(beat,.53,.64));
  const turn=T.MathUtils.smoothstep(beat,.38,.51)*(1-T.MathUtils.smoothstep(beat,.76,.94));
  puppets[0].position.set(-.43+.11*peek,.61+.60*peek,.02);puppets[0].rotation.z=-.17*peek;
  puppets[1].position.set(.36,1.19+.035*Math.sin(t*3),.015);puppets[1].rotation.y=Math.PI*(.13+.74*turn);
  child.position.y=.06*peek;elder.rotation.z=.045*turn;
 }
 update(2);return {group,update,puppets,littleLamp};
}
