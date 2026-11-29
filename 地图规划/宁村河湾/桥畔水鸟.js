import * as T from '../../dist/three.module.js';

const paper=new Map();
function ink(color){
 if(!paper.has(color))paper.set(color,new T.MeshLambertMaterial({color,side:T.DoubleSide}));
 return paper.get(color);
}

function cut(points,color){
 const shape=new T.Shape();
 points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));
 shape.closePath();
 return new T.Mesh(new T.ShapeGeometry(shape),ink(color));
}

function duck(){
 const bird=new T.Group();
 const body=[[ -1.6,.88],[-.96,.73],[-.45,.89],[.16,.85],[.48,.96],[.44,1.31],[.62,1.56],[.92,1.62],[1.14,1.48],[1.2,1.27],[.99,1.12],[1.04,.74],[.85,.42],[.42,.22],[-.29,.18],[-.89,.32],[-1.35,.57]];
 const shape=new T.Shape(body.map(([x,y])=>new T.Vector2(x,y)));
 const hull=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.50,bevelEnabled:false}),[ink('#b08653'),ink('#88603a')]);
 hull.position.z=-.25;bird.add(hull);
 for(const side of [-1,1]){
  const pieces=[
   [[[.45,1.19],[.44,1.31],[.62,1.56],[.92,1.62],[1.14,1.48],[1.2,1.27],[.99,1.12],[.69,1.04]],'#445c48'],
   [[[1.10,1.32],[1.57,1.24],[1.45,1.14],[1.12,1.17]],'#d39440'],
   [[[-1.24,.80],[-.65,.85],[.03,.76],[.39,.58],[.10,.44],[-.51,.46]],'#e3cc9c'],
   [[[-.95,.71],[-.42,.66],[.04,.54],[-.54,.56]],'#735132'],
   [[[.96,1.43],[1.06,1.41],[1.05,1.34],[.96,1.35]],'#312c24']
  ];
  pieces.forEach(([pts,c],i)=>{const piece=cut(pts,c);piece.position.z=side*(.26+i*.008);bird.add(piece)});
 }
 return bird;
}

export function bridgeWildlife(scene,river){
 const flock=new T.Group();scene.add(flock);
 const birds=[1.25,.92].map(size=>{
  const bird=duck();bird.scale.setScalar(size);flock.add(bird);return bird;
 });
 const wakes=birds.map(()=>{
  const wake=cut([[-.4,0],[-1.6,.47],[-3.0,.76],[-1.65,.38],[-.8,0],[-1.65,-.38],[-3.0,-.76],[-1.6,-.47]],'#bfd1ae');
  wake.rotation.x=-Math.PI/2;
  const pivot=new T.Group();pivot.add(wake);flock.add(pivot);return pivot;
 });
 const leaves=Array.from({length:9},(_,i)=>{
  const leaf=cut([[-.9,0],[-.32,.39],[.17,.34],[.86,.03],[.15,-.29],[-.4,-.24]],['#b76630','#d19e42','#94713d'][i%3]);
  const vein=cut([[-.92,-.025],[.69,.04],[-.40,.05]],'#765934');vein.position.z=.012;leaf.add(vein);
  leaf.rotation.order='YXZ';leaf.rotation.x=-Math.PI/2;flock.add(leaf);return leaf;
 });
 return (time,visible)=>{
  flock.visible=visible;if(!visible)return;
  birds.forEach((bird,i)=>{
   const t=time*.085+.95-i*.38,z=451+2.6*Math.sin(t)+i*4.7;
   const x=river(454)+7*Math.cos(t)-i*2.9;
   bird.position.set(x,-2+.055*Math.sin(time*2+i),z);
   bird.rotation.y=Math.atan2(-2.6*Math.cos(t),-7*Math.sin(t));
   bird.rotation.z=.025*Math.sin(time*2.2+i);
   const wake=wakes[i];wake.position.set(x,-1.89,z);wake.rotation.y=bird.rotation.y;
   wake.scale.setScalar(bird.scale.x*(1+.07*Math.sin(time*2+i)));
  });
  leaves.forEach((leaf,i)=>{
   // Hide each loop's endpoints by shrinking the leaf into the distant ripples.
   const phase=(time*.55+i*8.91)%72,z=394+phase;
   leaf.position.set(river(z)-10+(i%4)*4+.6*Math.sin(time*.24+i),-1.87,z);
   leaf.rotation.y=i*2.4+time*(.13+i%3*.03);
   leaf.scale.setScalar((.78+.14*(i%3))*Math.min(1,phase/2,(72-phase)/2));
  });
 };
}
