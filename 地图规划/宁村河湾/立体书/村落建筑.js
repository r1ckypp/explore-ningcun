import {tangHeTemple} from './宁村汤和庙.js';
import {addTileCourses} from './翻瓦.js';
import * as T from '../../../dist/three.module.js';
import atlasUrl from '../街宅素材/村落建筑六种纸面.webp';
import {buildingLayouts} from '../../../美术素材/建筑/纸景建筑.js';
import {shops,buildingFor} from '../街屋门面.js';

const half=Math.PI/2,ease=T.MathUtils.smoothstep,box=new T.BoxGeometry();
function print(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return new T.MeshLambertMaterial({map:tex,side:T.DoubleSide});
}
function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function mesh(parent,geo,mat,x,y,z){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
}
function slab(parent,mat,x,y,z,w,h,d){const m=mesh(parent,box,mat,x,y,z);m.scale.set(w,h,d);return m}
function grid(p,x,y,w,h){
 p.fillStyle='#493e32';p.fillRect(x-2,y-2,w+4,h+4);p.fillStyle='#afad93';p.fillRect(x+2,y+2,w-4,h-4);
 p.fillStyle='#594b39';for(let k=1;k<5;k++)p.fillRect(x+w*k/5,y,2,h);
 for(const k of [.18,.51,.83])p.fillRect(x,y+h*k,w,2);
}
export async function villageKit(){
 const atlas=(await new T.TextureLoader().loadAsync(atlasUrl)).image;
 const cells=Array.from({length:6},(_,i)=>print(448,448,p=>p.drawImage(atlas,
  i%3*atlas.width/3+3,Math.floor(i/3)*atlas.height/2+3,atlas.width/3-6,atlas.height/2-6,0,0,448,448)));
 const [lime,wood,red,oldTile,stone,reed]=cells;
 // A repeat covers eight tile channels, at the same scale on every building.
 const tile=print(512,512,(p,w,h)=>{
  p.fillStyle='#535953';p.fillRect(0,0,w,h);
  p.globalAlpha=.13;p.drawImage(oldTile.map.image,0,0,w,h);p.globalAlpha=1;
  for(let col=0;col<8;col++){
   const x=col*64;
   const light=p.createLinearGradient(x,0,x+64,0);
   for(const [at,tone] of [[0,'#333c39'],[.12,'#737873'],[.21,'#8b8a7c'],[.33,'#666c64'],[.47,'#4c534f'],[.76,'#585f59'],[1,'#454d48']])light.addColorStop(at,tone);
   p.globalAlpha=.84;p.fillStyle=light;p.fillRect(x,0,64,h);p.globalAlpha=1;
   for(let row=-1;row<8;row++){
    const y=row*64+(col%2)*22;
    p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(x+10,y+4,x+22,y+1);p.quadraticCurveTo(x+45,y+9,x+64,y+3);
    p.lineWidth=3;p.strokeStyle='#414a46';p.stroke();
   }
  }
 });
 tile.map.wrapS=tile.map.wrapT=T.RepeatWrapping;
 const paving=print(384,384,(p,w,h)=>{
  p.fillStyle='#a69e8d';p.fillRect(0,0,w,h);p.globalAlpha=.12;p.drawImage(stone.map.image,0,0,w,h);p.globalAlpha=1;
  p.strokeStyle='#918c7e';p.lineWidth=1.5;
  for(let row=0;row<6;row++){const y=row*64;p.beginPath();p.moveTo(0,y);p.lineTo(w,y);
   for(let x=(row%2)*64;x<w;x+=128){p.moveTo(x,y);p.lineTo(x,y+64)}p.stroke()}
 });
 const cache=new Map();
 function printed(key,draw){if(!cache.has(key))cache.set(key,print(512,320,draw));return cache.get(key)}
 function facade(name,storeys,side,temple,shop,shutters){
  return printed([name,side,storeys,temple,shop,shutters].join('/'),(p,w,h)=>{
   p.drawImage((temple?red:lime).map.image,0,0,w,h);
   for(let floor=0;floor<storeys;floor++){
    const y=floor*h/storeys,band=h/storeys;
    if(storeys>1){p.fillStyle='#796753';p.fillRect(0,y+1,w,4)}
    if(shop&&floor===storeys-1&&side===0)continue;
    const door=side===0&&floor===storeys-1;
    for(const u of (side>=2?[.5]:door?[.22,.78]:[.24,.50,.76])){
     if(shutters&&floor===storeys-2){
      const left=(u-.082)*w,top=y+band*.22,ww=w*.164,wh=band*.44;
      p.fillStyle='#544337';p.fillRect(left-3,top-3,ww+6,wh+6);
      const shade=p.createLinearGradient(left,top,left+ww*.36,top+wh);
      shade.addColorStop(0,'#302d28');shade.addColorStop(1,'#685847');
      p.fillStyle=shade;p.fillRect(left,top,ww,wh);
      p.fillStyle='#958068';p.fillRect(left-5,top+wh+2,ww+10,3);
      continue;
     }
     grid(p,(u-.082)*w,y+band*.22,w*.164,band*.44);
    }
    if(door){p.fillStyle='#4a4034';p.fillRect(w*.39,y+band*.24,w*.22,band*.76)}
   }
  });
 }
 const tileInk=new T.MeshLambertMaterial({side:T.DoubleSide});
 return function build(kind,streetShop=false,address=0){
  const hall=kind==='庙院正殿',gate=kind==='庙前台门',wing=kind==='庙院侧厢',screen=kind==='庙前照壁',shed=kind==='码头理货棚';
  if(hall||gate||wing)return tangHeTemple(kind,tile);
  const sacred=hall||gate||wing,base=buildingFor(kind);
  const layout=buildingLayouts[base]??buildingLayouts['灰瓦老宅'];
  const shop=Boolean(shops[kind]),floors=base==='三层平顶民居'?3:base==='两层街屋'?2:1;
  const flat=floors>1,w=screen?3.1:layout.span*.94,front=screen?.17:layout.front;
  const depth=screen?.34:gate?.66:shed?2.03:Math.max(layout.roofDepth,1)*(flat?1:2)+(flat?.4:0);
  const h=screen?1.23:gate?1.58:hall?1.72:shed?1.28:wing?1.31:floors===3?2.94:floors===2?2.32:shop?1.44:1.26;
  const rise=flat?.035:screen?.14:sacred?.52:shed?.31:.40;
  const root=new T.Group(),moves=[],tops=[],faces=[];
  root.name=kind;
  for(let side=0;side<4;side++){
   const yaw=[0,Math.PI,half,-half][side],lateral=side>=2,span=lateral?depth:w;
   const baseZ=front-depth/2+(lateral?0:Math.cos(yaw)*depth/2);
   const frame=group(root,lateral?Math.sin(yaw)*w/2:0,0,baseZ);frame.rotation.y=yaw;
   const mat=screen?lime:facade(base,floors,side,sacred,shop,streetShop&&flat&&side===0);
   const sections=Math.max(2,floors*2),band=h/sections,bands=[];
   for(let j=0;j<sections;j++){
    const leaf=group(frame);bands.push(leaf);
    if(gate||shed){
     if(!lateral){
      for(const sign of [-1,1])slab(leaf,gate?red:wood,sign*w*(gate?.335:.46),band/2,0,gate?.27:.11,band,.12);
      if(j===sections-1)slab(leaf,gate?red:wood,0,band-.06,0,w,.13,.14);
     }
    }else{
     const geo=new T.PlaneGeometry(span,band),uv=geo.attributes.uv;
     for(let k=0;k<uv.count;k++)uv.setY(k,(j+uv.getY(k))/sections);
     mesh(leaf,geo,mat,0,band/2,0);
    }
   }
   const top=group(frame);tops.push(top);faces.push(bands);
   moves.push(p=>{
    const open=ease(p,lateral?.12:0,lateral?.73:.61),angle=(1-open)*(half-.022);
    const dy=band*Math.cos(angle),dz=-band*Math.sin(angle);
    bands.forEach((leaf,j)=>{leaf.position.set(0,j*dy,j%2?dz:0);leaf.rotation.x=j%2?angle:-angle});
    top.position.y=sections*dy;
   });
   if(lateral&&!flat&&!screen&&!gate&&!shed){
    const shape=new T.Shape();shape.moveTo(-span/2,0);shape.lineTo(0,rise);shape.lineTo(span/2,0);shape.closePath();
    const crown=group(top);const geo=new T.ShapeGeometry(shape),uv=geo.attributes.uv,pos=geo.attributes.position;
    for(let k=0;k<pos.count;k++)uv.setXY(k,pos.getX(k)/span+.5,.8+pos.getY(k)/rise*.2);
    mesh(crown,geo,sacred?red:lime,0,0,0);
    moves.push(p=>{crown.rotation.x=-Math.PI*(1-ease(p,.47,.79))});
   }
  }
  // Split shutters at the same horizontal seam as the wall behind them.
  if(!shop&&!gate&&!screen&&!shed){
   const level=h/floors,band=level/2;
   for(const center of [-.28,.28])for(const sign of [-1,1])for(let j=0;j<2;j++){
    const low=Math.max(level*.34,j*band),high=Math.min(level*.78,(j+1)*band);
    const pivot=group(faces[0][j],w*(center+sign*.082),low-j*band,.012);
    const shutter=slab(pivot,wood,-sign*w*.041,(high-low)/2,0,w*.081,high-low,.012);
    moves.push(p=>{pivot.rotation.y=sign*1.12*ease(p,.65,.8)*(1-ease(p,.8,1));shutter.visible=p>.03});
   }
  }
  if(streetShop&&flat){
   const band=h/(2*floors);
   // Each frontage keeps a stable household pattern through replays and reloads.
   const patterns=[[0,0,0],[0,38,0],[108,90,45],[42,0,108],[100,35,0]];
   const pattern=patterns[address%patterns.length];
   for(const [index,u] of [-.26,0,.26].entries())for(const sign of [-1,1]){
    const degrees=pattern[(index+Math.floor(address/5))%3];
    const rest=T.MathUtils.degToRad(degrees+(degrees&&sign>0?7:0));
    const start=.52+.035*index;
    for(let j=2;j<4;j++){
     const low=Math.max(2*band+band*.68,j*band),high=Math.min(2*band+band*1.56,(j+1)*band);
     const shutter=group(faces[0][j],(u+sign*.082)*w,low-j*band,.015);
     slab(shutter,wood,-sign*.041*w,(high-low)/2,0,.081*w,high-low,.015);
     moves.push(p=>{
      const opened=ease(p,start,.81),settled=ease(p,.81,.98);
      shutter.rotation.y=sign*opened*T.MathUtils.lerp(Math.max(.70,rest+.10),rest,settled);
     });
    }
   }
  }
  if(hall){
   for(let j=0;j<2;j++)for(const u of [-.46,-.16,.16,.46]){
    slab(faces[0][j],red,w*u,h/4,.10,.09,h/2,.11);
    if(j===1)slab(faces[0][j],wood,w*u,h/2-.10,.12,.30,.13,.20);
   }
  }
  if(flat){
   const deck=group(tops[0],0,0,-depth/2);
   if(floors===2){
    const width=.63,length=.70,head=.77,cx=-w/2+.17+width/2,cz=-depth/2+.12+length/2;
    const left=cx-width/2,right=cx+width/2,back=cz-length/2,entrance=cz+length/2;
    const edgeX=(w+.05)/2,edgeZ=(depth+.05)/2;
    function pavingStrip(x0,x1,z0,z1){slab(deck,paving,(x0+x1)/2,-.022,(z0+z1)/2,x1-x0,.044,z1-z0)}
    pavingStrip(-edgeX,left,-edgeZ,edgeZ);pavingStrip(right,edgeX,-edgeZ,edgeZ);
    pavingStrip(left,right,-edgeZ,back);pavingStrip(left,right,entrance,edgeZ);
    const room=group(deck,cx,0,cz),shell=group(room);
    for(const side of [-1,1])slab(shell,lime,side*(width-.032)/2,head/2,0,.032,head,length);
    slab(shell,lime,0,head/2,-length/2,width,head,.032);
    const doorW=.34,doorH=.64,post=(width-doorW)/2;
    for(const side of [-1,1])slab(shell,lime,side*(width-post)/2,head/2,length/2,post,head,.035);
    slab(shell,lime,0,(head+doorH)/2,length/2,doorW,head-doorH,.035);
    const lid=slab(shell,paving,0,head+.017,0,width+.075,.045,length+.085);lid.rotation.x=.043;
    const door=group(shell,-doorW/2,0,length/2+.019);
    slab(door,wood,doorW/2,doorH/2,0,doorW-.011,doorH,.022);
    slab(door,wood,doorW*.85,doorH*.49,.021,.027,.043,.019);
    for(let i=0;i<6;i++)slab(room,paving,0,-.03-i*.069,length/2-.058-i*.112,width-.065,.06,.12);
    moves.push(p=>{
     shell.scale.y=.025+.975*ease(p,.64,.86);
     door.rotation.y=-1.42*ease(p,.84,.93)*(1-ease(p,.94,1));
    });
   }else slab(deck,paving,0,-.022,0,w+.05,.044,depth+.05);
   const wallH=.33,thick=.055;
   for(let side=0;side<4;side++){
    const yaw=[0,Math.PI,half,-half][side],end=side>=2;
    const frame=group(deck,Math.sin(yaw)*(w-thick)/2,0,Math.cos(yaw)*(depth-thick)/2);
    frame.rotation.y=yaw;
    const hinge=group(frame),span=end?depth-2*thick:w;
    slab(hinge,lime,0,wallH/2,0,span,wallH,thick);
    slab(hinge,paving,0,wallH+.009,0,span+.012,.018,thick+.022);
    moves.push(p=>{hinge.rotation.x=-half*(1-ease(p,end?.63:.70,end?.87:.94))});
   }
  }else for(let side=0;side<2;side++){
   const reach=depth/2,len=Math.hypot(reach,rise),rw=w+(sacred?.33:.12);
   const roof=group(tops[side]),angle=Math.atan2(rise,reach)-half;
   if(streetShop){
    mesh(roof,new T.PlaneGeometry(rw,len),wood,0,len/2,0);
    moves.push(addTileCourses(roof,rw,len,side===0,tileInk));
    moves.push(p=>{roof.rotation.x=-half+Math.atan2(rise,reach)*ease(p,.42,.80)});
    continue;
   }
   // Shared vertices keep the folds joined. The ridge stays pinned on both pitches.
   roof.rotation.x=angle;
   const geo=new T.PlaneGeometry(rw,len,12,3),pos=geo.attributes.position,uv=geo.attributes.uv;
   const rest=[];
   for(let k=0;k<pos.count;k++){
    const u=uv.getX(k),v=uv.getY(k);
    rest.push([u,v]);uv.setXY(k,u*rw/.86,v*len/.87);
   }
   const surface=mesh(roof,geo,tile,0,0,0);
   surface.frustumCulled=false;
   moves.push(p=>{
    const pitch=ease(p,.42,.80),wave=ease(p,.53,.71)*(1-ease(p,.71,.94));
    for(let k=0;k<pos.count;k++){
     const [u,v]=rest[k],lift=sacred?.10*Math.abs(2*u-1)**5:0;
     const y=rise*v*pitch+lift+wave*(v===0||v===1?0:v<.5?.048:-.024);
     // Express a vertical displacement in the pitched sheet's local coordinates.
     pos.setY(k,-reach*v*Math.sin(angle)+y*Math.cos(angle));
     pos.setZ(k,-reach*v*Math.cos(angle)-y*Math.sin(angle));
    }
    pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();geo.computeBoundingBox();
   });
  }
  if(!gate&&!shed&&!screen&&!shop){
   const doorH=h/floors*.76;
   // Two panels per door follow the underlying accordion joint, so they can also stow flat.
   for(let j=0;j<2;j++)for(const sign of [-1,1]){
    const y=j*h/(2*floors),ph=Math.min(doorH-y,h/(2*floors));
    if(ph<=0)continue;
    const jamb=group(faces[0][j],sign*w*.11,0,.016);
    slab(jamb,wood,-sign*w*.054,ph/2,0,w*.107,ph,.019);
    moves.push(p=>{jamb.rotation.y=sign*.85*ease(p,.62,.78)*(1-ease(p,.78,.99))});
   }
  }
  if(sacred||screen){
   const name=screen?'福':kind==='庙院正殿'?'汤和庙':gate?'庙门':'厢房';
   const plaque=printed('牌'+name,(p,W,H)=>{p.fillStyle=screen?'#cbbb95':'#464337';p.fillRect(0,0,W,H);p.strokeStyle='#b79a62';p.lineWidth=9;p.strokeRect(10,10,W-20,H-20);p.fillStyle=screen?'#86523e':'#e4d09e';p.font='bold 190px "Songti SC",serif';p.textAlign='center';p.fillText(name,W/2,222,W*.90)});
   const hanging=group(tops[0],0,-.025,.09);
   slab(hanging,plaque,0,screen?-.38:-.12,0,screen?.85:1.08,screen?.72:.24,.03);
   moves.push(p=>{hanging.rotation.x=-.45*ease(p,.70,.81)*(1-ease(p,.81,.98))});
  }
  if(shed){
   const blind=group(tops[1],0,0,0);slab(blind,reed,0,-.33,0,w*.68,.66,.025);
   moves.push(p=>{blind.rotation.x=half*(1-ease(p,.52,.88))});
  }
  function attach(part,roofLevel=false){
   // Call in building-local coordinates at the assembled pose, before placing the lot.
   const y=part.position.y;
   const bands=faces[0],band=h/bands.length;
   const holder=roofLevel?tops[0]:bands[Math.max(0,Math.min(bands.length-1,Math.floor(y/band)))];
   holder.attach(part);
   const rest=part.rotation.x;
   if(part.userData.counter){
    moves.push(p=>{part.rotation.x=rest-half*(1-ease(p,.62,.83))});
    for(const item of part.children.filter(child=>child.userData.paperStock)){
     const start=item.userData.start;
     moves.push(p=>{
      const opened=ease(p,start,start+.112);
      item.rotation.x=-half*(1-opened);
      item.children.forEach((leaf,i)=>{leaf.rotation.y=(i===0?-1:1)*(.84-.61*opened)});
     });
    }
   }
   if(part.userData.canopy)moves.push(p=>{part.rotation.x=rest+half*(1-ease(p,.61,.95))});
   if(part.userData.hangingSign)moves.push(p=>{part.rotation.x=rest-.46*ease(p,.6,.77)*(1-ease(p,.77,.99))});
  }
  const pose=p=>{for(const move of moves)move(p)};
  pose(1);return {root,pose,attach,h};
 };
}
