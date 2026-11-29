import * as T from '../../dist/three.module.js';

export const templeAxis=466,hallZ=389,hallScale=1.14;
const doorZ=hallZ+1.55*hallScale*8;
const courses=[
 {half:21.9,z:doorZ-1.1,depth:2.7,h:1.44},
 {half:11.3,z:doorZ+1.6,depth:1.35,h:1.08},
 {half:11.9,z:doorZ+2.95,depth:1.35,h:.72},
 {half:12.5,z:doorZ+4.30,depth:1.35,h:.36}
];
export function templeStepRise(x,z){
 for(const row of courses)if(Math.abs(x-templeAxis)<=row.half && z>=row.z&&z<=row.z+row.depth)return row.h;
 return 0;
}

export function templeCourt(buildVillage,scene,height,blocks,scenery,registerRig,markLot){
 const base=height(templeAxis,hallZ,false),cube=new T.BoxGeometry(1,1,1);
 const stocks=new Map();
 function box(group,x,y,z,w,h,d,tone){
  if(!stocks.has(tone))stocks.set(tone,new T.MeshLambertMaterial({color:tone}));
  const mesh=new T.Mesh(cube,stocks.get(tone));mesh.scale.set(w,h,d);mesh.position.set(x,y,z);
  mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);return mesh;
 }
 const steps=[];
 // Support the whole hall, including its rear and gable walls, on the raised stone base.
 const depth=2*1.04*hallScale*8,back=doorZ-depth;
 box(scene,templeAxis,base+.72,(back+doorZ)/2,45.2,1.44,depth,'#b5a68d');
 for(const [i,row] of courses.entries()){
  const count=Math.ceil(2*row.half/5.2),width=2*row.half/count;
  for(let j=0;j<count;j++){
   steps.push(box(scene,templeAxis-row.half+(j+.5)*width,base+row.h/2,row.z+row.depth/2,
    width-.035,row.h,row.depth,['#bdaf97','#c8b99e','#bbae96'][(i+j)%3]));
  }
 }
 // Low, inward-facing side halls shelter the two flanks of the inner court.
 // Their porches stop behind the gateway and leave the processional axis open.
 for(const side of [-1,1]){
  const x=templeAxis+side*16.6,z=415.5,k=6.7,angle=-side*Math.PI/2;
  const rig=buildVillage('庙院侧厢'),wing=rig.root;
  wing.name=side<0?'西厢':'东厢';
  wing.scale.set(k,k,k*.70);wing.rotation.y=angle;wing.position.set(x,base,z);
  scene.add(wing);scenery.push(wing);registerRig(rig,7);
  markLot(x,z,angle,2.65*.94*k,-1.08*k*.70,.92*k*.70);
  blocks.push([x,z,2.65*.45*k,1.06*k*.70,angle]);
 }
 // Flush stone borders define the square without adding obstacles to the dance area.
 for(const side of [-1,1]){
  box(scene,templeAxis+side*24,base+.031,448,.40,.05,35,'#a99b82');
  box(scene,templeAxis+side*17.4,base+.031,461.9,13.4,.05,.42,'#aa9c83');
 }
 return steps;
}

export const performanceCourt={left:443,right:489,north:460,south:491};

export const courtCenter={x:(performanceCourt.left+performanceCourt.right)/2,z:(performanceCourt.north+performanceCourt.south)/2};

export function furnishSquare(scene,height,blocks,registerRig){
 const wood=new T.MeshLambertMaterial({color:'#815a3a'}),bamboo=new T.MeshLambertMaterial({color:'#bc9863'});
 const stone=new T.MeshLambertMaterial({color:'#a49c88'}),clay=new T.MeshLambertMaterial({color:'#81503b'});
 const porcelain=new T.MeshLambertMaterial({color:'#c2c2a7'}),tea=new T.MeshLambertMaterial({color:'#694630'});
 const cube=new T.BoxGeometry();
 function mesh(parent,geometry,material,x,y,z){
  const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
 }
 function box(parent,material,x,y,z,w,h,d){
  const m=mesh(parent,cube,material,x,y,z);m.scale.set(w,h,d);return m;
 }
 function at(x,z,yaw=0){
  const group=new T.Group();group.position.set(x,height(x,z),z);group.rotation.y=yaw;scene.add(group);return group;
 }
 for(const [x,z,a] of [[566,415,.25],[586,415,1.28]]){
  const bench=at(x,z,a);
  for(const dx of [-1.9,1.9])box(bench,stone,dx,.53,0,.85,1.06,1.14);
  box(bench,stone,0,1.32,0,5.65,.55,1.55);blocks.push([x,z,2.83,.78,a]);
 }
 const stall=at(420,473,.073),top=new T.Group();stall.add(top);
 top.position.set(0,2.75,-1.04);
 for(const dx of [-2.4,2.4])for(const dz of [-.81,.81])box(stall,wood,dx,1.36,dz,.24,2.72,.24);
 box(top,wood,0,0,1.04,5.55,.27,2.08);
 const pot=mesh(top,new T.SphereGeometry(.55,10,7),clay,-1,.61,1);pot.scale.y=.83;
 mesh(top,new T.CylinderGeometry(.36,.42,.12,10),clay,-1,1.04,1);
 const spout=mesh(top,new T.CylinderGeometry(.12,.19,.62,8),clay,-.5,.76,1);spout.rotation.z=-.9;
 mesh(top,new T.TorusGeometry(.29,.065,5,10),clay,-1.48,.73,1);
 for(const [x,z] of [[.43,.77],[1.23,.9],[.7,1.5]]){
  mesh(top,new T.CylinderGeometry(.31,.17,.25,9),porcelain,x,.27,z);
  mesh(top,new T.CircleGeometry(.25,9),tea,x,.40,z).rotation.x=-Math.PI/2;
 }
 blocks.push([420,473,2.78,1.05,.073]);
 const stools=[];
 for(const dx of [-1.8,1.8]){
  const stool=new T.Group();stool.position.set(dx,0,2.45);stall.add(stool);stools.push(stool);
  box(stool,bamboo,0,1.38,0,1.65,.23,1.05);
  for(const sx of [-.60,.60])for(const sz of [-.34,.34])box(stool,bamboo,sx,.65,sz,.18,1.3,.18);
  const pos=stool.getWorldPosition(new T.Vector3());blocks.push([pos.x,pos.z,.83,.53,.073]);
 }
 registerRig({root:stall,pose(v){
  top.rotation.x=(1-T.MathUtils.smoothstep(v,.05,.68))*1.43;
  stools.forEach((s,i)=>{const t=T.MathUtils.smoothstep(v,.42+i*.09,1);s.scale.y=.09+.91*t;s.rotation.z=(1-t)*.35});
 }},8);
 const shade=new T.MeshLambertMaterial({color:'#ffe0a0',emissive:'#ffb44c',emissiveIntensity:.85});
 const frame=new T.MeshLambertMaterial({color:'#733f2c'});
 const lamps=new T.Group();scene.add(lamps);lamps.visible=false;
 const solids=[];
 for(const x of [performanceCourt.left-1.7,performanceCourt.right+1.7])for(const z of [470,485]){
  const g=new T.Group();lamps.add(g);g.position.set(x,height(x,z),z);
  box(g,frame,0,.22,0,1.65,.44,1.65);
  mesh(g,new T.CylinderGeometry(.74,.62,1.85,6),shade,0,1.48,0);
  for(const y of [.56,2.40])mesh(g,new T.CylinderGeometry(.88,.88,.18,6),frame,0,y,0);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;box(g,frame,.68*Math.sin(a),1.48,.68*Math.cos(a),.07,1.8,.07)}
  solids.push([x,z,.83,.83]);
 }
 return (daylight,fair)=>{
  const show=fair&&daylight<.46;
  if(lamps.visible===show)return;
  lamps.visible=show;
  if(show)blocks.push(...solids);
  else for(const solid of solids){const i=blocks.indexOf(solid);if(i>=0)blocks.splice(i,1)}
 };
}
