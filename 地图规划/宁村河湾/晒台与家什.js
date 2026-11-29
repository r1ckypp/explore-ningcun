import * as T from '../../dist/three.module.js';

const cube=new T.BoxGeometry(1,1,1),stocks=new Map();
function material(tone){
 if(!stocks.has(tone))stocks.set(tone,new T.MeshLambertMaterial({color:tone,side:T.DoubleSide}));
 return stocks.get(tone);
}
function piece(parent,shape,tone,x,y,z){
 const m=new T.Mesh(shape,material(tone));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
}
function box(g,tone,x,y,z,w,h,d){
 const m=piece(g,cube,tone,x,y,z);m.scale.set(w,h,d);return m;
}
function rod(g,a,b,r,tone){
 const v=new T.Vector3(...b).sub(new T.Vector3(...a));
 const m=piece(g,new T.CylinderGeometry(r,r,v.length(),7),tone,...a);
 m.position.addScaledVector(v,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
}
function garment(g,x,y,z,shirt,tone){
 const shape=new T.Shape();
 const pts=shirt?[[-.19,0],[-.32,-.11],[-.25,-.22],[-.17,-.17],[-.16,-.43],[.16,-.43],[.17,-.17],[.25,-.22],[.32,-.11],[.19,0]]:
 [[-.21,0],[-.22,-.53],[-.08,-.55],[.07,-.51],[.23,-.53],[.21,0]];
 shape.moveTo(...pts[0]);for(const p of pts.slice(1))shape.lineTo(...p);shape.closePath();
 const cloth=piece(g,new T.ShapeGeometry(shape),tone,x,y,z);cloth.rotation.x=-.10;
 for(const dx of [-.12,.12])box(g,'#9b7950',x+dx,y+.012,z,.03,.075,.038);
}
function rack(g,y,z,lot){
 for(const x of [-.6,.78]){
  rod(g,[x,y,z-.14],[x,y+.75,z],.028,'#9a805a');
  rod(g,[x,y,z+.14],[x,y+.75,z],.028,'#9a805a');
 }
 rod(g,[-.67,y+.74,z],[.84,y+.74,z],.023,'#846f4f');
 garment(g,-.25,y+.73,z,true,lot%2?'#698887':'#9a806a');garment(g,.38,y+.73,z,false,lot%3?'#d2c5a1':'#a4a69b');
}
function tray(g,x,y,z,r,dried){
 piece(g,new T.CylinderGeometry(r,r*.91,.07,18),'#a88754',x,y+.039,z);
 const rim=piece(g,new T.TorusGeometry(r,.018,5,18),'#b59864',x,y+.089,z);rim.rotation.x=Math.PI/2;
 for(let i=-2;i<=2;i++)box(g,'#bd9c66',x+i*r*.28,y+.079,z,.013,.01,1.7*r*Math.sqrt(1-(i*.28)**2));
 if(dried)for(let i=0;i<13;i++){
  const a=i*2.4,rad=r*.75*Math.sqrt(i/13);
  const item=piece(g,new T.IcosahedronGeometry(1,0),i%3?'#a67846':'#bd9261',x+rad*Math.cos(a),y+.10,z+rad*Math.sin(a));
  item.scale.set(.043,.021,.062);item.rotation.y=a;
 }
}
function crock(g,x,z){
 const profile=[[.13,0],[.20,.05],[.24,.23],[.22,.38],[.155,.43],[.17,.465]];
 piece(g,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),14),'#835c42',x,0,z);
 piece(g,new T.ConeGeometry(.198,.095,14),'#b1976c',x,.49,z);
}
export function householdDetails(g,kind,base,layout,x,z,roofHeight){
 const lot=Math.floor(x/18)+Math.floor(z/16);
 const flat=base==='两层街屋'||base==='三层平顶民居';
 const drying=flat&&(kind==='鱼丸店'||kind==='日用杂货'||lot%5===0);
 const airing=flat&&!drying&&(kind==='海味行'||lot%4===1);
 if(drying||airing){
  const roofZ=layout.front-(Math.max(layout.roofDepth,1)+.4)/2;
  const top=roofHeight;
  const fittings=new T.Group();fittings.position.set(.36,top,roofZ+.10);g.add(fittings);
  fittings.scale.setScalar(.66);
  if(drying)rack(fittings,0,0,lot);
  else{tray(fittings,-.30,0,0,.22,true);tray(fittings,.37,0,0,.20,true)}
 }
 if(kind==='小院瓦房'||(kind==='灰瓦老宅'&&lot%6===2)){
  const court=kind==='小院瓦房',cx=layout.span*(court?.34:-.35),pz=layout.front+(court?.61:.26);
  const jar=new T.Group(),size=court?.64:1;
  crock(jar,0,0);jar.position.set(cx,0,pz);jar.scale.setScalar(size);g.add(jar);
  return [cx,pz,.24*size];
 }
 if(flat && Math.cos(g.rotation.y)<0 && (kind==='海味行'||kind==='鱼丸店')){
  const rear=layout.front-Math.max(layout.roofDepth,1)-.4;
  const bench=new T.Group();bench.position.set(.47,0,rear-.23);g.add(bench);
  for(const dx of [-.34,.34])box(bench,'#8c7256',dx,.16,0,.09,.32,.33);
  box(bench,'#ab8a65',0,.33,0,.86,.08,.41);
  tray(bench,-.19,.37,0,.18,true);tray(bench,.22,.37,0,.15,false);
  return [.47,rear-.23,.45,.23];
 }
 return null;
}

export function doorstep(setting){
 const g=new T.Group();g.name=setting;
 if(setting==='歇脚凳'||setting==='晒匾'){
  for(const x of [-.25,.25])box(g,'#795f44',x,.097,0,.055,.19,.16);
  for(const z of [-.05,.05])box(g,'#a18159',0,.21,z,.66,.042,.093);
  if(setting==='晒匾')tray(g,.05,.235,0,.145,true);
 }else if(setting==='洗衣盆'){
  for(const x of [-.14,.14])box(g,'#948b76',x,.07,0,.095,.14,.19);
  const profile=[[.096,0],[.158,.085],[.162,.108],[.143,.107],[.084,.023]];
  piece(g,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),16),'#86978e',0,.14,0);
  const board=box(g,'#a08461',.075,.265,0,.09,.025,.27);board.rotation.z=.23;
  const towel=box(g,'#7a9093',.071,.281,.037,.083,.012,.12);towel.rotation.z=.23;
 }else if(setting==='柴垛'){
  for(let row=0;row<3;row++)for(let j=0;j<3-row;j++){
   const z=(j-(2-row)/2)*.073,y=.043+row*.062;
   rod(g,[-.23,y,z],[.21+.035*Math.sin(j+row),y+.014,z+.012],.041,['#876647','#a08159','#705540'][(row+j)%3]);
  }
  const handle=box(g,'#85714d',.17,.28,-.056,.023,.52,.023);handle.rotation.z=-.22;
  const brush=piece(g,new T.ConeGeometry(.089,.19,6),'#b39b65',.115,.104,-.05);brush.rotation.z=-.22;
 }
 return g;
}
