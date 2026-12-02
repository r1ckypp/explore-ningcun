import * as T from '../../dist/three.module.js';

const ink='#443b32',skin='#d3a17a',frames=12,cellWidth=156,cellHeight=112,unitPerPixel=.083;
const teal='#547875',ochre='#ad7655',blue='#566a7e',plum='#876b77';
const pulse=t=>(1-Math.cos(2*Math.PI*t))*.5;
function path(g,d,color,edge=ink){
 const p=new Path2D(d);g.fillStyle=color;g.fill(p);
 if(edge){g.strokeStyle=edge;g.lineWidth=1.15;g.stroke(p)}
}
function stroke(g,points,color,width){
 g.beginPath();g.moveTo(...points[0]);for(const point of points.slice(1))g.lineTo(...point);
 g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function dot(g,x,y,rx,ry,color){
 g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fillStyle=color;g.fill();
}

// Arms and tools use the same hand positions on each painted cel.
function local(g,{x=0,face=1,coat=teal,lean=0,crouch=0,hat=false,bun=false,hands}){
 g.save();g.translate(x,0);g.scale(face,1);
 const hip=-30+crouch,shoulder=-57+crouch+Math.abs(lean)*.26;
 path(g,`M-10 ${hip-2} L1 ${hip} -3 -7 -8 -3 -13 -5Z`,'#485152');
 path(g,`M1 ${hip} L10 ${hip-2} 14 -8 11 -4 6 -5Z`,'#596063');
 path(g,'M-13 -6L-4 -6 -2 -3 -3 -1 -17 -1 -17 -3Z','#393c38');
 path(g,'M7 -7L13 -7 19 -3 18 -1 6 -1Z','#3e403c');
 path(g,`M${lean-7} ${shoulder} Q${lean} ${shoulder-4} ${lean+8} ${shoulder+1} L13 ${hip+3} Q0 ${hip+8} -13 ${hip+2}Z`,coat);
 stroke(g,[[lean-5,shoulder+1],[lean+2,shoulder+8],[1,hip+1]],'#e4ceaa',1.8);
 stroke(g,[[-9,hip-2],[-3,hip]],'#57463b',1.1);
 const hx=lean+2,hy=shoulder-11;
 g.save();g.translate(hx,hy);
 path(g,'M-7 -6Q-4 -13 4 -10L9 -5 8 -1 11 2 8 4 7 8 2 10 -4 7 -7 1Z',skin);
 path(g,'M-8 -2Q-12 -11 -3 -13Q4 -16 9 -8L6 -5 1 -7 -5 -3 -6 2Z',bun?'#747067':'#423f38');
 if(bun)dot(g,-9,-5,4.5,4.4,'#6f6a61');
 if(hat){path(g,'M-15 -7L-8 -10 -1 -18 3 -18 10 -11 17 -8Q4 -4 -15 -7Z','#c7a169');stroke(g,[[-9,-9],[2,-11],[10,-9]],'#97734d',1)}
 dot(g,5,-1,1,.9,ink);stroke(g,[[4,5],[7,5]],'#825c48',.9);g.restore();
 for(const [i,[wx,wy]] of hands.entries()){
  const sx=lean+(i?6:-7),sy=shoulder+4;
  const elbow=[sx+(wx-sx)*.35+(i?1:-4),(sy+wy)/2+4];
  const line=[[sx,sy],elbow,[wx,wy]];
  stroke(g,line,ink,7.4);stroke(g,line,coat,5.7);dot(g,wx,wy,3,2.7,skin);
 }
 g.restore();
}
function basket(g,x,y,w){
 g.save();g.translate(x,y);
 path(g,`M${-w} -1 Q0 3 ${w} -1 L${w*.7} 12 Q0 15 ${-w*.7} 12Z`,'#b68b51');
 for(let j=-2;j<=2;j++)stroke(g,[[j*w*.35,1],[j*w*.26,11]],'#785c39',.9);
 stroke(g,[[-w*.88,5],[0,8],[w*.88,5]],'#d8b479',1.3);
 dot(g,0,-1,w,2.7,'#d4ad6d');g.restore();
}
function sweep(g,t){
 const swing=pulse(t),x=-14,hand=8+13*swing,tip=12+31*swing;
 local(g,{x,lean:4+4*swing,coat:teal,bun:true,hands:[[hand,-39],[hand-4,-51]]});
 stroke(g,[[x+hand-6,-57],[x+tip,-10]],'#785c42',2.6);
 path(g,`M${x+tip-2} -14l4 -1 7 12 -13 2Z`,'#bb9958');
 for(let i=0;i<3;i++)stroke(g,[[x+tip,-11],[x+tip-3+i*4,-2]],'#806741',.85);
}
function grain(g,t){
 const lift=pulse(t),up=lift**3,y=-29-11*up;
 local(g,{x:-10,coat:ochre,hat:true,lean:3-4*up,hands:[[5,y+1],[23,y]]});
 basket(g,5,y,16);
 for(let i=0;i<10;i++)dot(g,-7+(i*7%26),y-2-up*(5+i%4*2),1.3,1,'#e8c36e');
}
function wash(g,t){
 const rub=pulse(t),y=-13-7*rub;
 local(g,{x:-9,coat:plum,bun:true,lean:11+5*rub,crouch:16,hands:[[13,y],[25,y+1]]});
 path(g,`M3 ${y} Q10 ${y-2} 18 ${y+1} L24 -3 12 -2 9 -6Z`,'#8ea9ae');
 stroke(g,[[8,y+2],[12,-6],[19,-5]],'#c6d4c9',1.6);
}
function fish(g,t){
 const lift=pulse(t)**5,tip=60-5*lift,top=-72-10*lift;
 local(g,{x:-21,coat:'#777d5c',hat:true,crouch:7,lean:2-3*lift,hands:[[8,-33],[20,-39-2*lift]]});
 stroke(g,[[-18,-30],[-1,-39-2*lift],[30,-60-6*lift],[tip,top]],'#755935',2);
 stroke(g,[[tip,top],[tip+2,top+15],[tip+4,-3]],'#bcb99a',.95);
 dot(g,tip+4,-3,1.7,2.5,'#bc6045');
}
function handover(g,t){
 // A full trip: pick up, pass at the centre, set down, then reach for the next load.
 const stops=[[0,-48,-13],[.2,-32,-35],[.42,0,-38],[.55,0,-38],[.78,35,-31],[.9,47,-13],[1,47,-13]];
 const k=stops.findIndex((s,i)=>i>0&&s[0]>=t),[a,b]=stops.slice(k-1,k+1);
 const u=T.MathUtils.smoothstep(t,a[0],b[0]),x=T.MathUtils.lerp(a[1],b[1],u),y=T.MathUtils.lerp(a[2],b[2],u);
 const left=T.MathUtils.clamp(x+23,-19,21),right=T.MathUtils.clamp(23-x,-20,21);
 const ly=t<.56?y:-26,ry=t>.35?y:-27;
 local(g,{x:-23,coat:teal,hat:true,lean:left*.38,crouch:Math.max(0,ly+30)*.5,hands:[[left-5,ly+2],[left+2,ly]]});
 local(g,{x:23,face:-1,coat:ochre,lean:right*.38,crouch:Math.max(0,ry+30)*.5,hands:[[right-5,ry+2],[right+2,ry]]});
 basket(g,x,y,10);
}
function mend(g,t){
 const pull=pulse(t),x=8+12*pull;
 local(g,{x:-8,coat:blue,bun:true,lean:7-4*pull,crouch:12,hands:[[8,-23],[x+5,-31-5*pull]]});
 for(let i=0;i<6;i++){
  stroke(g,[[i*3-1,-22-i*.3],[7+i*4,-3]],'#59766a',1.2);
  stroke(g,[[i*1.5,-21+i*3],[14+i*2,-23+i*4]],'#8f9c7c',1);
 }
 stroke(g,[[8,-23],[x,-29-5*pull]],'#cbbb8d',1.1);
 stroke(g,[[x-3,-28-5*pull],[x+5,-33-5*pull]],'#b78c59',2.2);
}
function lantern(g,t){
 const lift=pulse(t),x=13+3*lift,y=-39-8*lift;
 local(g,{x:-5,coat:'#626e74',lean:3*lift,hat:true,hands:[[-8,-30],[x+5,y]]});
 stroke(g,[[x-6,y+9],[x,y],[x+6,y+9]],'#775a38',1.6);
 path(g,`M${x-7} ${y+9}h14l2 12 -4 4h-10l-4 -4Z`,'#ffce74');
 stroke(g,[[x,y+11],[x,y+22]],'#fff0b2',3);
}
function paintedScene(name,draw,width,night){
 const canvas=document.createElement('canvas');canvas.width=cellWidth*4;canvas.height=cellHeight*3;
 const g=canvas.getContext('2d');g.lineJoin='round';g.lineCap='round';
 for(let i=0;i<frames;i++){
  g.save();g.translate((i%4+.5)*cellWidth,(Math.floor(i/4)+1)*cellHeight-4);draw(g,i/frames);g.restore();
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;map.repeat.set(.25,1/3);
 const stock={map,alphaTest:.35,side:T.DoubleSide};
 const mat=night?new T.MeshBasicMaterial(stock):new T.MeshLambertMaterial(stock);
 const geo=new T.PlaneGeometry(cellWidth*unitPerPixel*width,cellHeight*unitPerPixel,2,1);
 geo.translate(0,(cellHeight*.5-4)*unitPerPixel,0);
 const pos=geo.attributes.position;pos.setZ(1,.19);pos.setZ(4,.19);geo.computeVertexNormals();
 const figure=new T.Mesh(geo,mat);figure.name=name;figure.receiveShadow=!night;figure.visible=false;
 return figure;
}

export function workingNeighbours(parent,height,southRiver){
 const people=[];
 function place(name,draw,x,z,cycle,offset,{yaw=0,width=1,feet=[0],night=false}={}){
  const figure=paintedScene(name,draw,width,night);
  figure.position.set(x,height(x,z)+.06,z);figure.rotation.y=yaw;parent.add(figure);
  const spots=feet.map(dx=>[x+dx*Math.cos(yaw),z-dx*Math.sin(yaw)]);
  people.push({figure,cycle,offset,night,spots,cel:-1});
 }
 place('北巷扫地',sweep,271,310,3.6,.12,{feet:[-1.16]});
 place('北巷扬谷',grain,387,303,4.8,.42,{yaw:-.16,feet:[-.83]});
 const washX=362.6;
 place('南河搓衣',wash,washX,southRiver(washX)-5.8,3.4,.21,{feet:[-.75]});
 const fishX=509.5;
 place('南河垂钓',fish,fishX,southRiver(fishX)-5.9,8.5,.64,{yaw:-.46,feet:[-1.74]});
 place('码头递筐',handover,798,424,6.5,.08,{feet:[-1.9,1.9]});
 place('码头补网',mend,802.7,448.8,4.1,.38,{yaw:-.26,feet:[-.66]});
 place('码头照缆',lantern,807,439,7.5,.33,{night:true});
 let time=0;
 function update(dt,minutes,reduced,playerX,playerZ){
  if(!reduced)time+=dt;
  const day=minutes>=360&&minutes<1140;
  for(const p of people){
   if(day===p.night){p.figure.visible=false;continue}
   // Leave room for anyone standing here when the shift changes.
   if(!p.figure.visible)p.figure.visible=!p.spots.some(([cx,cz])=>Math.hypot(cx-playerX,cz-playerZ)<1.65);
   if(!p.figure.visible)continue;
   const frame=Math.floor((((reduced?0:time)/p.cycle+p.offset)%1)*frames);
   if(frame===p.cel)continue;
   p.cel=frame;p.figure.material.map.offset.set(frame%4/4,(2-Math.floor(frame/4))/3);
  }
 }
 function blocked(x,z){
  return people.some(p=>p.figure.visible&&p.spots.some(([cx,cz])=>(cx-x)**2+(cz-z)**2<.92**2));
 }
 return {update,blocked};
}
