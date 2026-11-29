import * as T from '../../dist/three.module.js';

// The stairs follow the southern quay face, away from both moored boats.
const angle=Math.atan2(6,65),c=Math.cos(angle),s=Math.sin(angle),steps=9,tread=1.5;
const origin={x:785,z:472-(785-752)*6/65-.9};
export function landingHeight(x,z){
 const dx=x-origin.x,dz=z-origin.z,side=dx*c-dz*s,run=dx*s+dz*c;
 if(Math.abs(side)>4.5||run<0||run>=steps*tread)return null;
 return 4.42-.78*Math.floor(run/tread);
}
export function equipQuay(scene,blocks,paving,elevation){
 const cube=new T.BoxGeometry(1,1,1),materials=new Map(),stairs=[];
 function mat(tone){if(!materials.has(tone))materials.set(tone,new T.MeshLambertMaterial({color:tone}));return materials.get(tone)}
 function box(g,x,y,z,w,h,d,tone){
  const mesh=new T.Mesh(cube,mat(tone));mesh.scale.set(w,h,d);mesh.position.set(x,y,z);
  mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);return mesh;
 }
 const flight=new T.Group();flight.rotation.y=angle;flight.position.set(origin.x,0,origin.z);scene.add(flight);
 for(let i=0;i<steps;i++){
  const top=4.42-.78*i,bottom=-3.4;
  stairs.push(box(flight,0,(top+bottom)/2,(i+.5)*tread,9,top-bottom,tread,['#b9ab91','#c5b79b','#b7aa91'][i%3]));
 }
 // Give the quay its own straight edge instead of stretching coarse terrain cells to water level.
 const top=new T.PlaneGeometry(1,1,27,25),pos=top.attributes.position,uv=top.attributes.uv;
 for(let i=0;i<pos.count;i++){
  const u=uv.getX(i),v=1-uv.getY(i),x=745+7*v+u*(64+v),z=409+63*v-u*(5+v);
  pos.setXYZ(i,x,elevation(x,z)+.02,z);uv.setXY(i,x/1230,(625-z)/511);
 }
 top.setAttribute('bankCoord',new T.Float32BufferAttribute(new Float32Array(pos.count*2),2));
 top.computeVertexNormals();const cap=new T.Mesh(top,paving);cap.receiveShadow=true;scene.add(cap);stairs.push(cap);
 function face(x,z,length,yaw){
  const g=new T.Group();g.position.set(x,0,z);g.rotation.y=yaw;scene.add(g);
  const stone=['#958973','#aaa08a','#a4977f','#b4a68b'];
  for(let row=0;row<4;row++){
   let start=0;
   for(let j=0;start<length;j++){
    const span=Math.min(length-start,j===0&&row%2?2.7:5.4);
    box(g,0,-2.05+row*1.88,start+span/2,.65,1.85,span-.04,stone[(row+3*j)%4]);start+=span;
   }
  }
 }
 face(745,409,Math.hypot(64,5),Math.atan2(64,-5));
 face(809,404,Math.hypot(8,62),Math.atan2(8,62));
 face(817,466,Math.hypot(65,6),angle-Math.PI/2);
 function crate(x,z,w,d,y){
  const g=new T.Group();scene.add(g);g.position.set(x,y,z);
  box(g,0,.95,0,w,1.8,d,'#946d45');
  for(let i=0;i<4;i++)box(g,(i-1.5)*w/4,1.94,0,w/4-.07,.16,d,'#bb9460');
  for(const k of [-1,1])box(g,k*w*.34,1.02,0,.25,2.16,d+.09,'#806142');
 }
 for(const [x,z,n] of [[798,414,2],[801.5,414,1],[798,417,1]]){
  for(let i=0;i<n;i++)crate(x,z,3.4,2.6,4.42+i*2.1);
  blocks.push([x,z,1.7,1.3]);
 }
 const wicker=new T.CylinderGeometry(1.45,1.08,1.9,12,1,true);
 const rim=new T.TorusGeometry(1.44,.11,5,16);
 for(const [x,z] of [[803,422],[806,421],[804.6,418.8]]){
  const b=new T.Mesh(wicker,mat('#ae8755'));b.material.side=T.DoubleSide;b.position.set(x,5.4,z);scene.add(b);
  for(const [y,k] of [[5.15,.84],[5.85,.94],[6.35,1]]){
   const r=new T.Mesh(rim,mat('#80603c'));r.rotation.x=-Math.PI/2;r.scale.setScalar(k);r.position.set(x,y,z);scene.add(r);
  }
  blocks.push([x,z,1.4,1.4]);
 }
 // Folded nets rest on the apron; the warp and weft follow the same draped surface.
 const threads=[],points=[],indices=[],nx=22,nz=15;
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/nz;
  points.push(803+u*8+.42*Math.sin(v*7),4.58+Math.sin(Math.PI*v)*(.5+1.55*Math.sin(u*10)**2),449+v*6+.46*Math.cos(u*8));
  const k=j*(nx+1)+i;
  if(i&&j){indices.push(k,k-1,k-nx-2,k,k-nx-2,k-nx-1);threads.push(k,k-nx-2,k-1,k-nx-1)}
 }
 const net=new T.BufferGeometry();net.setAttribute('position',new T.Float32BufferAttribute(points,3));net.setIndex(indices);net.computeVertexNormals();
 const base=new T.Mesh(net,mat('#506c5c'));base.material.side=T.DoubleSide;scene.add(base);
 const strands=net.clone();strands.setIndex(threads);
 const weave=new T.LineSegments(strands,new T.LineBasicMaterial({color:'#9fba96'}));weave.position.y=.06;scene.add(weave);
 blocks.push([807,452,4,3]);
 return stairs;
}
