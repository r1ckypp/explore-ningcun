import pavingUrl from './地表材质/错缝石板.webp';
import * as T from '../../dist/three.module.js';

export const bankLevel=4.4;
const entries=[147,340,490],turnLength=7,edge=-11.5;
const count=9,run=1.45,stairWidth=6.4,workLength=8,workWidth=8.2;
const low=-1.4;
const level=i=>bankLevel+(low-bankLevel)*(i+1)/count;

// Each flight runs downstream from a flush turning landing to a wider washing stone.
export function bankEntry(center,x,z){
 const outward=z-center(x)-edge;
 if(outward<0)return null;
 for(const cx of entries){
  const along=x-cx-turnLength/2;
  if(along>=-turnLength&&along<=count*run+workLength&&outward<=(along>=count*run?workWidth:stairWidth))return cx;
 }
 return null;
}
export function bankStepHeight(center,x,z){
 const cx=bankEntry(center,x,z);
 if(cx===null)return null;
 const along=x-cx-turnLength/2;
 return along<=0?bankLevel:level(Math.min(count-1,Math.floor(along/run)));
}
export function behindBankRail(center,x,z){
 const offset=z-center(x)-edge;
 return x>=138&&x<=563&&offset>-.8&&offset<1.6&&!entries.some(cx=>Math.abs(x-cx)<turnLength/2);
}
export function bankTurn(center,cx){
 return [[cx,center(cx)+edge-3],[cx,center(cx)+edge+4]];
}
export function buildEmbankment(scene,center){
 const pieces=[],pose=new T.Object3D(),palette=['#a39982','#b0a790','#989381','#afa58f'];
 function block(x,y,z,w,h,d,yaw,tone){
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.y=yaw;pose.updateMatrix();
  pieces.push([pose.matrix.clone(),new T.Color(tone)]);
 }
 const top=bankLevel,courses=5,h=(top+2.65)/courses;
  const spans=[[138,143.5],[150.5,336.5],[343.5,486.5],[493.5,563]];
  for(const [a,b] of spans)for(let k=0;k<courses;k++){
   for(let x=a,i=0;x<b-.001;i++){
    const end=Math.min(b,x+(i===0&&k%2?1.7:3.4)),cx=(x+end)/2;
    const dz=center(end)-center(x),yaw=-Math.atan2(dz,end-x),w=Math.hypot(end-x,dz);
    block(cx,top-(k+.5)*h,center(cx)+edge,w-.018,h-.025,1.25,yaw,palette[(i+2*k)%4]);
    if(k===0){
     block(cx,top+.06,center(cx)+edge,w,.19,1.5,yaw,'#cbbda2');
     if(i%2===0)block(cx,top+.75,center(cx)+edge,.71,1.45,.72,yaw,'#b7ad96');
    }
    x=end;
   }
  }
 for(const [a,b] of spans){
  const bays=Math.ceil((b-a)/6);
  for(let j=0;j<bays;j++){
   const x=a+(b-a)*j/bays,end=a+(b-a)*(j+1)/bays;
   const dz=center(end)-center(x);block((x+end)/2,top+.93,(center(x)+center(end))/2+edge,Math.hypot(end-x,dz),.33,.42,-Math.atan2(dz,end-x),'#c5bba6');
  }
 }
 // Follow the bank at both ends of every tread. The straight top edge remains level.
 const pos=[],colors=[];
 function slab(a,b,depth,y,tone){
  const za=center(a)+edge,zb=center(b)+edge,bottom=-2.7;
  const corners=[[a,y,za],[a,y,za+depth],[b,y,zb+depth],[b,y,zb],
   [a,bottom,za],[a,bottom,za+depth],[b,bottom,zb+depth],[b,bottom,zb]];
  const colour=new T.Color(tone);
  for(const face of [[0,1,2,3],[1,5,6,2],[3,2,6,7],[0,4,5,1],[0,3,7,4]]){
   for(const i of [0,1,2,0,2,3]){pos.push(...corners[face[i]]);colors.push(colour.r,colour.g,colour.b)}
  }
 }
 for(const cx of entries){
  const head=cx+turnLength/2;
  slab(head-turnLength,head,stairWidth,bankLevel,'#beb49d');
  for(let k=0;k<courses;k++){
   const cuts=k%2?[0,.28,.75,1]:[0,.52,1];
   for(let j=1;j<cuts.length;j++){
    const a=head-turnLength+turnLength*cuts[j-1],b=head-turnLength+turnLength*cuts[j];
    const dz=center(b)-center(a),yaw=-Math.atan2(dz,b-a);
    block((a+b)/2,top-(k+.5)*h,(center(a)+center(b))/2+edge+stairWidth,
     Math.hypot(b-a,dz)-.035,h-.035,.16,yaw,palette[(k+j)%4]);
   }
  }
  for(let i=0;i<count;i++)slab(head+i*run,head+(i+1)*run,stairWidth,level(i),palette[i%4]);
  const foot=head+count*run;
  for(let i=0;i<3;i++)slab(foot+workLength*i/3,foot+workLength*(i+1)/3,workWidth,low,['#979583','#aaa58e','#9d9a86'][i]);
  const washX=foot+workLength-2.15;
  block(washX,low+.13,center(washX)+edge+workWidth-.85,3.3,.26,1.5,0,'#8c8e80');
 }
 const stairGeo=new T.BufferGeometry();
 stairGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));stairGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));stairGeo.computeVertexNormals();
 const flights=new T.Mesh(stairGeo,new T.MeshLambertMaterial({vertexColors:true}));
 flights.castShadow=flights.receiveShadow=true;scene.add(flights);
 const vertices=[],indices=[],uv=[];
 for(let x=138;x<=563;x++){
  const line=center(x);
  for(const offset of [-20.5,edge]){
   vertices.push(x,bankLevel+.045,line+offset);uv.push((x-138)/18,(offset+25)/18);
  }
  const i=(x-138)*2;if(i)indices.push(i-2,i-1,i,i,i-1,i+1);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
 const paving=new T.TextureLoader().load(pavingUrl);paving.colorSpace=T.SRGBColorSpace;paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.anisotropy=4;
 const quay=new T.Mesh(geo,new T.MeshLambertMaterial({map:paving,color:'#e2d8c3'}));quay.receiveShadow=true;scene.add(quay);
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),pieces.length);
 pieces.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
 mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);return [mesh,quay,flights];
}
