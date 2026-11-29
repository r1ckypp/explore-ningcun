import * as T from '../../../dist/three.module.js';
import {paperBuilding} from './街区折页.js';

const timber='#523024',lacquer='#783e2e',sand='#c2ad83',stone='#9d9687',slate='#485453',gilt='#b69759';
const cube=new T.BoxGeometry(),bodyPaper=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const labels=new Map();
// Batch fixed paper cuts by fold, so even the lattice and rafter ends cost one draw per assembly.
function workshop(parent){
 const pos=[],rgb=[],matrix=new T.Matrix4(),v=new T.Vector3();
 function form(geometry,tone,x,y,z,w,h,d,rotation=0){
  const colour=new T.Color(tone),attr=geometry.attributes.position,idx=geometry.index;
  matrix.makeRotationZ(rotation);matrix.scale(new T.Vector3(w,h,d));matrix.setPosition(x,y,z);
  for(let i=0;i<(idx?idx.count:attr.count);i++){
   v.fromBufferAttribute(attr,idx?idx.getX(i):i).applyMatrix4(matrix);
   pos.push(v.x,v.y,v.z);rgb.push(colour.r,colour.g,colour.b);
  }
 }
 function box(tone,x,y,z,w,h,d,a=0){form(cube,tone,x,y,z,w,h,d,a)}
 function finish(){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  const m=new T.Mesh(geo,bodyPaper);m.castShadow=m.receiveShadow=true;parent.add(m);
 }
 return {form,box,finish};
}
function plaque(parent,title,w,h,x,y,z){
 if(!labels.has(title)){
  const c=document.createElement('canvas');c.width=768;c.height=224;const p=c.getContext('2d');
  p.fillStyle=title==='汤和庙'?'#302e27':'#633528';p.fillRect(0,0,768,224);
  for(const d of [9,20]){p.strokeStyle='#bc9b60';p.lineWidth=d===9?6:2;p.strokeRect(d,d,768-d*2,224-d*2)}
  p.font='bold 144px "Songti SC",serif';p.textAlign='center';p.textBaseline='middle';p.fillStyle='#e4c788';p.fillText(title,384,120,684);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  labels.set(title,new T.MeshLambertMaterial({map,side:T.DoubleSide}));
 }
 const panel=new T.Mesh(new T.PlaneGeometry(w,h),labels.get(title));panel.position.set(x,y,z);parent.add(panel);
}

export function tangHeTemple(kind,tile){
 const gate=kind==='庙前台门',hall=kind==='庙院正殿';
 const w=hall?5.15:gate?4.03:2.48,h=hall?1.94:gate?1.64:1.38;
 const front=hall?1.55:gate?.04:.92,depth=hall?2.08:gate?.68:2.02;
 const root=new T.Group(),walls=new T.Group(),roof=new T.Group();root.name=kind;root.add(walls,roof);
 const frame=workshop(walls),box=frame.box,deck=front-depth,recess=gate?deck:front-.48;
 const column=new T.CylinderGeometry(.47,.5,1,12),base=new T.CylinderGeometry(.43,.5,1,8);
 const bays=hall?[-.48,-.32,-.13,.13,.32,.48]:gate?[-.355,.355]:[-.47,-.18,.18,.47];
 if(!gate){
  box('#b9ad96',0,h/2,deck,w,h,.08);
  for(const sign of [-1,1]){
   box('#c6bba4',sign*(w/2-.04),h/2,(front+deck)/2,.08,h,depth);
   box(stone,sign*(w/2-.04),.14,(front+deck)/2,.095,.28,depth);
  }
  for(let i=0;i<bays.length-1;i++){
   const left=bays[i]*w,right=bays[i+1]*w,span=right-left,mid=(left+right)/2;
   if(hall&&i===2){
    // Recess the altar behind the open central bay.
    box('#492b25',mid,h*.5,recess-.65,span,h,.065);
    box('#a29680',mid,.023,recess-.14,span,.046,1.23);
    box(lacquer,mid,.42,recess-.37,span*.81,.48,.32);
    box(gilt,mid,.67,recess-.37,span*.88,.055,.38);
    for(const sign of [-1,1]){
     box(timber,mid+sign*span*.34,.12,recess-.26,.068,.24,.065);
     frame.form(base,'#a5834b',mid+sign*.37,.75,recess-.37,.09,.10,.09);
    }
    box(timber,mid,.82,recess-.42,.25,.27,.07);
    box(gilt,mid,.82,recess-.377,.16,.20,.01);
    plaque(walls,'威靈顯赫',.99,.26,mid,1.17,recess-.60);
    continue;
   }
   box(timber,mid,.68,recess,span-.04,1.36,.07);
   box(lacquer,mid,.32,recess+.05,span*.83,.40,.035);
   box('#82755d',mid,.89,recess+.041,span*.84,.62,.022);
   for(let j=0;j<=6;j++)box(timber,left+span*(.08+.84*j/6),.89,recess+.065,.022,.66,.03);
   for(const yy of [.57,.73,1.05,1.21])box(timber,mid,yy,recess+.07,span*.86,.024,.034);
   if(hall||i!==1){
    box(timber,mid,.51,front,span-.04,.065,.07);
    for(let j=1;j<6;j++)box(lacquer,left+span*j/6,.34,front,.031,.31,.035);
    box(timber,mid,.17,front,span-.04,.047,.064);
   }
  }
 }else for(const sign of [-1,1]){
  box('#cfc3a9',sign*w*.425,h*.45,(front+deck)/2,w*.15,h*.90,depth);
  box(stone,sign*w*.425,.18,front,w*.15,.36,.08);
 }
 for(const u of bays){
  const x=u*w;
  frame.form(base,stone,x,.118,front,.225,.236,.225);
  frame.form(column,timber,x,(h+.19)/2,front,.127,h-.19,.127);
  for(const [j,ww] of [.17,.29,.40].entries())box(j===1?lacquer:sand,x,h-.22+j*.066,front,ww,.066,.15+j*.056);
  for(const sign of [-1,1])box(timber,x+sign*.14,h-.24,front,.28,.055,.09,sign*.52);
 }
 for(const [offset,thick,color] of [[-.04,.10,timber],[-.14,.09,lacquer],[-.20,.027,sand]]){
  box(color,0,h+offset,front,w,thick,.16);
 }
 // Scroll-cut cloud spandrels sit beneath the tie beam on either side of each post.
 for(let i=0;i<bays.length-1;i++){
  const x0=bays[i]*w,x1=bays[i+1]*w;
  for(const sign of [-1,1]){
   const x=sign===1?x0:x1;
   const shape=new T.Shape();shape.moveTo(0,0);shape.lineTo(.31,0);
   shape.quadraticCurveTo(.29,-.10,.22,-.07);shape.quadraticCurveTo(.23,-.15,.16,-.13);
   shape.quadraticCurveTo(.07,-.10,.035,-.27);shape.lineTo(0,-.27);shape.closePath();
   frame.form(new T.ShapeGeometry(shape),sand,x,h-.19,front+.09,sign,1,1);
  }
 }
 if(hall||gate)plaque(walls,'汤和庙',hall?1.12:.91,.29,0,h-.25,front+.10);
 if(gate){
  const lantern=new T.SphereGeometry(.5,8,6);
  for(const sign of [-1,1]){
   const x=sign*w*.24;frame.form(lantern,'#ae4e36',x,h-.36,front,.22,.32,.22);
   box(gilt,x,h-.55,front,.048,.09,.048);
  }
 }
 frame.finish();
 const halfWidth=w/2+.13,reach=depth/2+(gate?.35:.20),rise=gate?.52:hall?.82:.48,center=front-depth/2;
 const pitches=[];
 for(const side of [-1,1]){
  const leaf=new T.Group();roof.add(leaf);leaf.position.z=center;pitches.push(leaf);
  const geo=new T.PlaneGeometry(1,1,32,8),attr=geo.attributes.position,uv=geo.attributes.uv;
  const lift=x=>(gate?.20:hall?.17:.10)*Math.pow(Math.abs(x)/halfWidth,5);
  for(let i=0;i<attr.count;i++){
   const u=uv.getX(i),v=uv.getY(i),x=(u-.5)*2*halfWidth;
   attr.setXYZ(i,x,lift(x)*(.52+.48*v)-rise*(1.55*v-.55*v*v),side*reach*v);
   uv.setXY(i,u*2*halfWidth/.81,v*reach/.80);
  }
  geo.computeVertexNormals();
  const skin=new T.Mesh(geo,tile);skin.castShadow=skin.receiveShadow=true;leaf.add(skin);
  const trim=workshop(leaf),count=Math.ceil(w/.115);
  for(let i=0;i<count;i++){
   const x=halfWidth*((i+.5)*2/count-1),y=lift(x)-rise;
   trim.box(slate,x,y-.022,side*(reach-.014),halfWidth*2/count+.004,.056,.056);
   trim.box(i%2?timber:'#75543b',x,y-.068,side*(reach-.050),.068,.052,.14);
  }
  trim.finish();
 }
 const crest=workshop(roof);
 // The gable closes the roof void behind the projecting tiles.
 for(const sign of [-1,1]){
  const end=new T.Shape();end.moveTo(-depth/2,-rise-.01);
  end.lineTo(depth/2,-rise-.01);end.lineTo(0,-.07);end.closePath();
  const g=new T.ShapeGeometry(end);g.rotateY(Math.PI/2);
  crest.form(g,gate?sand:'#b6aa93',sign*(w/2-.025),0,center,1,1,1);
 }

 for(let i=-14;i<=14;i++){
  const x=i*halfWidth/15,y=.52*(gate?.20:hall?.17:.10)*Math.pow(Math.abs(x)/halfWidth,5);
  crest.box('#757b70',x,y+.055,center,halfWidth/14.4,.105,.12);
 }
 if(gate){
  crest.box('#999781',0,.14,center,.30,.16,.14);
  crest.form(new T.SphereGeometry(.5,12,8),'#aaa28d',0,.24,center,.21,.24,.10);
 }
 for(const sign of [-1,1]){
  // Layered cut-paper ridge tails, shaped after the photographed upswept ends.
  for(let i=0;i<6;i++){
   const t=i/5;crest.box(i<4?'#72796e':'#868778',sign*halfWidth*(.91+.09*t),.12+.26*t*t,center,.13-.07*t,.12,.105,sign*t*.85);
  }
 }
 crest.finish();
 const wallPose=paperBuilding(walls,h*.52);
 function pose(p){
  wallPose(p);
  const raised=T.MathUtils.smoothstep(p,0,.76),opened=T.MathUtils.smoothstep(p,.43,.94);
  roof.position.y=.04+h*raised+rise*opened;roof.scale.y=.035+.965*opened;
  pitches.forEach((leaf,i)=>{leaf.rotation.x=(i?1:-1)*.18*Math.sin(Math.PI*opened)});
 }
 pose(1);return {root,h,pose,attach(part){walls.add(part)}};
}
