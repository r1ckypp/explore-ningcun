import {paperFigure} from './paper-figures.js';
import {drawSpectator} from './spectators.js';
import * as T from './three.module.js';

const painted = new Map();
const colors = new Map();
function noise(seed) {
  let s = (seed + 1) >>> 0;
  return () => ((s = Math.imul(s, 1664525) + 1013904223 >>> 0) / 4294967296);
}
function fill(ctx, d, color, stroke, weight = 1) {
  const p = new Path2D(d);
  ctx.fillStyle = color;
  ctx.fill(p);
  if (stroke) { ctx.lineWidth = weight; ctx.strokeStyle = stroke; ctx.stroke(p); }
}
function line(ctx, d, color, width = 1) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(new Path2D(d));
}
function oval(ctx, x, y, a, b, color) {
  ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, Math.PI*2); ctx.fillStyle = color; ctx.fill();
}
function texture(id, w, h, draw, seed) {
  if (painted.has(id)) return painted.get(id);
  const c = document.createElement('canvas'); c.width=w*2; c.height=h*2;
  const g=c.getContext('2d'); g.scale(2,2); g.lineJoin='round'; g.lineCap='round';
  const r=noise(seed); draw(g,r);
  g.globalCompositeOperation='source-atop';
  for(let i=0;i<w*h*.16;i++){
    const x=r()*w, y=r()*h; g.globalAlpha=.08+r()*.18;
    g.fillStyle=r()>.52?'#f4e7c4':'#514031';
    g.fillRect(x,y,.28+r()*.7,.28+r()*.5);
  }
  const map=new T.CanvasTexture(c); map.colorSpace=T.SRGBColorSpace; map.anisotropy=4;
  const material=new T.MeshStandardMaterial({map,alphaTest:.44,side:T.DoubleSide,roughness:.95,metalness:0});
  painted.set(id,material); return material;
}
function card(mat,w,h,fold=.035) {
  const geo=new T.PlaneGeometry(w,h,2,1);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){ p.setY(i,p.getY(i)+h/2); if(Math.abs(p.getX(i))<.001)p.setZ(i,fold); }
  geo.computeVertexNormals();
  const m=new T.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;return m;
}
function solid(hex) {
  if(!colors.has(hex)) colors.set(hex,new T.MeshStandardMaterial({color:hex,roughness:.97,flatShading:true,side:T.DoubleSide}));
  return colors.get(hex);
}
function bar(group,from,to,radius,color,sides=5){
  const a=new T.Vector3(...from), b=new T.Vector3(...to);
  const m=new T.Mesh(new T.CylinderGeometry(radius,radius,a.distanceTo(b),sides),solid(color));
  m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
  m.castShadow=true; m.receiveShadow=true;group.add(m);return m;
}
const coats=['#4b7471','#b16b48','#a89570','#768169','#656c7c','#a4806a'];
function figure(kind,seed) {
  return texture('person:'+kind+seed,72,112,(c,r)=>{
    const dancer=kind==='dancer', visiting=kind==='visitor', selling=kind==='vendor';
    const coat=dancer?'#c74b32':visiting?'#387579':selling?'#667d82':coats[seed%coats.length];
    const ink='#443d35',skin=['#d9a574','#dfae83','#c39069'][seed%3];
    // The separate facets follow the same creases on the paper tunic.
    fill(c,'M25 74 L39 73 37 93 32 106 22 106 25 92Z','#424d50');
    fill(c,'M36 74 L49 72 46 91 49 104 39 106 34 91Z','#586264');
    fill(c,'M22 103 L32 104 32 110 17 110 17 108Z','#383d39');
    fill(c,'M39 103 L48 103 54 108 53 110 38 110Z','#363c39');
    fill(c,'M21 108 L31 108 31 110 17 110Z','#cfbb9d');fill(c,'M38 108 L53 108 53 110 38 110Z','#cfbb9d');
    fill(c,'M26 44 Q30 39 41 40 L49 44 51 61 50 80 37 82 20 78 24 58Z',coat,ink,.8);
    fill(c,'M31 44 L38 49 34 79 21 77 25 56Z', 'rgba(255,233,176,.18)');
    fill(c,'M42 43 L47 46 50 79 41 80 44 58Z','rgba(52,41,46,.16)');
    fill(c,'M31 38 L40 37 41 44 36 49 30 43Z', skin);
    fill(c,'M28 41 L36 47 32 51 26 45Z','#eee0bb');fill(c,'M41 41 L36 47 40 50 44 44Z','#e8d4a8');
    line(c,'M36 49 L35 77 M25 73 L31 74',ink,.6);
    [53,59,65].forEach(y=>oval(c,36,y,.7,.7,'#e0cc97'));
    if(dancer){
      fill(c,'M19 70 L50 71 50 76 20 75Z','#f5c257');
      fill(c,'M22 73 L18 87 23 84 25 88 28 74Z','#d78b30');
    }
    if(selling)fill(c,'M28 50 L41 50 47 79 26 80Z','#e6d0a4',ink,.6);
    if(visiting){
      fill(c,'M43 42 L47 45 27 75 23 74Z','#c69b55',ink,.55);
      fill(c,'M20 68 L31 71 29 83 17 80Z','#b5814e',ink,.8);
      line(c,'M18 73 L29 76','#ebc780',1);
    }
    if(dancer){
      fill(c,'M23 45 L17 51 16 37 10 36 10 57 15 62 27 54Z',coat,ink,.7);
      fill(c,'M49 45 L53 52 58 33 64 35 59 59 52 64 45 55Z',coat,ink,.7);
      oval(c,12.8,34,3.9,5.5,skin);oval(c,61,32,4.2,5.2,skin);
    } else {
      fill(c,'M24 45 L19 48 14 65 17 73 22 72 23 61 28 51Z',coat,ink,.8);
      oval(c,20,74,3.5,4.3,skin);
      fill(c,'M47 45 Q53 46 54 56 L57 66 53 72 49 68 47 59 43 52Z',coat,ink,.8);
      oval(c,52.5,73,3.6,4.5,skin);
    }
    fill(c,'M23 22 Q25 11 39 13 Q49 15 48 26 L45 34 41 39 32 40 26 36Z',skin,ink,.7);
    fill(c,'M24 21 Q20 17 26 12 Q32 7 43 12 Q51 14 49 24 L46 27 45 20 41 18 32 21 28 20 28 29 24 30Z',ink);
    fill(c,'M38 24 L37 31 40 32Z','rgba(151,81,45,.3)');
    line(c,'M30 26 l3 -.5 M41 25.5 l2 .2 M35 35 q3 1 5 -1','#563e33',.9);
    oval(c,29.5,31,2,1,'rgba(171,78,59,.35)');
    if(dancer){
      fill(c,'M22 18 Q34 12 48 17 L49 21 Q35 17 23 23Z','#db4930');
      fill(c,'M24 19 L16 16 12 21 21 21 15 27 24 24Z','#d75134');
    } else if(visiting||selling||seed%5===0){
      fill(c,'M9 19 Q22 13 27 8 L35 4 42 7 48 14 61 19 56 22 37 23 18 22Z',visiting?'#dca852':'#ccac71',ink,.9);
      fill(c,'M35 4 L37 19 14 20 27 10Z','#ecd197');
      line(c,'M15 19 Q37 22 56 19 M27 15 L33 9 M41 10 L47 16','#a47b46',.8);
      line(c,'M24 21 Q29 44 41 39 L48 21','#71563e',.65);
    }else if(seed%3===1){
      oval(c,25,13,5,4.2,ink);
    }
  },seed+42);
}
export function person(kind='local',seed=1){
  const key=Math.abs(Math.floor(seed))%24,group=new T.Group();
  group.add(paperFigure(figure(kind,key),.54,.85,{
    width:72,height:112,neck:40,hem:84,center:36,dancer:kind==='dancer'
  })); return group;
}
export function spectator(id){
 const age=Math.floor(id/8),height=[.64,.91,.88,.80][age];
 const mat=texture('spectator:'+id,82,114,c=>drawSpectator(c,id),id+81);
 const group=new T.Group();
 group.add(paperFigure(mat,height*82/114,height,{
    width:82,height:114,neck:age===0?45:37,hem:id===4||id===12?88:age===0?81:79,
    center:41,mirror:id%2===1
  }));return group;
}
function dragonArt(part,i){
  return texture('dragon:'+part+(i%3),part==='head'?168:128,108,(c)=>{
    const dark='#874a2e',gold='#e9af47',cream='#f9d58a', red='#cc4935';
    if(part==='head'){
      fill(c,'M102 52 Q130 27 138 16 L134 29 154 21 145 36 159 32 149 48 161 50 141 62 154 68 132 72 138 82 108 81Z',gold,dark,1.7);
      fill(c,'M77 39 L83 26 80 17 88 24 99 19 103 5 107 17 118 12 109 25 96 30 93 41Z',cream,dark,1.6);
      fill(c,'M94 39 L107 31 115 23 122 21 118 29 130 27 126 33 109 40Z',cream,dark,1.3);
      fill(c,'M24 59 Q24 47 36 43 L48 46 60 40 75 33 99 34 116 46 129 54 132 67 120 79 103 84 77 83 66 89 46 89 32 85 20 74 16 66Z',red,dark,1.4);
      fill(c,'M25 59 Q38 52 45 58 Q52 63 63 55 L76 54 69 66 44 70 23 67Z',gold);
      fill(c,'M24 69 Q49 76 73 66 L84 68 Q70 84 49 84 Q33 84 25 76Z','#70392c');
      fill(c,'M33 72 L39 73 38 80Z M47 74 L51 73 48 78Z M64 72 L69 69 66 77Z','#f8e3af');
      fill(c,'M26 77 Q46 90 73 76 L68 83 Q43 95 22 81Z',cream,dark,1);
      oval(c,71,49,11,12.5,cream);oval(c,68,48,6.8,7.3,'#3b4745');oval(c,66,45.5,2.3,2.3,'#f6ecbf');
      fill(c,'M55 43 Q61 28 78 32 L89 38 77 37 67 38Z',gold,dark,1);
      oval(c,31,56,2.4,2.4,dark);
      for(let k=0;k<3;k++)line(c,'M'+(91+k*8)+' '+(42+k*2)+' q18 13 5 29',cream,2);
      line(c,'M33 62 Q10 44 6 51 Q0 59 12 61 M36 75 Q20 94 7 87 M75 80 Q80 100 65 102 M85 80 Q93 97 85 101',gold,2.6);
    }else if(part==='tail'){
      fill(c,'M8 43 Q43 38 67 58 Q94 74 123 34 Q118 70 89 77 Q67 88 39 70 L9 68Z',red,dark,1.4);
      fill(c,'M14 45 L23 28 28 42 43 32 43 44 61 39 56 49 79 48 69 59 Q97 66 119 39 Q97 78 70 69Z',gold,dark,1.2);
      line(c,'M12 62 Q42 59 64 71 Q98 88 118 53',cream,2.4);
    }else{
      fill(c,'M12 46 L18 32 24 37 31 20 37 36 46 19 52 33 67 14 69 31 84 19 82 36 98 24 94 39 111 32 105 47Z',gold,dark,1.4);
      fill(c,'M7 53 Q18 39 39 38 Q67 26 99 38 L119 46 122 63 Q105 74 81 75 L48 81 Q24 84 8 72Z',red,dark,1.5);
      fill(c,'M9 67 Q29 73 49 70 Q87 55 119 56 L119 64 Q91 69 64 76 Q32 89 9 75Z',cream,dark,1);
      for(let k=0;k<5;k++){
        const x=18+k*20, y=48-Math.sin(k*.68)*8;
        line(c,'M'+x+' '+y+' q8 12 16 0 m-23 10 q8 11 16 0',gold,1.8);
        line(c,'M'+(x+2)+' '+(69-Math.sin(k*.9)*5)+' l4 7','#a46f3f',1);
      }
      line(c,'M11 48 Q4 61 12 74 M113 44 Q123 53 117 68',cream,2);
      if(part==='blank')return;
      // Paired open cuts leave a continuous scarlet belly for the distant letterform.
      c.save();c.globalCompositeOperation='destination-out';
      for(let k=0;k<5;k++){
        const x=16+k*20,y=49-8*Math.sin(k*.72);
        fill(c,'M'+x+' '+y+'q6-8 15-6-4 8-15 9Z','#000');
        fill(c,'M'+(x+4)+' '+(y+8)+'q4-4 10-4-3 5-10 6Z','#000');
      }
      c.restore();
    }
  },13+i);
}
export function uncutDragonPaper(){return dragonArt('blank',4).map.image}
export function dragon(){
  const group=new T.Group(), parts=[];
  for(let i=0;i<9;i++){
    const end=i===0?'head':i===8?'tail':'body', x=(i-4)*.65,z=.37*Math.sin(i*.92);
    const dancer=person('dancer',i); dancer.position.set(x,0,z-.03);dancer.rotation.y=.19*Math.cos(i*.9);group.add(dancer);
    const pivot=new T.Group(); pivot.position.set(x,0,z);
    const center=1.10+.16*Math.cos(i*.77);
    bar(pivot,[.04,.45,0],[0,center+.04,0],.014,'#877149');
    const piece=card(dragonArt(end,i),i===0?1.28:.91,i===0?.8:.69,.04);
    piece.position.set(i===0?-.19:0,center-.36,.035);
    piece.rotation.z=.12*Math.sin(i*.89);
    pivot.add(piece); group.add(pivot);
    parts.push({pivot,angle:piece.rotation.z,piece,dancer});
  }
  group.userData.procession=parts;return group;
}
export function updateDragon(group,t){
  group.userData.procession?.forEach(({pivot,angle,piece,dancer},i)=>{
    pivot.position.y=.047*Math.sin(t*2.1-i*.72);
    piece.rotation.z=angle+.05*Math.cos(t*2.1-i*.72);
    dancer.rotation.z=.027*Math.sin(t*2.1-i*.72);
  });
}

function leaves(seed){
  const palette=[['#678166','#476e60','#819363','#9a9e66'],['#819051','#597a52','#9ba257','#b2a964'],['#b28f45','#8d813e','#c59c4c','#cfb96e']][seed%3];
  return texture('leaves'+seed,160,156,(c,r)=>{
    const masses=[[80,48,38],[46,71,30],[111,68,30],[79,85,36],[30,88,20],[129,84,20],[51,100,24],[104,100,25]];
    masses.forEach(([x,y,size],idx)=>{
      let d='';
      const points=[];
      for(let j=0;j<22;j++){const a=j*Math.PI/11,v=size*(.86+r()*.17);points.push([x+Math.cos(a)*v,y+Math.sin(a)*v*.83]);}
      points.forEach(([a,b],j)=>d+=(j?' L':'M')+a+' '+b);fill(c,d+'Z',palette[idx%3]);
      for(let k=0;k<28;k++){const dx=(r()-.5)*size*1.35,dy=(r()-.5)*size;line(c,'M'+(x+dx)+' '+(y+dy)+' l4 -2',palette[(idx+1+Math.floor(r()*2))%4],.8);}
    });
    line(c,'M22 88 Q26 72 43 69 M57 50 Q61 33 80 31 M102 53 Q117 55 122 65',palette[3],1.1);
  },seed);
}
function tree(seed){
  const group=new T.Group();const bark='#795c44';
  bar(group,[0,0,0],[.03,1.9,0],.077,bark,5);
  bar(group,[.02,.96,0],[-.48,1.72,-.03],.044,bark);
  bar(group,[0,1.17,0],[.42,1.72,.02],.044,bark);
  for(let i=0;i<3;i++){
    const canopy=card(leaves((seed+i)%12),2.05,2.1,.14);
    canopy.position.set((i-1)*.11,.74+.09*i,(i-1)*.13);canopy.rotation.y=(i-1)*.70;group.add(canopy);
  }return group;
}
function lanternPaper(red){
  return texture('bamboo-lantern:'+red,384,128,(c,r)=>{
    c.fillStyle=red?'#ae231c':'#ceaa70';c.fillRect(0,0,384,128);
    // Alternating over-under strokes remain visible on the dyed bamboo.
    for(let y=-8;y<140;y+=4)for(let x=-6;x<390;x+=4){
      const shift=(y/4%2===0)?0:2,xx=x+shift;
      line(c,`M${xx-2} ${y-3}l4 6`,red?'#801e20':'#947348',1.25);
      line(c,`M${xx-1} ${y+2}l3 -4`,red?'#d64229':'#eacf96',1.15);
    }
    for(const cx of [64,192,320]){
      c.save();c.translate(cx,66);c.scale(.90,1);
      c.font='900 67px "Songti SC","Noto Serif CJK SC",serif';c.textAlign='center';c.textBaseline='middle';
      c.lineWidth=2.3;c.strokeStyle=red?'#943b1b':'#9f261d';c.strokeText('福',0,0);
      const foil=c.createLinearGradient(-25,-23,27,26);
      const stops=red?['#fff0a0','#ebac3e','#ffe787','#c77727']:['#a11e1d','#bf3022','#af211e','#96201d'];
      stops.forEach((color,i)=>foil.addColorStop(i/3,color));c.fillStyle=foil;c.fillText('福',0,0);c.restore();
    }
    for(const y of [8,120]){
      c.fillStyle='#92392a';c.fillRect(0,y-3,384,6);
      for(let x=0;x<384;x+=8)line(c,`M${x} ${y+2}l5 -4`,'#ebbe64',1.5);
    }
    for(let i=0;i<500;i++){c.fillStyle='#ffe7a127';c.fillRect(r()*384,r()*128,1.6,.4)}
  },red?18:24);
}
const lanternProfile=[[.135,0],[.19,.035],[.235,.13],[.252,.24],[.247,.33],[.222,.42],[.176,.47],[.143,.485]];
const lanternShell=new T.LatheGeometry(lanternProfile.map(([r,y])=>new T.Vector2(r,y)),24,Math.PI);
function lantern(red){
  const group=new T.Group();
  bar(group,[0,0,0],[0,2.22,0],.028,'#73573d');
  bar(group,[-.04,2.18,0],[.57,2.23,0],.026,'#946d48');
  bar(group,[.15,2.19,0],[0,1.98,0],.016,'#946d48');
  const shade=hangingFuLantern(red);shade.position.set(.42,1.58,0);group.add(shade);
  return group;
}
export function hangingFuLantern(red,forShop=false){
  const group=new T.Group(),x=0,base=0;
  const shell=new T.Mesh(lanternShell,lanternPaper(red));shell.position.set(x,base,0);
  if(forShop){
    shell.material=shell.material.clone();
    Object.assign(shell.material.userData,{lampColor:0xffb477,lampPower:3.0});
  }else shell.material.userData.lampColor=0xff9647;shell.material.emissiveMap=shell.material.map;
  shell.castShadow=shell.receiveShadow=true;group.add(shell);
  // A dark aperture under the bamboo lip keeps the top readable from the street camera.
  for(const [y,r,color] of [[0,.14,'#9d582b'],[.482,.147,'#d6a252']]){
    bar(group,[x,base+y-.009,0],[x,base+y+.007,0],r,color,24);
  }
  bar(group,[x,base+.49,0],[x,base+.492,0],.12,'#663c25',24);
  for(const sign of [-1,1])bar(group,[x+sign*.12,base+.492,0],[x,.63,0],.009,'#ac7734');
  bar(group,[x,base,0],[x,base-.08,0],.011,'#995426');
  bar(group,[x,base-.055,0],[x,base-.11,0],.032,'#e2a03a',8);
  for(let k=-2;k<=2;k++)bar(group,[x+k*.008,base-.105,0],[x+k*.015,base-.225+.009*Math.abs(k),0],.008,'#ad3222');
  return group;
}
function box(g,x,y,z,sx,sy,sz,col) {
  const m=new T.Mesh(new T.BoxGeometry(sx,sy,sz),solid(col));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;
}
function stall(seed) {
  const g=new T.Group(), color=seed%2?'#a94e37':'#b98548';
  for(const x of [-.72,.72])for(const z of [-.38,.38])bar(g,[x,0,z],[x,1.28,z],.026,'#926e47');
  box(g,0,.56,0,1.62,.09,.92,'#ae855b');
  box(g,0,.31,.39,1.49,.48,.035,'#938465');
  for(let i=0;i<7;i++){
    const x=(i-3)*.242;
    const roof=box(g,x,1.37,0,.247,.026,1.14,i%2?'#dbc49a':color);roof.rotation.x=.20;
    const skirt=box(g,x,1.20,.55,.24,.19,.022,i%2?'#dfcaa3':color);
    skirt.rotation.z=.025*Math.sin(i*3);
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.35;
    const basket=new T.Mesh(new T.CylinderGeometry(.16,.12,.08,9),solid('#9c7246'));basket.position.set(x,.65,.14);g.add(basket);
    for(let j=0;j<5;j++){
      const bun=new T.Mesh(new T.IcosahedronGeometry(.054,0),solid(i%2?'#e8c58c':'#d28848'));
      bun.position.set(x+Math.cos(j*2)*.071,.702+((j===4)?.04:0),.14+Math.sin(j*2)*.07);g.add(bun);
    }
  }
  return g;
}
export function prop(kind,seed=0){
  const n=Math.abs(Math.floor(seed));
  return kind==='tree'?tree(n):kind==='lantern'?lantern(![1,4,5].includes(n%8)):stall(n);
}

// Distinct printed silhouettes for river willows, bamboo clumps and fruit trees.
export function villageTree(kind,seed){
 if(kind==='shade')return tree(seed);
 const mat=texture('grove:'+kind+seed%3,148,180,(c,r)=>{
  if(kind==='willow'){
   line(c,'M76 176Q69 132 81 88Q64 55 35 49 M80 99Q94 62 123 46','#836b4c',6);
   for(let j=0;j<34;j++){
    const x=12+j*3.65,top=24+38*Math.pow(Math.abs(x-77)/68,1.7)+r()*11,end=top+34+r()*53;
    const d=(x-74)*.17;line(c,'M78 70Q'+x+' '+(top-22)+' '+x+' '+top+'q'+d+' 22 '+(d-2)+' '+(end-top),'#71835d',1.6);
    for(let y=top;y<end;y+=6){const lx=x+d*(y-top)/(end-top);fill(c,'M'+lx+' '+y+'q-7 3-7 11 6-4 7-11Z',['#84975f','#62835d','#a2ae73'][j%3])}
   }
  }else if(kind==='bamboo'){
   for(let j=0;j<7;j++){
    const x=16+j*17,h=9+r()*47,base=69+(j-3)*3;
    line(c,'M'+base+' 176Q'+x+' 76 '+x+' '+h,'#738159',2.7);
    for(let k=1;k<9;k++){const f=k/10,y=176+(h-176)*f,bx=base+(x-base)*f,side=(k+j)%2?1:-1;
     line(c,'M'+bx+' '+y+'l'+(side*15)+' -8','#7c8359',1);for(let l=0;l<3;l++){const xx=bx+side*l*5;fill(c,'M'+xx+' '+(y-l*2)+'q'+side*10+' -14 '+side*18+' -15q'+(-side*7)+' 12 '+(-side*18)+' 15Z',['#53785a','#8b9b68','#6f8b64'][k%3])}}
   }
  }else{
   line(c,'M75 178l-1-67m0 27-34-39m33 27 34-40','#83654c',6);
   for(let j=0;j<26;j++){const a=j*2.4,rr=Math.sqrt(j/26),x=74+43*rr*Math.cos(a),y=77+40*rr*Math.sin(a);
    oval(c,x,y,24,19,['#708355','#596f53','#83935b'][j%3]);for(let k=0;k<5;k++)line(c,'M'+(x+r()*22-11)+' '+(y+r()*18-9)+'l5 -2','#a6a268',1.1)}
   for(let j=0;j<18;j++){const a=j*2.4,rr=Math.sqrt((j+1)/18),x=74+52*rr*Math.cos(a),y=81+39*rr*Math.sin(a);
    oval(c,x,y,3.8,4.1,'#c67c37');oval(c,x-1,y-1,1.5,1.5,'#ecc06b')}
  }
 },seed+154);
 const group=new T.Group(),height=kind==='bamboo'?2.4:2.8;
 for(const a of [-.58,.36]){const crown=card(mat,height*.82,height,.095);crown.rotation.y=a;group.add(crown)}
 return group;
}
