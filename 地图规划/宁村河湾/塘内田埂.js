import * as T from '../../dist/three.module.js';

// Ridges and their walk height use the same segments, including the four outlet gaps.
export function fieldRidges(svg){
 const segments=[],outlets=[[666,295],[657,313],[639,490],[680,483]];
 function add(ax,az,bx,bz,access=false){
  const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
  segments.push({ax,az,bx,bz,dx,dz,len,access});
 }
 for(const p of svg.querySelectorAll('#fields path')){
  const n=p.getAttribute('d').match(/[-\d.]+/g).map(Number);
  for(let i=0;i<n.length;i+=2)add(n[i],n[i+1],n[(i+2)%n.length],n[(i+3)%n.length]);
 }
 for(const chain of svg.querySelector('#field-access path').getAttribute('d').split('M').slice(1)){
  const n=chain.match(/[-\d.]+/g).map(Number);
  for(let i=2;i<n.length;i+=2)add(n[i-2],n[i-1],n[i],n[i+1],true);
 }
 const gap=(x,z)=>outlets.some(([ox,oz])=>Math.hypot(x-ox,z-oz)<1.55);
 function rise(x,z){
  if(x<623||x>852||z<201||z>546)return 0;
  let up=0;
  for(const {ax,az,dx,dz,len,access} of segments){
   const u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(len*len)));
   const px=ax+dx*u,pz=az+dz*u,dist=Math.hypot(x-px,z-pz);
   if(dist<1.45&&(access||!gap(px,pz)))up=Math.max(up,(access?.29:.48)*Math.min(1,(1.45-dist)/.63));
  }
  return up;
 }
 function build(height,river,blocks){
  const pos=[],rgb=[];
  function quad(a,b,c,d,colour){
   const col=new T.Color(colour);
   for(const v of [a,b,d,b,c,d]){pos.push(...v);rgb.push(col.r,col.g,col.b)}
  }
  for(const {ax,az,dx,dz,len,access} of segments){
   const count=Math.ceil(len/1.2);
   for(let i=0;i<count;i++){
    const mid=(i+.5)/count;
    if(!access&&gap(ax+mid*dx,az+mid*dz))continue;
    const cross=(u,side,h)=>{
     const x=ax+u*dx-dz/len*side,z=az+u*dz+dx/len*side;
     return [x,height(x,z,false)+h,z];
    };
    const section=u=>[cross(u,-1.45,.035),cross(u,-.82,access?.29:.48),cross(u,.82,access?.29:.48),cross(u,1.45,.035)];
    const a=section(i/count),b=section((i+1)/count);
    const colours=['#8f9165',access?'#b8a37d':'#ab9d71','#94956a'];
    for(let k=0;k<3;k++)quad(a[k],b[k],b[k+1],a[k+1],colours[k]);
   }
  }
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geom.computeVertexNormals();
  const m=new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.receiveShadow=true;
  const group=new T.Group();group.add(m);
  // Paired stone cheeks keep each narrow field outlet open through the earth bank.
  const stone=new T.MeshLambertMaterial({color:'#a79d85'}),shape=new T.BoxGeometry(1,1,1);
  for(const [x,z] of outlets){
   for(const sign of [-1,1]){
    const cheek=new T.Mesh(shape,stone);cheek.scale.set(.45,.75,2.55);
    cheek.position.set(x+sign*1.12,height(x,z,false)+.31,z);group.add(cheek);
   }
  }
  const slab=new T.Mesh(shape,stone);slab.scale.set(2.9,.36,4.3);slab.rotation.y=.16;
  slab.position.set(670,height(670,302,false)+.36,302);group.add(slab);
  function solid(x,y,z,w,h,d,material){
   const mesh=new T.Mesh(shape,material);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);
   mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);return mesh;
  }
  // The river sits below field level. A small lift pump feeds the northern plot.
  const metal=new T.MeshLambertMaterial({color:'#5f796a'}),iron=new T.MeshLambertMaterial({color:'#685f50'});
  const pumpZ=384,px=river(pumpZ)+25,py=height(px,pumpZ,false);
  solid(px,py+.24,pumpZ,3.6,.48,2.9,stone);
  solid(px,py+1.02,pumpZ,2.35,1.14,1.7,metal);
  for(let i=0;i<5;i++)solid(px-.85+i*.39,py+1.16,pumpZ, .13,1.14,1.85,metal);
  blocks.push([px,pumpZ,1.8,1.45]);
  function pipe(a,b,r,mat){
   const start=new T.Vector3(...a),vec=new T.Vector3(...b).sub(start);
   const mesh=new T.Mesh(new T.CylinderGeometry(r,r,vec.length(),10),mat);
   mesh.position.copy(start).addScaledVector(vec,.5);
   mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vec.normalize());group.add(mesh);
  }
  const intake=river(pumpZ)+14;
  pipe([intake,-2.45,pumpZ],[intake+2,-.5,pumpZ],.35,iron);
  pipe([intake+2,-.5,pumpZ],[px-1,py+.96,pumpZ],.34,metal);
  pipe([px+1,py+.96,pumpZ],[650,py+1.05,pumpZ],.32,metal);
  pipe([650,py+1.05,pumpZ],[650,py+.21,pumpZ],.34,iron);
  // Retain the exposed earth at the two ditch mouths; leave the centre clear to the river.
  for(const [z,angle] of [[308,-.113],[498,-.125]]){
   const bank=river(z)+19;
   for(const side of [-1,1]){
    const lip=solid(bank,height(bank,z,false)+.45,z+side*1.64,5.5,1.06,.48,stone);
    lip.rotation.z=.34;lip.rotation.y=-angle;
   }
  }
  return group;
 }
 return {rise,build};
}
