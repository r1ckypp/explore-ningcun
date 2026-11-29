import * as T from '../../dist/three.module.js';

export const bridgeAxis=x=>437-(x-579)/62;
export const bridgeLevel=x=>1+8.7*Math.sin(Math.PI*(x-575)/71)**2;

export function stoneCrossing(scene,river,blocks){
 const positions=[],colours=[];
 const ash=['#a8977c','#b5a387','#ab9980','#c0ae90','#afa18c'];
 function quad(a,b,c,d,tone){
  const col=new T.Color(tone);
  for(const p of [a,b,d,b,c,d]){positions.push(...p);colours.push(col.r,col.g,col.b)}
 }
 const point=(x,y,z)=>[x,y,bridgeAxis(x)+z];
 function rail(a,b,z,width,lo,hi,tone){
  const pts=x=>[point(x,bridgeLevel(x)+lo,z-width/2),point(x,bridgeLevel(x)+lo,z+width/2),
   point(x,bridgeLevel(x)+hi,z+width/2),point(x,bridgeLevel(x)+hi,z-width/2)];
  const l=pts(a),r=pts(b);
  for(let i=0;i<4;i++)quad(l[i],l[(i+1)%4],r[(i+1)%4],r[i],tone);
  quad(...l,tone);quad(...r,tone);
 }
 const middle=610.5,segments=25;
 function arch(t,outer){
  return [middle-(outer?20.8:19)*Math.cos(t),-2.8+(outer?11.35:10.05)*Math.sin(t)];
 }
 for(let i=0;i<segments;i++){
  const t=i*Math.PI/segments,u=(i+1)*Math.PI/segments;
  const [x,y]=arch(t,false),[xx,yy]=arch(u,false);
  quad(point(x,y,-8),point(xx,yy,-8),point(xx,yy,8),point(x,y,8),'#857964');
  for(const side of [-1,1]){
   const [a,h]=arch(t,true),[b,k]=arch(u,true),z=side*8;
   quad(point(a,h,z),point(b,k,z),point(b,bridgeLevel(b)+.05,z),point(a,bridgeLevel(a)+.05,z),ash[Math.floor(i/3)%5]);
   quad(point(x,y,z+.09*side),point(xx,yy,z+.09*side),point(b,k,z+.09*side),point(a,h,z+.09*side),ash[(i*3)%5]);
  }
 }
 for(const [start,end] of [[575,middle-20.8],[middle+20.8,646]]){
  for(let i=0;i<4;i++){
   const a=start+(end-start)*i/4,b=start+(end-start)*(i+1)/4;
   for(const side of [-8,8])quad(point(a,-3.1,side),point(b,-3.1,side),point(b,bridgeLevel(b),side),point(a,bridgeLevel(a),side),ash[i%5]);
  }
 }
 for(const side of [-1,1]){
  const z=side*7.95;
  for(let i=0;i<9;i++){
   const x=576+i*8.6;
   rail(x-.62,x+.62,z,1.22,.22,3.7,'#bcae95');
   rail(x-.77,x+.77,z,1.54,3.7,4.03,'#d4c5a8');
   if(i<8){
    rail(x+.6,x+8,z,.68,2.42,2.93,'#ccbea4');
    rail(x+.6,x+8,z,.5,1.22,1.55,'#b6a98f');
   }
  }
  blocks.push([610.5,bridgeAxis(610.5)+z,35,.44,Math.atan(1/62)]);
 }
 // Stone revetments follow the village bank; only the landing on the field bank is faced.
 for(const [side,start,end] of [[-1,328,509],[1,412,463]]){
  for(let z=start,i=0;z<end;z+=4,i++){
   const next=Math.min(end,z+4);
   const endHeight=p=>Math.min(1,(p-start)/13,(end-p)/13);
   const bank=(p,off,y)=>[river(p)+side*off,y,p];
   const h=p=>-.6+1.76*endHeight(p);
   quad(bank(z,18.4,-2.4),bank(next,18.4,-2.4),bank(next,19.3,h(next)),bank(z,19.3,h(z)),ash[i%5]);
   quad(bank(z,19.3,h(z)),bank(next,19.3,h(next)),bank(next,21.8,h(next)),bank(z,21.8,h(z)),'#c1b399');
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3));geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
}
