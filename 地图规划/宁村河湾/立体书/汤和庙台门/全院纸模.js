import * as T from '../../../../dist/three.module.js';

import {addPaperCrown} from '../../分层纸冠.js';
import {treeBed,rootFootprint} from '../../石围树池.js';
import osmanthus from './后园树木/桂花.webp';
import loquat from './后园树木/枇杷.webp';
import camphor from './后园树木/小樟.webp';

export function buildTemple(installed=false,inspectGeometry){
const scene=new T.Group();
const roofs=[],materials=new Map(),cube=new T.BoxGeometry(),facet=new T.IcosahedronGeometry(1,0);
const timber='#52372c',ebony='#3d322b',clay='#9f4132',gold='#c79d5d',slate='#566166',stone='#9c9c90',ivory='#d5cbbb';
function stock(tone){if(!materials.has(tone))materials.set(tone,new T.MeshStandardMaterial({color:tone,roughness:.98,flatShading:true,side:T.DoubleSide}));return materials.get(tone)}
function group(parent,x,y,z){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function pillarGroup(parent){
 const post=group(parent,0,0,0);post.userData.templePillar=true;return post;
}
function roofFrame(ridge){
 return group(ridge,0,-ridge.position.y,-ridge.position.z);
}
function part(g,geo,color,x,y,z,w,h,d){
 const m=new T.Mesh(geo,stock(color));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;g.add(m);return m;
}
function box(g,c,x,y,z,w,h,d){return part(g,cube,c,x,y,z,w,h,d)}
function gem(g,c,x,y,z,w,h,d){return part(g,facet,c,x,y,z,w,h,d)}
function sheet(g,coords,c){
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords.flat(),3));geo.computeVertexNormals();return part(g,geo,c,0,0,0,1,1,1);
}
const joints=[
 {z:465,title:'街前照壁'}, {z:80,title:'台门双狮'}, {z:-390,title:'前院碑廊'},
 {z:-765,title:'前厅二门'}, {z:-1085,title:'戏台'}, {z:-1410,title:'厢廊'},
 {z:-1960,title:'拜亭月台'}, {z:-2550,title:'正殿'}, {z:-3110,title:'井院'},
 {z:-3670,title:'后殿'}, {z:-4320,title:'后花园'}
].map(s=>({...s,moves:[],shown:-1,open:0}));
function registerFold(node,apply,tile=false){
 let root=node;while(root.parent&&root.parent!==scene)root=root.parent;
 const joint=joints.reduce((a,b)=>Math.abs(b.z-root.position.z)<Math.abs(a.z-root.position.z)?b:a);
 joint.moves.push({apply,tile});
}
function crease(g,axis,closed,from,to){
 const rest=g.rotation[axis],depth=g.scale.z;
 registerFold(g,p=>{
  const t=T.MathUtils.smoothstep(p,from,to);
  g.rotation[axis]=rest+closed*(1-t);
  if(axis==='x')g.scale.z=depth*(.015+.985*t);
 });
}
function rod(g,c,a,b,r){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),m=part(g,new T.CylinderGeometry(r,r,u.distanceTo(v),6),c,0,0,0,1,1,1);
 m.position.copy(u).lerp(v,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());return m;
}
function label(g,title,x,y,z,w,h,vertical){
 const c=document.createElement('canvas');c.width=vertical?160:600;c.height=vertical?420:160;
 const ink=c.getContext('2d');ink.fillStyle='#302c27';ink.fillRect(0,0,c.width,c.height);
 ink.strokeStyle=gold;ink.lineWidth=6;ink.strokeRect(8,8,c.width-16,c.height-16);
 ink.font='bold 103px "Kaiti SC","Songti SC",serif';ink.fillStyle='#e1bb78';ink.textAlign='center';ink.textBaseline='middle';
 if(vertical)[...title].forEach((v,i)=>ink.fillText(v,80,84+123*i));else ink.fillText(title,300,86,550);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));m.position.set(x,y,z);g.add(m);
}
function lantern(g,x,y,z,r){
 const hang=group(g,x,y,z);crease(hang,'x',1.45,.64,.96);
 rod(hang,timber,[0,0,0],[0,-8,0],1);const drum=new T.SphereGeometry(1,10,5);
 part(hang,drum,'#b24732',0,-8-r,0,r,1.02*r,r);
 for(const off of [-.14,-1.85])box(hang,gold,0,-8+r*off,0,r*.91,2.7,r*.9);
 for(let i=-1;i<=1;i++)box(hang,'#b48540',i*1.8,-12-2.1*r,0,1.4,8,1.7);
}
// The wooden roof lining stays visible between the loose tile leaves.
const tileProfile=[[.015,0],[.22,-.25],[.55,.05],[.69,1.25],[.82,2.35],[.93,1.45],[.985,.25]];
const tileSurface=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,side:T.DoubleSide});
function tilePaper(parent,width,run,rise,sign){
 const cols=Math.ceil(width/11),rows=Math.max(2,Math.ceil(run/19)),stride=width/cols;
 const pos=[],rgb=[],indices=[],tiles=[];
 const surface=(x,v)=>-rise*v+10*(2*x/width)**6*(.5+.5*v)-8*v*(1-v);
 for(let row=0;row<rows;row++){
  const v=row/rows,end=Math.min(1,(row+1.18)/rows);
  for(let col=0;col<cols;col++){
   const first=pos.length/3,left=col*stride-width/2,x=left+stride*.5;
   const tile={first,x,y:surface(x,v),z:sign*run*v,row,col};
   tiles.push(tile);
   const tone=new T.Color(['#515d60','#657074','#5c686b','#727975','#606966'][(row*7+col*3)%5]);
   for(const [t,lip] of [[v,0],[end,0],[end,-1.6]]){
    for(const [u,crown] of tileProfile){
     const xx=left+stride*u;
     pos.push(xx,surface(xx,t)+crown+lip+1.6*(1-v),sign*run*t);
     const k=lip?.53:.92+.07*crown;rgb.push(tone.r*k,tone.g*k,tone.b*k);
    }
   }
   const n=tileProfile.length;
   for(let j=0;j<2;j++)for(let i=0;i<n-1;i++){
    const a=first+j*n+i;indices.push(a,a+1,a+n,a+1,a+n+1,a+n);
   }
  }
 }
 const geo=new T.BufferGeometry(),attr=new T.Float32BufferAttribute(pos,3);
 attr.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',attr);
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(indices);geo.computeVertexNormals();
 geo.computeBoundingSphere();geo.boundingSphere.radius+=width*.25+run;
 const m=new T.Mesh(geo,tileSurface);m.castShadow=m.receiveShadow=true;parent.add(m);
 const backing=[],segments=16;
 for(let i=0;i<segments;i++){
  const a=width*(i/segments-.5),b=a+width/segments;
  const corners=[[a,0],[b,0],[b,1],[a,1]].map(([x,v])=>[x,surface(x,v)-2.8,sign*run*v]);
  for(const j of [0,1,3,1,2,3])backing.push(corners[j]);
 }
 sheet(parent,backing,'#786653');
 registerFold(parent,p=>{
  let changed=false;
  for(const tile of tiles){
   const {first,x,y,z,row,col}=tile;
   // First open the whole array into an exploded view. Then lay courses from
   // eave to ridge, letting the placement wave run across each individual tile.
   const at=.57+.21*(1-(row+.5)/rows)+.085*col/Math.max(1,cols-1);
   const spread=T.MathUtils.smoothstep(p,.32,.54)*(1-T.MathUtils.smoothstep(p,at,at+.13));
   if(tile.last===spread)continue;tile.last=spread;changed=true;
   const tilt=-sign*spread*(.53+.18*Math.sin(col*.75)),c=Math.cos(tilt),s=Math.sin(tilt);
   const lift=spread*(22+4*(rows-1-row)),outward=sign*spread*(9+row*10);
   const sideways=x*.24*spread;
   for(let k=first;k<first+tileProfile.length*3;k++){
    const dy=pos[k*3+1]-y,dz=pos[k*3+2]-z;
    attr.setXYZ(k,pos[k*3]+sideways,y+lift+dy*c-dz*s,z+outward+dy*s+dz*c);
   }
  }
  if(changed){attr.needsUpdate=true;geo.computeVertexNormals()}
 },true);
}
function crest(g,x,dir,dragon){
 const body=group(g,x,0,0);body.scale.x=dir;
 const spine=dragon?[[0,8],[15,16],[30,12],[45,19],[50,32],[43,45],[50,53]]:[[0,4],[13,6],[23,15],[27,26],[23,37],[28,45]];
 for(let i=1;i<spine.length;i++){const [a,b]=spine[i-1],[c,d]=spine[i];
 rod(body,'#858982',[a,b,0],[c,d,0],Math.max(2,7-i*.66));
 sheet(body,[[a,b+2,0],[a-3,b+12,1],[c,d+2,0]],'#9d9f94');}
 if(dragon){gem(body,'#93978c',0,9,0,12,8,7);for(const s of [-1,1])rod(body,slate,[1,13,s*3],[9,24,s*6],1.6)}
 crease(body,'z',-.85,.64,.98);
}
function gate(z,w,h,run,outer,back=false){
 const start=outer?.16:0,frame=group(scene,0,1,z);crease(frame,'x',-1.55,start,start+.43);
 const posts=outer?[-.41,-.19,.19,.41]:[-.47,-.19,.19,.47];
 for(const u of posts){
  const x=w*u;
  for(const side of [0,-run*1.3]){
   const post=pillarGroup(frame);
   box(post,stone,x,9,side,22,18,20);
   part(post,new T.CylinderGeometry(8,9,1,8),timber,x,(h+15)/2,side,1,h-15,1);
   box(post,ebony,x,h-12,side,33,10,22);
   for(const s of [-1,1])rod(post,timber,[x,h-29,side],[x+s*22,h-7,side],3.7);
   if(side===0&&outer&&Math.abs(u)<.2)box(post,'#a84232',x,h*.48,8,10,h*.52,1);
  }
 }
 if(back){
  box(frame,ebony,0,h*.43,-run*1.4,w*.46,h*.86,9);
  for(let i=-5;i<=5;i++)box(frame,timber,i*18,h*.42,-run*1.4+6,15,h*.78,4);
 }
 for(const s of [-1,1]){
  const wall=group(frame,s*w*.46,0,-run*.55);
  box(wall,outer?ivory:'#755141',0,h*.47,0,w*.075,h*.94,run*1.55);
  box(wall,stone,0,13,0,w*.079,26,run*1.56);
  box(frame,'#ada497',s*w*.316,13,-run*.6,w*.24,26,run*1.6);
  if(outer||(!installed&&s>0))box(frame,timber,s*w*.315,h*.40,-run*1.42,w*.25,h*.78,7);
  if(outer||(!installed&&s>0))for(let i=0;i<5;i++)box(frame,ebony,s*w*.315+(i-2)*w*.045,h*.40,-run*1.42+4,1.4,h*.78,1.7);
 }
 const sign=group(frame,0,h-(outer?23:4),13);crease(sign,'x',-1.45,.48,.83);
 const sw=outer?39:118,sh=outer?72:25;
 box(sign,'#9a784b',0,-sh/2,0,sw+8,sh+8,4);
 label(sign,outer?'湯和廟':back?'英烈千秋':'永康兆民',0,-sh/2,2.5,sw,sh,outer);
 for(const u of outer?[-.35,-.175,0,.175,.35]:[-.30,.30])lantern(frame,w*u,h+4,outer?33:17,outer?8:13);
 if(outer)for(const s of [-1,1])lantern(frame,s*65,h-43,-run,14);
 const ridge=group(frame,0,h+48,-run*.58);roofs.push(ridge);
 const rafters=roofFrame(ridge);
 box(rafters,timber,0,h-5,0,w,16,18);
 box(rafters,ebony,0,h,-run*1.3,w,14,14);

 for(const s of [-1,1]){const pitch=group(ridge,0,0,0);tilePaper(pitch,w+38,run,47,s);
 crease(pitch,'x',s*.97,.38,.83);}
 box(ridge,'#8c8d80',0,5,0,w*.90,12,9);
 for(const side of [-1,1])crest(ridge,side*w*.34,side,!outer);
 box(ridge,'#a6a292',0,10,0,18,21,10);
}
const first=installed?-4838:-4980,last=installed?545:740;
box(scene,'#ada18c',0,-6,(first+last)/2,installed?854:940,12,last-first);
for(let row=installed?3:0;row<(installed?83:86);row++)for(let i=0;i<9;i++)
 box(scene,['#c8beab','#c1b7a5','#cfc5b1'][(i+row*2)%3],(i-4)*(installed?93:100)+(installed?0:(row%2)*16),.25,(row-75)*66,installed?92:99,.7,65);
gate(-765,780,232,130,false);gate(0,434,243,83,true);
for(const side of [-1,1]){
 const wall=group(scene,side*323,1,-13);crease(wall,'x',-1.53,.1,.53);
 // Pierced window with open cells.
 for(let row=0;row<14;row++)for(let i=0;i<8;i++){
  const x=(i-3.5)*26+(row%2?2:0);
  if(row>=7&&row<=10&&Math.abs(x)<49)continue;
  box(wall,['#9a9d95','#a4a59c','#9fa298'][(row+i)%3],x,6+row*12,0,25.6,11.6,10);
 }
 for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){const ring=new T.TorusGeometry(6.7,1.2,4,8);part(wall,ring,slate,i*13.4,91+j*13,0,1,1,1)}
 const cap=group(wall,0,177,0);for(const s of [-1,1])tilePaper(cap,218,17,10,s);
}
function guardian(side){
 const stand=group(scene,side*269,0,80);
 const base=group(stand,0,0,0);crease(base,'x',-1.52,.22,.62);
 for(const [y,w,h] of [[4,85,8],[11,77,7],[28,65,28],[47,80,9],[55,74,7]])box(base,stone,0,y,0,w,h,w*.81);
 for(const x of [-17,0,17])gem(base,'#b3b0a0',x,29,27,8,9,2.5);
 const cat=group(base,0,58,0);cat.rotation.y=-side*.23;
 const belly=group(cat,0,0,-10);crease(belly,'x',-1.18,.43,.77);
 gem(belly,'#888e85',0,32,0,32,39,24);
 for(const s of [-1,1]){
  gem(cat,'#969c92',s*19,15,-5,18,18,19);
  gem(cat,'#9b9f94',s*15,19,14,9,22,11);gem(cat,'#a5a89b',s*16,7,22,13,7,13);
 }
 const head=group(belly,0,61,6);crease(head,'x',.82,.55,.87);
 gem(head,'#989e92',0,7,0,33,28,26);
 for(let i=0;i<11;i++){const a=i*Math.PI*2/11;gem(head,i%2?'#858e82':'#9ba194',28*Math.cos(a),8+23*Math.sin(a),-2,10,10,11)}
 for(const s of [-1,1]){
  gem(head,'#889184',s*24,26,-3,10,13,8);
  gem(head,'#676f66',s*11,10,20,7,5,4);gem(head,'#a6ab9d',s*12,15,20,11,5,6);
  gem(head,'#aeb2a4',s*9,0,24,13,9,11);
 }
 gem(head,'#636c65',0,6,32,9,5,5);gem(head,'#666e66',0,-8,21,14,5,9);gem(head,'#acafa2',0,-12,22,15,5,8);
 const sash=part(belly,new T.CylinderGeometry(24,24,9,9),clay,0,46,3,1,1,.9);sash.rotation.z=.12*side;
 for(let i=0;i<6;i++){const a=i*Math.PI/3;gem(belly,i%2?'#ab493b':'#c75c48',8*Math.cos(a),44+8*Math.sin(a),25,9,8,5)}
 sheet(belly,[[-3,44,24],[-14,18,27],[-4,22,28]],clay);
}
guardian(-1);guardian(1);

// Coordinates follow the entrance convention: north runs towards decreasing z.

function roofOf(parent,width,run,eave,peak){
 const ridge=group(parent,0,eave+peak,0);roofs.push(ridge);
 for(const side of [-1,1]){
  const leaf=group(ridge,0,0,0);tilePaper(leaf,width,run,peak,side);
  crease(leaf,'x',side*.95,.45,.88);
 }
 box(ridge,'#888c82',0,5,0,width*.92,11,11);
 for(const s of [-1,1])crest(ridge,s*width*.405,s,true);
 return ridge;
}
function platform(g,w,d,h){
 box(g,'#8a887d',0,h/2,0,w,h,d);box(g,'#beb4a2',0,h-2,0,w+5,5,d+5);
 const steps=4;
 for(let j=0;j<steps;j++)box(g,'#aaa393',0,h*(steps-j)/steps/2,d/2+9+j*16,w*.35,h*(steps-j)/steps,17);
}
function column(parent,x,z,h,level=0){
 const g=pillarGroup(parent);
 part(g,new T.CylinderGeometry(12,15,13,8),stone,x,level+6.5,z,1,1,1);
 rod(g,timber,[x,level+12,z],[x,h,z],9);
 for(let j=0;j<3;j++)box(g,j===1?lacquerTone:gold,x,h-22+j*7,z,22+j*12,7,22+j*6);
}
const lacquerTone='#874438';
function building(z,h,width,depth,stage=false){
 const shell=group(scene,0,2,z);crease(shell,'x',-1.54,.09,.54);
 const rise=stage?52:28;
 if(stage&&installed){
  for(const side of [-1,1]){
   const wing=group(shell,side*151,0,0);platform(wing,143,depth,rise);
  }
 }else platform(shell,width,depth,rise);
 for(const s of [-1,1])box(shell,ivory,s*width*.49,(h+rise)/2,0,12,h-rise,depth);
 if(stage&&installed){
  for(const side of [-1,1])box(shell,backWallTone,side*151,h/2,-depth*.49,143,h,10);
 }else if(stage)box(shell,backWallTone,0,h/2,-depth*.49,width,h,10);
 else{
  // A side passage continues from the shrine to the next court.
  const door=175,half=28,z=-depth*.49;
  for(const [l,r] of [[-width/2,door-half],[door+half,width/2]])box(shell,backWallTone,(l+r)/2,h/2,z,r-l,h,10);
  box(shell,timber,door,(h+160)/2,z,half*2,h-160,12);
 }
 const bays=stage?[-.45,-.19,.19,.45]:[-.47,-.30,-.115,.115,.30,.47];
 for(const u of bays)for(const v of [-.40,.40])column(shell,u*width,v*depth,h,rise);
 const rafters=roofFrame(roofOf(shell,width+35,depth*.55,h+14,stage?65:91));
 for(const v of [-.40,.40]){
  box(rafters,timber,0,h,v*depth,width,16,21);
  box(rafters,'#996b48',0,h-14,v*depth,width,5,22);
 }
 for(const u of bays)box(rafters,timber,u*width,h+7,0,11,14,depth);
 return shell;
}
const backWallTone='#695447';
function table(g,x,y,z,w,d,h){
 box(g,timber,x,y+h,z,w,6,d);
 for(const s of [-1,1])for(const t of [-1,1])box(g,lacquerTone,x+s*(w/2-5),y+h/2,z+t*(d/2-4),5,h,5);
}
function effigy(g,x,z,companion=false){
 const seal=group(g,x,52,z),robe=companion?'#9b503d':'#943730';
 box(seal,timber,0,14,-2,57,27,40);box(seal,gold,0,48,-20,60,74,6);
 part(seal,new T.CylinderGeometry(18,32,55,7),robe,0,51,0,1,1,.8);
 gem(seal,gold,0,63,13,13,20,4);
 for(const s of [-1,1]){gem(seal,robe,s*21,52,6,12,21,14);gem(seal,'#b79166',s*15,49,16,7,6,8)}
 gem(seal,'#ba9169',0,93,2,18,22,16);
 for(const sign of [-1,1]){
  gem(seal,'#4d382c',sign*6,95,15,3,1.8,1.4);
  rod(seal,ebony,[sign*3,100,15],[sign*10,101,12],1.15);
  gem(seal,gold,sign*16,88,4,2,4,2);
 }
 gem(seal,'#ba8962',0,91,17,3,4,3);
 box(seal,gold,0,47,18,34,3,3);
 for(let j=-2;j<=2;j++)rod(seal,gold,[j*4,43,17],[j*5,27,22],.8);
 if(!companion)gem(seal,ebony,0,80,12,13,18,6);
 box(seal,'#463533',0,111,0,34,10,28);box(seal,gold,0,119,0,41,4,32);
 for(let j=-2;j<=2;j++)rod(seal,gold,[j*7,119,15],[j*7,111,16],1);
}
function shrine(g,pair){
 const z=-75;
 box(g,'#68392e',0,44,z,247,31,93);
 for(const s of [-1,1]){
  box(g,lacquerTone,s*119,122,z-6,13,146,90);
  box(g,gold,s*106,123,z+39,4,142,5);
 }
 box(g,'#4b382f',0,121,z-50,231,141,7);
 box(g,lacquerTone,0,201,z,267,18,115);box(g,gold,0,192,z+59,252,5,5);
 if(pair){effigy(g,-48,z,true);effigy(g,48,z)}else effigy(g,0,z);
 table(g,0,28,64,174,40,42);
 for(const s of [-1,1]){part(g,new T.CylinderGeometry(5,8,12,8),gold,s*53,79,65,1,1,1);box(g,clay,s*53,94,65,5,19,5)}
 gem(g,'#766a4f',0,80,68,19,10,13);
 label(g,pair?'湯公祠':'英烈千秋',0,218,z+63,125,29,false);
}
const screenWall=group(scene,0,1,465);crease(screenWall,'x',1.53,.08,.47);
box(screenWall,stone,0,13,0,375,26,35);box(screenWall,ivory,0,100,0,352,152,20);
const inward=group(screenWall,0,0,-12);inward.rotation.y=Math.PI;label(inward,'福',0,98,1,80,84,false);
for(const s of [-1,1])tilePaper(group(screenWall,0,191,0),386,27,16,s);
for(const side of [-1,1]){
 for(let i=0;i<10;i++){
  const d=482,z=-10-(i+.5)*d;
  const fence=group(scene,side*416,0,z);crease(fence,'z',side*1.54,.08,.55);
  box(fence,ivory,0,55,0,11,110,d);box(fence,slate,0,112,0,18,5,d);
 }
}
for(let i=0;i<3;i++){
 const st=group(scene,384,1,-302-i*75);crease(st,'z',1.53,.30,.68);
 box(st,stone,0,7,0,31,14,55);box(st,'#737970',0,46,0,9,75,43);
}
// The stage shares its back with the second entrance and faces north towards the sanctuary.
const stage=building(-1085,221,445,301,true);stage.rotation.y=Math.PI;
for(let i=0;i<5;i++){
 const size=175-27*i,rim=new T.Mesh(new T.TorusGeometry(size*.52,4,4,8),stock(i%2?gold:clay));
 rim.position.set(0,218+i*6,0);rim.rotation.x=Math.PI/2;stage.add(rim);
}
for(const s of [-1,1]){box(stage,lacquerTone,s*179,116,24,12,134,8);lantern(stage,s*149,207,95,13)}
const boards=[],player=group(stage,0,57,18);
const stageDeck=(progress,bow=0)=>{
 for(const [i,hinge] of boards.entries()){
  const t=T.MathUtils.smoothstep(progress,i*.22,i*.22+.56);
  hinge.rotation.z=(1-t)*Math.PI*.5;
 }
 player.visible=progress>=1;player.rotation.x=bow*.38;
};
if(installed){
 for(let i=0;i<3;i++){
  const hinge=group(stage,-80,55,(i-1)*95);boards.push(hinge);
  for(let j=-1;j<=1;j++)box(hinge,'#b68a5d',80,0,j*31,160,5,30);
 }
 part(player,new T.ConeGeometry(15,47,8),lacquerTone,0,24,0,1,1,.65);
 for(const side of [-1,1])rod(player,lacquerTone,[side*8,38,0],[side*3,28,12],4);
 gem(player,'#d6b18d',0,56,0,16,19,14);box(player,ebony,0,67,0,24,6,15);
 stageDeck(0);
}else player.visible=false;
if(!installed)for(let j=0;j<10;j++)box(stage,'#ac8461',0,55,(j-4.5)*25,424,4,24);
function gallery(side,start,end){
 const length=start-end,root=group(scene,side*344,2,(start+end)/2);
 root.rotation.y=-side*Math.PI/2;const g=group(root,0,0,0);crease(g,'x',-1.48,.19,.67);
 platform(g,length,126,14);box(g,ivory,0,85,-59,length,145,9);
 const count=Math.ceil(length/148);
 for(let i=0;i<=count;i++){const x=(i/count-.5)*length;column(g,x,49,160,14);box(g,timber,x,84,-51,7,140,8)}
 for(let i=0;i<count;i++){
  const x=((i+.5)/count-.5)*length;
  box(g,'#ac9c82',x,88,-52,length/count*.74,81,4);
  for(let j=-2;j<=2;j++)box(g,timber,x+j*14,89,-48,2,74,3);
 }
 box(roofFrame(roofOf(g,length+12,82,163,31)),timber,0,156,49,length,13,13);
}
for(const s of [-1,1]){gallery(s,-1150,-1670);gallery(s,-1690,-2250);gallery(s,-2360,-2780)}
const pavilion=group(scene,0,2,-2040);crease(pavilion,'x',-1.52,.14,.6);
platform(pavilion,312,291,24);
for(const x of [-125,125])for(const z of [-117,117])column(pavilion,x,z,195,24);
const pavilionFrame=roofFrame(roofOf(pavilion,346,167,201,62));
for(const z of [-117,117])box(pavilionFrame,timber,0,193,z,286,16,15);
const hall=building(-2550,278,754,481);shrine(hall,false);
for(const s of [-1,1]){
 const rack=group(hall,s*237,28,176);
 for(const x of [-50,50])box(rack,lacquerTone,x,18,0,8,36,14);
 box(rack,lacquerTone,0,27,0,113,10,10);
 for(let j=-3;j<=3;j++){rod(rack,timber,[j*14,0,0],[j*14,75,0],1.5);gem(rack,gold,j*14,81,0,4+j%2,9,3)}
}
const well=group(scene,72,1,-3110);crease(well,'x',-1.48,.22,.67);
box(well,'#474d49',0,1,0,54,2,54);
for(const s of [-1,1]){box(well,stone,s*31,15,0,9,30,69);box(well,stone,0,15,s*31,54,30,9)}
const rear=building(-3670,242,762,495);shrine(rear,true);
for(const s of [-1,1]){
 box(rear,timber,s*141,103,-51,8,150,230);
 const x=s*255;
 if(s<0){
  table(rear,x,28,55,106,47,38);
  for(let j=0;j<4;j++)box(rear,j%2?gold:slate,x-20,70+j*3,54,28,3,20);
  box(rear,timber,x,100,-163,128,138,28);
  for(let j=0;j<3;j++){box(rear,'#ae895c',x,61+j*39,-141,126,4,30);
   for(let k=0;k<7;k++)box(rear,k%2?slate:ivory,x-47+k*12,76+j*39,-138,9,25,16)}
 }else{
  table(rear,x,28,-35,115,160,23);box(rear,'#ab715a',x,57,-35,108,8,151);
  for(const dx of [-55,55])for(const dz of [-73,73])box(rear,timber,x+dx,101,-35+dz,5,100,5);
  box(rear,lacquerTone,x,154,-35,122,9,165);box(rear,ivory,x,67,-85,65,12,23);
 }
}
// Painted paper panels are original compositions. No photographs are used as material.
function painted(parent,w,h,x,y,z,paint){
 const c=document.createElement('canvas');c.width=648;c.height=320;
 const ink=c.getContext('2d');paint(ink);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
 m.position.set(x,y,z);parent.add(m);return m;
}
function seascape(p,seed){
 p.fillStyle='#c6b891';p.fillRect(0,0,648,320);
 for(let k=0;k<3;k++){
  p.fillStyle=['#9eaa91','#818e77','#667968'][k];p.beginPath();p.moveTo(0,280);
  for(let x=0;x<=650;x+=9)p.lineTo(x,118+k*31-22*Math.cos(x*.013+seed+k)-12*Math.sin(x*.038+seed));
  p.lineTo(650,290);p.fill();
 }
 p.fillStyle='#859e95';p.fillRect(0,218,648,102);
 for(let j=0;j<32;j++){const x=(j*71+seed*23)%630;p.fillStyle='#c5c1a2';p.fillRect(x,225+(j*13)%85,22,2)}
 const x=120+(seed%5)*69;p.fillStyle='#524c3b';p.beginPath();p.moveTo(x-48,240);p.lineTo(x+58,234);p.lineTo(x+37,247);p.lineTo(x-27,251);p.fill();
 p.fillRect(x,178,3,64);p.fillStyle='#b48c61';p.beginPath();p.moveTo(x+4,179);p.lineTo(x+38,222);p.lineTo(x+4,227);p.fill();
 for(const pad of [5,12]){p.strokeStyle='#796040';p.lineWidth=3;p.strokeRect(pad,pad,648-2*pad,320-2*pad)}
}
for(const side of [-1,1])for(let i=0;i<4;i++){
 const z=-1220-i*142,m=group(scene,side*384,98,z);
 m.rotation.y=-side*Math.PI/2;const print=group(m,0,0,0);crease(print,'x',1.5,.38,.79);
 painted(print,108,60,0,0,0,p=>seascape(p,i+(side+1)*2));
}
if(installed){for(const side of [-1,1])painted(stage,125,98,side*150,136,-140,p=>seascape(p,2))}
else painted(stage,315,112,0,132,-140,p=>seascape(p,2));
for(const s of [-1,1]){
 sheet(stage,[[s*199,213,103],[s*110,213,103],[s*190,143,104]],lacquerTone);
 for(let j=0;j<3;j++)rod(stage,gold,[s*(193-j*12),211,105],[s*(189-j),154+j*5,106],1.2);
}
for(const sanctuary of [hall,rear]){
 for(const s of [-1,1]){
  const x=s*79;
  gem(sanctuary,'#50756d',x,81,61,11,14,9);
  for(let j=-2;j<=2;j++){
   rod(sanctuary,'#758056',[x,90,60],[x+j*5,108+Math.abs(j)*2,61],1.1);
   gem(sanctuary,j%2?gold:clay,x+j*5,111+Math.abs(j)*2,61,4,6,4);
  }
 }
 box(sanctuary,lacquerTone,0,51,87,121,32,2);
 for(let j=-4;j<=4;j++)gem(sanctuary,gold,j*13,52,89,4,8,1);
 for(const x of [-112,112])for(let i=0;i<9;i++)gem(sanctuary,gold,x,66+i*13,-33,5,6,2);
}
// The documented rear garden is represented schematically beyond the rear hall.
const loader=new T.TextureLoader();
const gardenStocks=[[osmanthus, .67, .435],[loquat, .875, .24],[camphor, .766, .18]].map(([url,aspect,foot])=>{
 const map=loader.load(url);map.colorSpace=T.SRGBColorSpace;
 return {aspect,foot,material:new T.MeshLambertMaterial({map,alphaTest:.35,side:T.DoubleSide})};
});
for(const [i,kind] of [0,2,1,0,2,1,2,0,1].entries()){
 const side=i%2?1:-1,x=side*(170+(i%3)*58),z=-4100-i*67;
 const plant=group(scene,x,0,z);crease(plant,'x',-1.5,.3,.82);
 const {material,aspect,foot}=gardenStocks[kind],h=[146,157,139,150,163][i%5],w=h*aspect;
 const geo=new T.PlaneGeometry(w,h);geo.translate((.5-foot)*w,h*.5,0);
 geo.rotateX(-.22);
 const tree=new T.Mesh(geo,material);tree.scale.x=i%4===1?-1:1;
 const flare=rootFootprint(['桂花','枇杷','小樟'][kind],w,foot,tree.scale.x);
 treeBed(scene,x,1.25,z,flare,i);
 tree.castShadow=tree.receiveShadow=true;tree.userData.gardenTree=true;addPaperCrown(tree,['后园桂花','后园枇杷','后园小樟'][kind]);plant.add(tree);
}
box(scene,ivory,0,59,-4830,838,118,12);box(scene,slate,0,119,-4830,848,6,17);
// Merge stationary paper pieces within each hinge; animated groups retain their pivots.
function batch(parent){
 for(const child of parent.children.slice())if(child.isGroup)batch(child);
 const sets=new Map();
 for(const m of parent.children)if(m.isMesh&&!m.material.map&&!m.geometry.attributes.color){
  if(!sets.has(m.material))sets.set(m.material,[]);sets.get(m.material).push(m);
 }
 for(const [mat,meshes] of sets){
  if(meshes.length<3)continue;
  const pos=[],norm=[],v=new T.Vector3(),normal=new T.Matrix3();
  for(const mesh of meshes){
   mesh.updateMatrix();normal.getNormalMatrix(mesh.matrix);
   const geo=mesh.geometry,idx=geo.index,attr=geo.attributes;
   for(let i=0;i<(idx?idx.count:attr.position.count);i++){
    const j=idx?idx.getX(i):i;v.fromBufferAttribute(attr.position,j).applyMatrix4(mesh.matrix);pos.push(v.x,v.y,v.z);
    v.fromBufferAttribute(attr.normal,j).applyNormalMatrix(normal);norm.push(v.x,v.y,v.z);
   }
   parent.remove(mesh);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  const joined=new T.Mesh(geo,mat);joined.castShadow=joined.receiveShadow=true;parent.add(joined);
 }
}
scene.updateMatrixWorld(true);
if(inspectGeometry)scene.traverse(m=>{if(m.isMesh&&!boards.includes(m.parent)&&m.parent!==player)inspectGeometry(m)});
batch(scene);
return {root:scene,roofs,joints,stageDeck};
}
