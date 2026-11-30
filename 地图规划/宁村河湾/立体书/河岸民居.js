import * as T from '../../../dist/three.module.js';
const half=Math.PI/2;
const smooth=(p,a,b)=>T.MathUtils.smoothstep(p,a,b);
const pulse=(p,a,b,c)=>smooth(p,a,b)*(1-smooth(p,b,c));
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
function surface(color,properties={}){return new T.MeshLambertMaterial({color,...properties})}
function solid(parent,geometry,material,x,y,z){
 const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
}
function block(parent,x,y,z,w,h,d,material){
 return solid(parent,new T.BoxGeometry(w,h,d),material,x,y,z);
}
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function printed(w,h,painter){
 const c=document.createElement('canvas');c.width=w;c.height=h;painter(c.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
const stoneMap=printed(512,256,(p,w,h)=>{
 const rand=random(19);p.fillStyle='#746e61';p.fillRect(0,0,w,h);
 for(let row=0;row<5;row++){let x=row%2?-39:-9;while(x<w){
  const sw=59+rand()*78,top=row*52;
  p.fillStyle=['#a79e86','#b3a991','#9d9884','#aca38e','#b8ac94'][Math.floor(rand()*5)];
  p.beginPath();p.moveTo(x+2,top+5);p.lineTo(x+sw-7,top+2);p.lineTo(x+sw-2,top+8);p.lineTo(x+sw-4,top+47);
  p.lineTo(x+5,top+50);p.lineTo(x+1,top+42);p.fill();x+=sw;
 }}
 for(let i=0;i<4200;i++){p.fillStyle=i%2?'#453f3619':'#faf1d331';p.fillRect(rand()*w,rand()*h,rand()*5+1,2)}
});
function limewash(seed,tone){
 return printed(640,384,(p,w,h)=>{
  const rand=random(seed);p.fillStyle=tone;p.fillRect(0,0,w,h);
  for(let i=0;i<155;i++){
   const x=rand()*w,y=h*(1-rand()**2),r=8+rand()*65;
   const wash=p.createRadialGradient(x,y,1,x,y,r);wash.addColorStop(0,i%4?'#8682751b':'#555b5126');wash.addColorStop(1,'#797d7000');
   p.fillStyle=wash;p.fillRect(x-r,y-r,r*2,r*2);
  }
  for(let i=0;i<135;i++){const x=rand()*w,y=h-35-rand()*25; p.fillStyle='#78776b1c';p.fillRect(x,y-rand()**3*82,2+rand()*14,h-y+30)}
  for(let i=0;i<2400;i++){p.fillStyle=i%2?'#776f6120':'#fdf8eb75';p.fillRect(rand()*w,rand()*h,1+rand()*3,1)}
  p.drawImage(stoneMap.image,0,0,512,103,0,h-38,w,38);
 });
}
const timber=surface('#68503c'),deepWood=surface('#4d4438'),stone=surface('#b7ad98'),chalk=surface('#dbd4bf');
const tileBack=surface('#666961'),clay=surface('#8b918b',{side:T.DoubleSide});
const ink=surface('#3e423a'),woodLight=surface('#a28c68'),windowPaper=surface('#b9b69b',{side:T.DoubleSide});
const woodMap=printed(180,300,(p,w,h)=>{
 const rand=random(811);p.fillStyle='#796046';p.fillRect(0,0,w,h);
 for(let i=0;i<8;i++){
  p.fillStyle=i%3?'#80654b':'#70573f';p.fillRect(i*w/8,0,w/8-1,h);
 }
 for(let i=0;i<350;i++){p.fillStyle='#49392c35';p.fillRect(rand()*w,rand()*h,1,8+rand()*48)}
 p.fillStyle='#544738';p.fillRect(0,52,w,12);p.fillRect(0,232,w,11);
});
const planks=surface('#ffffff',{map:woodMap});
const guideMat=new T.LineDashedMaterial({color:'#b54228',depthTest:false,dashSize:.065,gapSize:.026});
function axis(model,parent,a,b){
 const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(...a),new T.Vector3(...b)]),guideMat);
 line.computeLineDistances();line.renderOrder=10;line.visible=false;model.guides.push(line);parent.add(line);
}
function hinge(model,parent,x,y,z,name){
 const g=group(parent,x,y,z);g.name=name;return g;
}
function roofTile(w,h){
 const pos=[],indices=[];
 for(const [u,z] of [[0,.003],[.34,0],[.63,.002],[.73,.013],[.85,.025],[.96,.015],[1,.004]]){
  const x=(u-.5)*(w-.001),lip=h+.015+.004*Math.sin(Math.PI*u);
  pos.push(x,0,z,x,-lip,z+.006,x,-lip,z-.002);
  const n=pos.length/3-3;
  if(n)indices.push(n-3,n-2,n,n,n-2,n+1,n-2,n-1,n+1,n+1,n-1,n+2);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
function layTiles(m,roof,width,length,seed){
 const rows=Math.max(1,Math.round(length/.225)),cols=Math.max(3,Math.round(width/.14));
 const pitch=length/rows,unit=width/cols,geo=roofTile(unit,pitch),rand=random(seed);
 block(roof,0,length/2,-.01,width,length,.018,tileBack);
 for(let r=0;r<rows;r++){
  const row=group(roof,0,(r+1)*pitch,r*.002);
  const tiles=new T.InstancedMesh(geo,clay,cols);
  for(let c=0;c<cols;c++){
   tiles.setMatrixAt(c,new T.Matrix4().makeTranslation((c+.5-cols/2)*unit,0,0));
   const grey=.49+rand()*.15;tiles.setColorAt(c,new T.Color().setRGB(grey*.97,grey,grey*.99,T.SRGBColorSpace));
  }
  tiles.castShadow=tiles.receiveShadow=true;row.add(tiles);tiles.computeBoundingBox();
  axis(m,row,[-width/2,0,0],[width/2,0,0]);
  const delay=.65+.16*r/rows;
  m.moves.push(p=>{row.rotation.x=-.47*pulse(p,delay,delay+.075,delay+.18)});
 }
}
function wallSheet(parent,outline,holes,material){
 const shape=new T.Shape();outline.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
 for(const {x,y,w,h} of holes){
  const a=x-w/2,b=x+w/2,path=new T.Path();path.moveTo(a,y);path.lineTo(a,y+h);path.lineTo(b,y+h);path.lineTo(b,y);path.closePath();shape.holes.push(path);
 }
 const geo=new T.ShapeGeometry(shape),pos=geo.attributes.position,uv=geo.attributes.uv;geo.computeBoundingBox();
 const {min,max}=geo.boundingBox;
 for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)-min.x)/(max.x-min.x),(pos.getY(i)-min.y)/(max.y-min.y));
 return solid(parent,geo,material,0,0,0);
}
// All pieces in a frame move on the same paper hinge and share a material.
const frameBox=new T.BoxGeometry(1,1,1);
function framePieces(parent,material,pieces){
 const mesh=new T.InstancedMesh(frameBox,material,pieces.length),matrix=new T.Matrix4();
 pieces.forEach(([x,y,z,w,h,d],i)=>mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z)));
 mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
}
function opening(m,wall,o){
 const {x,y,w,h,type}=o;const door=type==='door';
 const jamb=door?stone:deepWood,trim=door?.049:.026;
 framePieces(wall,jamb,[
  [x-(w+trim)/2,y+h/2,.009,trim,h+.025,.030],
  [x+(w+trim)/2,y+h/2,.009,trim,h+.025,.030],
  [x,y+h+.016,.010,w+trim*2,.038,.034]
 ]);
 block(wall,x,y-.012,.013,w+trim*2,.030,.041,stone);
 for(const s of [-1,1]){
  const leaf=hinge(m,wall,x+s*w/2,y,.012,door?'门扇':'窗扇');
  const mid=-s*w/4,bw=w/2-.005;
  block(leaf,mid,h/2,0,bw,h,.012,door?planks:(m.litPane??windowPaper));
  if(!door){
   framePieces(leaf,deepWood,[
    ...[-.42,0,.42].map(u=>[mid+bw*u,h/2,.008,.013,h,.010]),
    ...[.07,.32,.71,.94].map(v=>[mid,h*v,.009,bw,.015,.012])
   ]);
  }else block(leaf,mid-s*bw*.31,h*.48,.013,.021,.041,.016,woodLight);
  axis(m,leaf,[0,0,0],[0,h,0]);
  m.moves.push(p=>{leaf.rotation.y=s*(door?.52:1.44)*pulse(p,door?.57:.47,door?.76:.66,door?.97:.91)});
 }
}
function wallFace(m,parent,width,height,rise,holes,mat){
 const points=[[-width/2,0],[width/2,0],[width/2,height]];
 if(rise)points.push([0,height+rise]);
 points.push([-width/2,height]);wallSheet(parent,points,holes,mat);
 for(const hole of holes)opening(m,parent,hole);
 axis(m,parent,[-width/2,0,0],[width/2,0,0]);
}
function houseBody(m,parent,{w,d,h,r,mat,front=[],end=[],other=[],back=[],gableFront=false,foldCrown=false}){
 const body=group(parent);if(gableFront)body.rotation.y=-half;
 const faces=[];
 for(const [i,ang] of [0,Math.PI,half,-half].entries()){
  const gable=i>=2,span=gable?d:w,dist=(gable?w:d)/2;
  const base=group(body,Math.sin(ang)*dist,.067,Math.cos(ang)*dist);base.rotation.y=ang;
  const wall=hinge(m,base,0,0,0,'墙脚');faces.push(wall);
  wallFace(m,wall,span,h,gable&&!foldCrown?r:0,[front,back,end,other][i],mat);
  if(gable&&foldCrown){
   const crown=hinge(m,wall,0,h,0,'山尖折边');
   const panel=wallSheet(crown,[[-span/2,0],[span/2,0],[0,r]],[],mat);
   const uv=panel.geometry.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setY(j,.78+.22*uv.getY(j));
   axis(m,crown,[-span/2,0,0],[span/2,0,0]);
   m.moves.push(p=>{crown.rotation.x=-Math.PI*(1-smooth(p,.53,.83))});
  }
  const lateral=gableFront?!gable:gable;
  const upperLeaf=i%2===1;
  m.moves.push(p=>{
   if(lateral){
    const open=smooth(p,upperLeaf?.22:.40,upperLeaf?.64:.79);
    wall.rotation.x=-(1-open)*half;
    base.position.y=.067+(upperLeaf?.036:.004)*(1-open);
   }else{
    const open=smooth(p,0,.48);
    wall.rotation.x=(gableFront&&i===3?-1:1)*(1-open)*half;
    base.position.y=.067+(gableFront?.088:0)*(1-open);
   }
  });
  if(!gable){
   const carrier=gableFront?group(body):wall;
   if(gableFront)carrier.rotation.y=ang;
   const roof=hinge(m,carrier,0,h,0,'檐口'),length=Math.hypot(d/2,r);
   layTiles(m,roof,w+.13,length,i+span*100);
   axis(m,roof,[-w/2,0,0],[w/2,0,0]);
   if(gableFront){
    // Both river-facing gables carry the ridge towards the water as they lie down.
    m.moves.push(p=>{
     const open=smooth(p,0,.48),a=half*(1-open);
     const riseAngle=Math.asin(r*Math.cos(a)/length);
     carrier.position.x=(h+r)*Math.sin(a);
     roof.position.set(0,.067+.088*(1-open)+h*Math.cos(a),length*Math.cos(riseAngle));
     roof.rotation.x=riseAngle-half;
    });
   }else m.moves.push(p=>{roof.rotation.x=-Math.atan2(d/2,r)*smooth(p,.42,.77)});
   if(i===0){
    const points=[];
    for(let k=0;k<=16;k++){
     const t=k/8-1;points.push(new T.Vector3(t*(w+.17)/2,length+.060*Math.abs(t)**8,.012+.026*Math.abs(t)**8));
    }
    solid(roof,new T.TubeGeometry(new T.CatmullRomCurve3(points),24,.032,7,false),tileBack,0,0,0);
   }
  }
 }
 block(body,0,.035,0,w,.060,d,stone);
 return faces;
}
const door=(x,w=.55,h=.91)=>({x,y:.035,w,h,type:'door'});
const win=(x,y=.46,w=.46,h=.48)=>({x,y,w,h,type:'window'});
export function buildHome(index){
 const m={root:new T.Group(),moves:[],guides:[]};
 const mat=surface('#ffffff',{map:limewash(473+index*379,['#e1ded3','#d9d6cb','#e5e2d7'][index]),side:T.DoubleSide});
 if(index===0){
  const faces=houseBody(m,m.root,{w:2.16,d:1.64,h:1.27,r:.56,mat,gableFront:true,
   end:[door(-.31,.51),win(.43,.50,.41,.41),win(0,1.34,.18,.19)],front:[win(-.48),win(.48)]});
  // Narrow limewashed parapet with a dark cap stands just proud of the street gable.
  const g=faces[2],slope=Math.atan2(.56,.82);
  for(const s of [-1,1]){
   const cap=block(g,s*.416,1.27+.28+.035,.014,1.037,.050,.065,tileBack);cap.rotation.z=-s*slope;
  }
 }else if(index===1){
  const [facade]=houseBody(m,m.root,{w:3.35,d:1.34,h:1.17,r:.37,mat,
   front:[win(-1.08,.43,.62,.46),door(0,.62,.92),win(1.08,.43,.62,.46)],end:[win(0,.48,.40,.39)]});
  const projection=.51,deck=hinge(m,facade,0,.024,.042,'廊台'),cover=hinge(m,facade,0,1.03,.042,'廊檐');
  block(deck,0,projection/2,0,3.45,projection,.025,stone);
  const canopy=group(cover,0,projection,0);canopy.rotation.x=Math.PI;
  layTiles(m,canopy,3.49,projection,53);
  const frame=group(deck,0,projection,0);
  for(const x of [-1.58,-.54,.54,1.58]){
   block(frame,x,.50,0,.047,1,.047,timber);
   block(frame,x,.049,0,.083,.097,.077,stone);
  }
  for(const s of [-1,1]){
   block(frame,s*1.06,.25,0,1.02,.047,.051,timber);
   block(frame,s*1.06,.11,0,1.02,.035,.034,timber);
  }
  block(frame,0,.985,0,3.43,.075,.056,deepWood);
  axis(m,deck,[-1.68,0,0],[1.68,0,0]);axis(m,cover,[-1.68,0,0],[1.68,0,0]);
  m.moves.push(p=>{const a=half*smooth(p,.51,.85);deck.rotation.x=cover.rotation.x=a;frame.rotation.x=-a;canopy.rotation.x=Math.PI+.12*a/half});
 }else{
  const house=group(m.root,0,0,-.75);
  houseBody(m,house,{w:2.42,d:1.06,h:1.01,r:.41,mat,front:[door(0),win(-.76,.43,.39,.37),win(.76,.43,.39,.37)]});
  const frontZ=1.46,backZ=-.22,depth=frontZ-backZ,w=2.42,gateX=-.33;
  block(m.root,0,.030,(frontZ+backZ)/2,w,.050,depth,stone);
  for(const s of [-1,1]){
   const base=group(m.root,s*w/2,.064,(frontZ+backZ)/2);base.rotation.y=s*half;
   const flank=hinge(m,base,0,0,0,'院墙');wallFace(m,flank,depth,.55,0,[],mat);
   block(flank,0,.555,0,depth+.016,.048,.072,tileBack);
   m.moves.push(p=>{flank.rotation.x=-half*(1-smooth(p,.42,.78))});
  }
  const gate=hinge(m,m.root,0,.064,frontZ,'台门');
  wallSheet(gate,[[-w/2,0],[w/2,0],[w/2,.59],[.20,.59],[.20,1.03],[-.86,1.03],[-.86,.59],[-w/2,.59]],[door(gateX,.63,.85)],mat);
  opening(m,gate,door(gateX,.63,.85));
  axis(m,gate,[-w/2,0,0],[w/2,0,0]);
  for(const [x,len] of [[-1.03,.35],[.70,1.01]])block(gate,x,.60,0,len,.040,.069,tileBack);
  const brow=hinge(m,gate,gateX,1.045,0,'门罩');const hood=group(brow,0,.23,0);hood.rotation.x=Math.PI;layTiles(m,hood,1.21,.23,381);
  block(gate,gateX,.959,.010,.30,.084,.017,deepWood);
  m.moves.push(p=>{gate.rotation.x=half*(1-smooth(p,.25,.68));brow.rotation.x=1.92*smooth(p,.58,.86)});
 }
 m.pose=p=>{for(const move of m.moves)move(p)};m.pose(1);return m;
}

// Street interiors use the same working hinges, with shallower bodies for the back lanes.
export function buildStreetHome(kind,map,lit=false){
 const m={root:new T.Group(),moves:[],guides:[]};
 if(lit){
  m.litPane=windowPaper.clone();
  Object.assign(m.litPane.userData,{lampColor:kind===1?0xffbe7a:0xffd396,lampPower:kind===1?1.45:1.1,closingHour:22.5+kind*.5});
 }
 const mat=surface(['#fffdf4','#e9e1d4','#f4eee0'][kind],{map,side:T.DoubleSide});
 if(kind===0){
  houseBody(m,m.root,{foldCrown:true,w:1.48,d:1.29,h:1.20,r:.49,mat,
   front:[door(-.32,.47,.90),win(.35,.48,.43,.42)],end:[win(0,.66,.28,.36)]});
 }else if(kind===1){
  const [wall]=houseBody(m,m.root,{foldCrown:true,w:1.84,d:1.21,h:1.84,r:.42,mat,
   front:[door(.40,.50,.91),win(-.41,.45,.50,.42),win(-.41,1.20,.60,.44),win(.41,1.20,.60,.44)],
   end:[win(0,1.21,.33,.40)]});
  block(wall,0,1.08,.023,1.85,.072,.047,timber);
  for(const x of [-.85,0,.85])block(wall,x,1.46,.017,.04,.71,.032,timber);
 }else{
  const [wall]=houseBody(m,m.root,{foldCrown:true,w:2.28,d:1.34,h:1.24,r:.38,mat,
   front:[win(-.77,.45,.50,.44),door(0,.58,.92),win(.77,.45,.50,.44)]});
  const hood=hinge(m,wall,0,1.08,.032,'门罩折边');
  const lid=group(hood,0,.31,0);lid.rotation.x=Math.PI;
  layTiles(m,lid,.93,.31,26);axis(m,hood,[-.46,0,0],[.46,0,0]);
  m.moves.push(p=>{hood.rotation.x=1.89*smooth(p,.55,.83)});
 }
 m.pose=p=>{for(const move of m.moves)move(p)};m.pose(1);return m;
}
