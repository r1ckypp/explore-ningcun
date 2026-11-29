import * as T from '../../dist/three.module.js';

const stock=new Map(),cube=new T.BoxGeometry(1,1,1);
function material(tone){
 if(!stock.has(tone))stock.set(tone,new T.MeshLambertMaterial({color:tone,side:T.DoubleSide}));
 return stock.get(tone);
}
function block(g,x,y,z,w,h,d,tone){
 const m=new T.Mesh(cube,material(tone));m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);
}
function sheet(g,points,tone){
 const xyz=[];
 for(let i=1;i<points.length-1;i++)xyz.push(...points[0],...points[i],...points[i+1]);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.computeVertexNormals();g.add(new T.Mesh(geo,material(tone)));
}
function cord(g,a,b,r,tone){
 const start=new T.Vector3(...a),v=new T.Vector3(...b).sub(start);
 const mesh=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),6),material(tone));
 mesh.position.copy(start).addScaledVector(v,.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());g.add(mesh);
}
function vessel(cargo,colour){
 const g=new T.Group();
 const stations=[[-12,2.35,2.65],[-8,3.25,2.4],[1,3.55,2.3],[7,2.85,2.65],[12,.12,3.55]];
 for(let i=1;i<stations.length;i++){
  const [a,b]=stations.slice(i-1,i+1);
  for(const sign of [-1,1]){
   const pt=([z,w,h],fraction,y)=>[sign*w*fraction,y??h,z];
   sheet(g,[pt(a,.68,-.8),pt(b,.68,-.8),pt(b,.93,1),pt(a,.93,1)],'#795446');
   sheet(g,[pt(a,.93,1),pt(b,.93,1),pt(b,1),pt(a,1)],colour);
   sheet(g,[pt(a,1),pt(b,1),pt(b,.91),pt(a,.91)],'#d7b882');
  }
  sheet(g,[[-a[1]*.91,a[2]-.15,a[0]],[a[1]*.91,a[2]-.15,a[0]],[b[1]*.91,b[2]-.15,b[0]],[-b[1]*.91,b[2]-.15,b[0]]],'#a78a65');
 }
 sheet(g,[[-2.35,2.65,-12],[2.35,2.65,-12],[1.6,-.8,-12],[-1.6,-.8,-12]],colour);
 block(g,0,3.85,-5.8,4.9,3.3,5.3,'#e3d7b4');
 block(g,0,5.62,-5.8,5.45,.35,5.85,'#718278');
 for(const sign of [-1,1])for(const z of [-7,-5.25])
  block(g,sign*2.48,4.42,z,.08,1.25,1.25,'#425e62');
 for(const x of [-1.35,0,1.35])block(g,x,4.42,-3.11,1.02,1.25,.08,'#435f62');
 if(cargo){
  for(const x of [-1.32,1.32])for(const z of [-.8,3.1,7])block(g,x,3.14,z,2.45,1.65,3.35,z===3.1?'#817d68':'#995e42');
 }else{
  cord(g,[0,2.4,-1],[0,9.7,-1],.13,'#836744');
  sheet(g,[[0,9.55,-1],[.22,9.1,1.5],[0,8.55,-1]],'#b5573b');
  for(const sign of [-1,1]){
   cord(g,[0,8.3,-1],[sign*2.8,2.85,5],.06,'#897c60');
   for(const z of [-7,4]){
    const tyre=new T.Mesh(new T.TorusGeometry(.69,.17,6,12),material('#494941'));
    tyre.rotation.y=Math.PI/2;tyre.position.set(sign*3.25,1.67,z);g.add(tyre);
   }
  }
  block(g,0,2.76,3.9,3.3,.85,3.4,'#758474');
 }
 return g;
}
export function placeBoats(scene){
 const direction=Math.atan2(8,62),quayX=z=>809+(z-404)*8/62;
 for(const [z,size,reverse,colour] of [[418,1.15,false,'#466d7d'],[449,.95,true,'#4e7774']]){
  const boat=vessel(false,colour);
  boat.scale.setScalar(size);boat.rotation.y=direction+(reverse?Math.PI:0);
  boat.position.set(quayX(z)+3.55*size+1.15,-2.8,z);scene.add(boat);boat.updateMatrixWorld();
  for(const end of [-1,1]){
   const onboard=boat.localToWorld(new T.Vector3(reverse?2.4:-2.4,2.7,end*8.5));
   const bz=onboard.z+end*(reverse?-2.7:2.7),bx=quayX(bz)-.85;
   block(scene,bx,4.75,bz,.85,.85,.85,'#655e50');
   cord(scene,onboard.toArray(),[bx,5.1,bz],.095,'#837454');
  }
 }
 const coaster=vessel(true,'#596c70');coaster.scale.set(2.9,1.8,4.3);coaster.rotation.y=1.43;
 coaster.position.set(1080,-2.8,206);scene.add(coaster);
}
