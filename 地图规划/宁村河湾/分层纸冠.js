import * as T from '../../dist/three.module.js';

// Branch forks and spray tips, in percent of the original illustration (top-left origin).
const profiles={
 '街边香樟':{length:.85,breadth:.92,ink:['#65713d','#8c914f'],sprays:[
 [44,29,35,17],[52,22,57,12],[61,31,69,23],[30,44,22,37],[60,49,77,42],
 [38,52,27,48],[43,37,39,30],[54,43,56,34],[62,59,66,53],[48,49,47,43]]},
 '河岸小榕':{length:.94,breadth:.81,ink:['#748041','#a0a456'],sprays:[
 [25,49,15,40],[39,31,35,16],[46,28,46,13],[53,33,60,19],[65,34,74,24],
 [78,39,87,32],[23,47,20,38],[48,31,53,23],[57,44,63,39],[69,48,74,41]]},
 '桥头老榕':{length:.78,breadth:.9,ink:['#637241','#969543'],sprays:[
 [16,39,9,32],[27,29,21,17],[40,23,44,12],[53,26,56,17],[67,36,75,30],
 [83,45,90,40],[21,39,17,32],[37,32,34,24],[48,38,50,31],[60,40,64,33],[77,54,81,47]]},
 '水岸垂柳':{length:1,breadth:.32,ink:['#858956','#abac72'],willow:true,sprays:[
 [18,22,10,46],[27,20,21,57],[34,12,33,40],[41,12,45,31],[55,16,58,39],
 [68,25,74,47],[83,34,90,55],[78,43,79,67],[58,42,55,61],[28,40,27,65]]},
 '后园桂花':{length:.67,breadth:.69,ink:['#69723b','#8b9248'],sprays:[
 [32,23,23,17],[47,17,48,8],[56,30,68,19],[32,40,20,34],[62,38,80,31],
 [46,34,43,26],[59,52,72,45],[33,57,26,52]]},
 '后园枇杷':{length:1.06,breadth:.88,ink:['#6c6f37','#97934b'],sprays:[
 [44,17,39,10],[53,17,64,11],[24,39,14,43],[29,34,22,28],
 [68,40,78,31],[74,45,86,42],[38,49,34,42],[65,60,72,65]]},
 '后园小樟':{length:.67,breadth:.78,ink:['#777e43','#959854'],sprays:[
 [30,24,20,18],[47,18,50,8],[62,25,74,18],[26,41,16,36],
 [38,37,42,30],[69,33,80,26],[55,56,68,49],[78,58,87,57]]}
};
const osmanthusSprays=[
  [164,157,123,119,21,.87],[237,118,217,76,25,.79],[290,157,318,119,25,.86],
  [150,208,91,199,30,.85],[265,203,287,170,35,.80],[316,223,354,194,33,.85],
  [192,208,159,170,53,1.05],[213,248,174,220,56,.96],[250,210,235,152,51,.93],
  [284,237,308,209,56,1.00],[233,243,244,213,67,.86]
 ];
const library=new Map();
const leafStock=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
function buildCrown(name,aspect,windTip=false){
 const profile=profiles[name],willow=profile?.willow;
 const positions=[],colors=[];
 const olive=profile?[profile.ink[0],profile.ink[1]]:['#72733b','#878341','#92924b','#7b8746','#a19c51'];
 const light=profile?[profile.ink[1],profile.ink[0],profile.ink[1]]:['#929448','#a5a34f','#878d46','#a5a257','#949b52'];
 function triangle(a,b,c,tint){
  const color=new T.Color(tint);
  for(const v of [a,b,c]){
   positions.push(v[0]/420,-v[1]/420,v[2]/420);
   colors.push(color.r,color.g,color.b);
  }
 }
 function leaf(cx,cy,z,angle,length,halfWidth,rise,tint){
  const dx=Math.cos(angle),dy=Math.sin(angle);
  const point=(t,side,front)=>[cx+length*t*dx-side*dy,cy+length*t*dy+side*dx,
   z+rise*t-4*t*t+front];
  const stations=[0,.24,.50,.76,1],widths=[0,.72,1,.68,0];
  let last;
  for(let i=0;i<stations.length;i++){
   const t=stations[i],w=halfWidth*widths[i];
   const left=point(t,-w,0),right=point(t,w,0),rib=point(t,0,w*.43);
   const backL=point(t,-w,-2.6),backR=point(t,w,-2.6);
   if(last){
    const [l,r,m,bl,br]=last;
    if(i>1){triangle(l,m,left,tint);triangle(m,r,right,tint);triangle(bl,backL,br,'#6e7140')}
    if(i<stations.length-1){triangle(m,rib,left,tint);triangle(m,right,rib,tint);triangle(backL,backR,br,'#6e7140')}
    for(const [a,b,c,d] of [[l,left,backL,bl],[right,r,br,backR]]){
     triangle(a,b,c,'#c3b782');triangle(a,c,d,'#c3b782');
    }
   }
   last=[left,right,rib,backL,backR];
  }
 }
 const sprays=profile?profile.sprays.map(([bx,by,x,y],i)=>[
  bx*.01*420*aspect,by*4.2,x*.01*420*aspect,y*4.2,
  i<Math.ceil(profile.sprays.length/2)?23+i%3*4:48+i%4*5,.86+.07*(i%4)
 ]):osmanthusSprays;
 function twig(a,b,radius){
  // A narrow folded strip joins each forward spray to a printed branch.
  const side=new T.Vector2(b[1]-a[1],a[0]-b[0]).normalize().multiplyScalar(radius);
  const left=[a[0]-side.x,a[1]-side.y,a[2]],right=[a[0]+side.x,a[1]+side.y,a[2]];
  const tip=[b[0]+side.x*.35,b[1]+side.y*.35,b[2]];
  triangle(left,right,tip,'#76633d');triangle(left,tip,b,'#76633d');
 }
 for(const [i,[bx,by,x,y,z,scale]] of sprays.entries()){
  if(name==='桥头老榕'&&(i===5)!==windTip)continue;
  twig([bx,by,0],[x,y,z],willow?1.5:2.2);
  const palette=z>40?light:olive;
  for(let j=0;j<(willow?8:5);j++){
   const t=willow?.26+j*.10:1;
   const angle=willow?Math.PI/2+(j%2?-.34:.48)+.15*Math.sin(i):j*1.23+i*.78;
   leaf(bx+(x-bx)*t,by+(y-by)*t,z*t+j*.6,angle,
    (26+(i*7+j*3)%14)*scale*(profile?.length??1),(8+(i+j)%4)*scale*(profile?.breadth??1),
    7+(j*3+i)%10,palette[(i+j)%palette.length]);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 return geo;
}
export function addPaperCrown(tree,name){
 const {width,height}=tree.geometry.parameters,aspect=width/height;
 if(!library.has(name))library.set(name,buildCrown(name,aspect));
 const crown=new T.Mesh(library.get(name),leafStock);
 // Use the actual printed sheet's coordinate frame, including its root offset and lean.
 const pos=tree.geometry.attributes.position;
 const corner=new T.Vector3().fromBufferAttribute(pos,0);
 const right=new T.Vector3().fromBufferAttribute(pos,1).sub(corner).normalize();
 const up=corner.clone().sub(new T.Vector3().fromBufferAttribute(pos,2)).normalize();
 crown.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,right.clone().cross(up)));
 crown.position.copy(corner);crown.scale.setScalar(height);
 crown.castShadow=crown.receiveShadow=true;crown.userData.gardenTree=!!tree.userData.gardenTree;
 if(name==='桥头老榕'){
  const [bx,by,tx,ty]=profiles[name].sprays[5],x=bx*.01*aspect,y=-by*.01;
  const tip=new T.Mesh(buildCrown(name,aspect,true).translate(-x,-y,0),leafStock);
  tip.name='临水枝梢';tip.position.set(x,y,0);tip.receiveShadow=true;tip.userData.leafTip=[(tx-bx)*.01*aspect,(by-ty)*.01,31/420];crown.add(tip);
 }
 tree.add(crown);
}
