import * as T from './three.module.js';

// Folded paper architecture. Front is +Z, feet rest on y=0.
const colors = {
  ink:'#443c35', wood:'#914b39', post:'#ac4b38', plum:'#733b37', gold:'#dfb76c',
  clay:'#cd8056', lanternSkin:'#cb5c43', windowPaper:'#733b37', coral:'#cb5c43', wall:'#e6cc9d', ivory:'#f1dfb9', stone:'#b4aa90',
  tile:'#516b66', deep:'#354e4e', rim:'#829286', light:'#9caa94', jade:'#67877b',
};
const materials=new Map(), originals=new Map(), boxShape=new T.BoxGeometry(1,1,1);
let fibre;
function paperGrain() {
  if(fibre) return fibre;
  const c=document.createElement('canvas'); c.width=c.height=96;
  const ctx=c.getContext('2d'), img=ctx.createImageData(96,96);
  let state=211698;
  for(let p=0;p<img.data.length;p+=4){
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    const v=245+(state%11); img.data[p]=img.data[p+1]=img.data[p+2]=v;img.data[p+3]=255;
  }
  ctx.putImageData(img,0,0);
  ctx.strokeStyle='rgba(119,112,91,.12)';ctx.lineWidth=.45;
  for(let n=0;n<133;n++){
    const x=(n*67)%96,y=(n*n*11+n*7)%96;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+3+n%5,y-1);ctx.stroke();
  }
  fibre=new T.CanvasTexture(c); fibre.wrapS=fibre.wrapT=T.RepeatWrapping; fibre.colorSpace=T.SRGBColorSpace;
  return fibre;
}
function mat(key){
  if(!materials.has(key)) materials.set(key,new T.MeshStandardMaterial({color:colors[key]||key,map:paperGrain(),roughness:1,side:T.DoubleSide,flatShading:true}));
  const material=materials.get(key);
  if(key==='lanternSkin'||key==='windowPaper')material.userData.lampColor=key==='windowPaper'?0xe49b50:0xff9b39;
  return material;
}
function part(g,geo,key,x=0,y=0,z=0){
  const m=new T.Mesh(geo,typeof key==='string'?mat(key):key); m.position.set(x,y,z);g.add(m);return m;
}
function box(g,x,y,z,w,h,d,key){
  const m=part(g,boxShape,key,x,y,z);m.scale.set(w,h,d);return m;
}
function line(g,a,b,r,key){
  const v=new T.Vector3().fromArray(a),u=new T.Vector3().fromArray(b).sub(v);
  const m=box(g,0,0,0,r,u.length(),r,key);m.position.copy(v).addScaledVector(u,.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.normalize()); return m;
}
function face(g,points,key){
  const pos=[],uv=[];
  for(let k=1;k<points.length-1;k++)for(const i of [0,k,k+1]){
    pos.push(...points[i]);uv.push(points[i][0]+points[i][2],points[i][1]+points[i][2]);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();part(g,geo,key);
}
function label(g,txt,x,y,z,w,h,bg,fg,framed=true){
  const k=[txt,bg,fg,framed].join('|');
  if(!materials.has(k)){
    const c=document.createElement('canvas'); c.width=txt.length>1?480:192;c.height=180;
    const p=c.getContext('2d');p.fillStyle=bg;p.fillRect(0,0,c.width,c.height);
    if(framed){
      p.strokeStyle=fg;p.lineWidth=4;p.strokeRect(9,9,c.width-18,c.height-18);
      p.lineWidth=1.5;p.strokeRect(15,15,c.width-30,c.height-30);
      for(const xx of [12,c.width-12])for(const yy of [12,c.height-12])p.fillRect(xx-3,yy-3,6,6);
    }
    p.fillStyle=fg;p.textAlign='center';p.textBaseline='middle';
    p.font='bold '+(txt.length>1?102:136)+'px "Songti SC","Noto Serif CJK SC",serif';
    p.fillText(txt,c.width/2,c.height*.53,c.width*.82);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    materials.set(k,new T.MeshStandardMaterial({map:tex,roughness:1}));
  }
  part(g,new T.PlaneGeometry(w,h),materials.get(k),x,y,z);
}
function roof(g,w,d,y,rise,fancy=false){
  const nx=Math.max(10,Math.round(w*5.8)), rows=4;
  const pt=(a,b,s,lift=0)=>{
    const end=Math.pow(Math.abs(a),6);
    return [a*w*.5,y+rise*(1-b)**1.43+(fancy?.19:.07)*end*(.32+.68*b)+lift,s*b*d*.5];
  };
  for(const s of [-1,1]){
    for(let i=0;i<nx;i++){
      const a=i*2/nx-1,an=(i+1)*2/nx-1;
      for(let j=0;j<rows;j++){
        const b=j/rows,bn=(j+1)/rows;
        face(g,[pt(a,b,s),pt(an,b,s),pt(an,bn,s),pt(a,bn,s)],['tile','tile','jade','tile','deep','tile','rim'][(i*5+j*7+Math.floor(i/3))%7]);
        line(g,pt(a,b,s,.012),pt(a,bn,s,.012),.025,'rim');
        if(j===rows-1) line(g,pt(a,bn,s),pt(an,bn,s),fancy?.105:.078,'deep');
      }
    }
    for(const a of [-1,1]) for(let j=0;j<rows;j++)line(g,pt(a,j/rows,s,.025),pt(a,(j+1)/rows,s,.025),.07,'rim');
    for(let i=0;i<nx;i+=2)line(g,pt(i*2/nx-1,.97,s,-.033),pt(i*2/nx-1,1,s,-.033),.055,'gold');
  }
  box(g,0,y+rise+.06,0,w*.99,.13,.12,'rim');
  box(g,0,y+rise+.12,0,w*.99,.045,.14,'light');
  if(fancy)for(const k of [-1,1]){
    const x=k*w*.48,h=y+rise+.12;
    face(g,[[x-k*.21,h,0],[x+k*.02,h+.14,0],[x+k*.19,h+.30,0],[x+k*.14,h+.01,0],[x-k*.10,h-.02,0]],'deep');
    line(g,[x,h+.07,.025],[x+k*.19,h+.30,.025],.027,'gold');
  }
}
function plinth(g,w,d){
  box(g,0,.065,0,w,.13,d,'stone');box(g,0,.16,0,w*.98,.075,d*.98,'ivory');
}
function panels(g,x,y,z,w,h){
  box(g,x,y,z,w,h,.06,'wood');
  box(g,x,y+.1*h,z+.046,w*.83,h*.59,.035,'windowPaper');
  for(let i=-1;i<=1;i++)box(g,x+i*w*.23,y+.1*h,z+.078,.023,h*.57,.025,'gold');
  for(const q of [-.09,.13,.32])box(g,x,y+h*q,z+.078,w*.83,.022,.025,'gold');
  box(g,x,y-h*.32,z+.053,w*.71,h*.17,.045,'clay');
}
function post(g,x,z,top,base=.19){
  box(g,x,(top+base)/2,z,.115,top-base,.13,'post');
  box(g,x-.035,(top+base)/2,z+.06,.025,top-base,.017,'clay');
  box(g,x,base+.055,z,.2,.12,.2,'stone');
  box(g,x,top-.08,z,.32,.12,.19,'wood');
  box(g,x,top-.18,z,.21,.10,.16,'gold');
}
function lantern(g,x,y,z,s){
  line(g,[x,y,z],[x,y-.12*s,z],.023*s,'ink');
  const m=part(g,new T.SphereGeometry(1,8,4),'lanternSkin',x,y-.29*s,z);
  m.scale.set(.16*s,.19*s,.16*s);
  for(const q of [-.13,-.45])box(g,x,y+q*s,z,.17*s,.04*s,.14*s,'gold');
  line(g,[x,y-.47*s,z],[x,y-.6*s,z],.036*s,'gold');
}
function civic(g,isStage){
  const w=isStage?3.9:5.4,d=isStage?2.85:3.7,h=isStage?1.98:2.08;
  plinth(g,w*.91,d*.88);
  const deck=isStage?.48:.22,front=d*.365;
  box(g,0,deck/2,0,w*.88,deck,d*.82,'wood');
  box(g,0,deck+.025,0,w*.91,.07,d*.85,'clay');
  box(g,0,(h+deck)/2,-d*.12,w*.79,h-deck,d*.46,isStage?'wood':'wall');
  if(!isStage){
    for(let j=-2;j<=2;j++)panels(g,j*w*.155,(h+deck)*.46,d*.12,w*.145,h*.71);
  }else{
    for(const dir of [-1,1]){
      const x=dir*w*.29;
      face(g,[[x-dir*.43,h-.24,d*.12],[x+dir*.35,h-.24,d*.12],[x+dir*.31,deck+.1,d*.12],[x,deck+.22,d*.12]],'coral');
      for(let i=0;i<3;i++)line(g,[x+dir*(i*.07-.10),deck+.35,d*.125],[x+dir*(i*.10-.19),h-.3,d*.125],.015,'gold');
      box(g,dir*w*.33,deck+.28,front,.56,.065,.06,'post');
    }
    label(g,'戲',0,1.10,d*.124,.57,.6,'#954a37','#f3ce83',true);
  }
  for(let j=0;j<(isStage?4:6);j++){
    const n=isStage?4:6,x=w*.8*(j/(n-1)-.5);
    post(g,x,front,h,deck);
    for(const dir of [-1,1])line(g,[x,h-.33,front],[x+dir*.23,h-.09,front],.07,'wood');
  }
  box(g,0,h-.075,front,w*.9,.22,.22,'wood');
  box(g,0,h-.04,front+.12,w*.9,.033,.025,'gold');
  label(g,isStage?'古戲臺':'湯和廟',0,h-.10,front+.148,isStage?.85:1.1,.27,'#36504d','#f4cc7b');
  for(const dir of [-1,1])lantern(g,dir*w*.285,h-.18,front+.07,.96);
  // Gable walls rise in a flat cut-out behind the folded roof.
  for(const dir of [-1,1]){
    const x=dir*w*.395;
    face(g,[[x,h-.04,-d*.39],[x,h+.8,0],[x,h-.04,d*.39]],'wall');
  }
  roof(g,w,d,h,.8,true);
  for(let i=0;i<(isStage?3:2);i++)box(g,0,(i+1)*deck/(isStage?7:5),front+.34-i*.105,w*.28,.085,.21,'stone');
}
function dwelling(g,shop){
  const w=2.72,d=2.23,h=shop?1.55:1.82,faceZ=.83;
  plinth(g,2.39,1.79);
  box(g,0,(h+.16)/2,0,2.35,h-.16,1.65,shop?'wall':'ivory');
  for(const k of [-1,1]){
    const x=k*1.177;
    face(g,[[x,h,-.825],[x,h+.55,0],[x,h,.825]],'wall');
    for(let i=0;i<2;i++){
      box(g,x,h*.65,-.36+i*.69,.045,.32,.38,'tile');
      box(g,x+k*.02,h*.65,-.36+i*.69,.055,.32,.026,'gold');
    }
  }
  for(const x of [-1.08,0,1.08])box(g,x,(h+.16)/2,faceZ,.11,h-.13,.075,'wood');
  if(shop){
    box(g,0,.86,faceZ,1.96,1.16,.09,'plum');
    box(g,0,.46,1,1.85,.5,.29,'wood');
    for(let i=0;i<6;i++)box(g,-.78+i*.31,.5,1.16,.24,.27,.025,i%2?'clay':'wall');
    for(let i=0;i<7;i++){
      const x=-1.23+i*.35;
      face(g,[[x,1.48,.83],[x+.36,1.48,.83],[x+.36,1.22,1.24],[x,1.22,1.24]],i%2?'ivory':'coral');
      box(g,x+.18,1.17,1.24,.35,.12,.035,i%2?'wall':'clay');
    }
    for(const k of [-1,1])post(g,k*1.06,1.18,1.24);
    for(let j=0;j<4;j++)box(g,-.6+j*.37,.77,1,.28,.16,.22,j%2?'gold':'coral');
  }else{
    for(const x of [-.7,.70])panels(g,x,1.03,faceZ+.04,.54,.75);
    box(g,0,.66,faceZ+.06,.54,1,.09,'wood');
    box(g,0,.69,faceZ+.12,.41,.78,.02,'plum');
    box(g,0,.28,faceZ+.17,.64,.13,.23,'stone');
  }
  box(g,0,h-.1,faceZ,2.4,.10,.14,'wood');
  roof(g,w,d,h,.56);
}
function courtyard(g){
  plinth(g,3.02,.55);
  box(g,0,.89,0,2.82,1.48,.25,'wall');
  box(g,0,.28,0,2.91,.23,.33,'stone');
  for(const k of [-1,1]) {
    box(g,k*1.35,.95,0,.20,1.42,.36,'ivory');
    box(g,k*1.35,1.67,0,.30,.12,.44,'tile');
    box(g,k*1.35,.38,0,.3,.24,.44,'stone');
  }
  for(const side of [-1,1]){
    box(g,0,1.01,side*.13,2.43,1.02,.04,'clay');
    box(g,0,1.01,side*.165,2.33,.92,.04,'wall');
    const emblem=box(g,0,1.03,side*.197,.59,.59,.03,'coral');emblem.rotation.z=Math.PI/4;
    if(side>0)label(g,'福',0,1.03,.216,.41,.41,'#cb5c43','#f7dfae',false);
  }
  roof(g,3.1,.58,1.60,.22);
}
function entry(g){
  for(const k of [-1,1]){
    box(g,k*1.12,.12,0,.49,.24,.63,'stone');post(g,k*1.12,0,1.76);
    box(g,k*1.12,.95,0,.19,1.45,.22,'post');
    for(const j of [-1,1]) line(g,[k*1.12,1.29,0],[k*1.12+j*.30,1.63,0],.10,'wood');
  }
  box(g,0,1.7,0,2.79,.23,.21,'wood');
  box(g,0,1.8,.125,2.84,.045,.065,'gold');
  label(g,'寧村',0,1.69,.123,.74,.24,'#3e5a54','#f1ce8e');
  for(const k of [-1,1])lantern(g,k*.81,1.57,.065,.8);
  roof(g,3.2,1.15,1.85,.43,true);
}
// Batch the small strips sharing a paper stock into one draw call, and share geometry between instances.
function batch(source){
  source.updateMatrixWorld(true);const batches=new Map();
  for(const m of source.children){
    const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();geo.applyMatrix4(m.matrixWorld);
    if(!batches.has(m.material))batches.set(m.material,{position:[],normal:[],uv:[]});
    const dst=batches.get(m.material);
    for(const k of ['position','normal','uv'])dst[k].push(...geo.getAttribute(k).array);
    geo.dispose();if(m.geometry!==boxShape)m.geometry.dispose();
  }
  const out=new T.Group();
  for(const [material,attributes] of batches){
    const geo=new T.BufferGeometry();
    for(const k of ['position','normal','uv'])geo.setAttribute(k,new T.Float32BufferAttribute(attributes[k],k==='uv'?2:3));
    const m=new T.Mesh(geo,material);m.castShadow=true;m.receiveShadow=true;out.add(m);
  }
  return out;
}
export function architecture(kind){
  if(!originals.has(kind)){
    const g=new T.Group();
    switch(kind){
      case 'temple': civic(g,false);break;
      case 'stage': civic(g,true);break;
      case 'house': dwelling(g,false);break;
      case 'shop': dwelling(g,true);break;
      case 'screen': courtyard(g);break;
      case 'gate': entry(g);break;
      default: throw new Error('Unknown building '+kind);
    }
    const model=batch(g);model.name=kind; originals.set(kind,model);
  }
  return originals.get(kind).clone();
}
