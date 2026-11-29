import {shopLanterns} from '../灯彩与杆线.js';
import {addTileCourses} from './翻瓦.js';
export function foldedShop(T, house, paperSign=false) {
 const root=new T.Group();
 root.name='十字街分片南货店';
 function print(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
 }
 function crop(image,x,y,w,h){return print(w,h,p=>p.drawImage(image,x,y,w,h,0,0,w,h))}
 const wood=crop(house,551,745,525,91);
 const paper=print(380,300,(p,w,h)=>{
  p.fillStyle='#ddd8c6';p.fillRect(0,0,w,h);
  for(let i=0;i<4500;i++){p.fillStyle=i%2?'#fff7dd25':'#896a4f15';p.fillRect((i*137)%w,(i*191+Math.floor(i/19))%h,2,1)}
  p.fillStyle='#8a8980';p.fillRect(0,h-36,w,36);
  p.strokeStyle='#baa98e';for(let i=0;i<5;i++)p.strokeRect(i*83,h-35,81,32)
 });
 const sign=print(540,100,(p,w,h)=>{
  p.fillStyle='#313d38';p.fillRect(0,0,w,h);p.strokeStyle='#bba480';p.lineWidth=3;p.strokeRect(8,7,w-16,h-14);
  p.fillStyle='#f2dfb6';p.textAlign='center';p.font='bold 71px "Songti SC",serif';p.fillText('南 貨 店',w/2,76)
 });
 const canopy=print(768,256,(p,w,h)=>{
  const wash=p.createLinearGradient(0,0,0,h);wash.addColorStop(0,'#657c80');wash.addColorStop(.55,'#596e74');wash.addColorStop(1,'#475e65');
  p.fillStyle=wash;p.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=3){p.fillStyle='#eee9d813';p.fillRect(0,y,w,1)}
  for(let x=0;x<w;x+=4){p.fillStyle='#2d3e4419';p.fillRect(x,0,1,h)}
  for(const x of [w/3,2*w/3]){p.fillStyle='#31494f55';p.fillRect(x,0,2,h);p.fillStyle='#d8cfb38a';for(let y=0;y<h;y+=8)p.fillRect(x+3,y,1,3)}
 });
 function panel(parent,w,h,map,color,role){
  const edge=new T.MeshLambertMaterial({color:'#c6ad86'});
  const ink=new T.MeshLambertMaterial({color:color||'white',map});
  const solid=new T.Mesh(new T.BoxGeometry(w,h,.012),[edge,edge,edge,edge,ink,ink]);
  solid.castShadow=solid.receiveShadow=true;parent.add(solid);return solid;
 }
 // A flat net around the shop floor. Each child is measured from its crease.
  const W=2.34,D=1.82,H=1.36,rise=.34,roofLength=Math.hypot(D/2,rise);
  const halfTurn=Math.PI/2,wallHinges=[],roofHinges=[],sideHinges=[];
  function joint(parent,x,y,z){
   const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  function card(parent,x,y,z,w,h,map,tint){
   const mesh=panel(parent,w,h,map,tint,'wall');mesh.position.set(x,y,z);return mesh;
  }
  function reversePrint(mesh,label){
   const reverse=print(640,350,(p,w,h)=>{
    p.fillStyle='#e6d9b9';p.fillRect(0,0,w,h);
    p.strokeStyle='#b1a284';p.setLineDash([6,5]);p.strokeRect(12,12,w-24,h-24);
    p.fillStyle='#917c62';p.font='22px "Songti SC",serif';p.textAlign='center';p.fillText(label,w/2,h/2+8);
   });
   mesh.material[5]=new T.MeshLambertMaterial({map:reverse});
  }
  const shutters=[],shelves=[],products=[];
  const shutterPrint=print(180,280,(p,w,h)=>{
   p.fillStyle='#647568';p.fillRect(0,0,w,h);
   for(let i=0;i<4;i++){
    const x=9+i*42;p.fillStyle=['#677967','#5e7162','#6e7c69','#5b7061'][i];
    p.fillRect(x,8,40,h-16);p.fillStyle='#414f44';p.fillRect(x,8,2,h-16);
   }
   for(const y of [42,206]){
    p.fillStyle='#465b4e';p.fillRect(4,y,w-8,23);
    for(const x of [18,w-18]){p.fillStyle='#b7a077';p.fillRect(x,y+8,5,5)}
   }
  });
  function fitShutters(wall){
   const width=.38,height=.53;
   for(const side of [-1,1]){
    const jamb=joint(wall,side*width,.025,.014);
    const leaf=card(jamb,-side*width/2,0,0,width-.01,height,shutterPrint);
    leaf.name='木窗扇';shutters.push({jamb,side});
    
   }
  }
  // The outline is cut down the middle. Both halves use the same print and meet at the scored spine.
  const teaProfile=[[0,.90],[.08,1],[.74,.93],[.89,.79],[.92,.88],[1,.88]];
  const boxProfile=[[0,.96],[.08,1],[.81,1],[.85,.97],[.86,1],[1,1]];
  const patterns=[
   {name:'炒青',tea:true,color:'#81794a',profile:teaProfile},
   {name:'茉莉',tea:true,color:'#687a58',profile:teaProfile},
   {name:'红茶',tea:true,color:'#8d6548',profile:teaProfile},
   {name:'芝麻糕',color:'#b38959',profile:boxProfile},
   {name:'桂花糕',color:'#c59b65',profile:boxProfile},
   {name:'米糕',color:'#b4956b',profile:boxProfile}
  ];
  function productPrint({name,tea,color}){
   return print(256,320,(p,w,h)=>{
    p.fillStyle=tea?'#cdb88b':color;p.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){p.fillStyle=i%2?'#ead8aa55':'#81674529';p.fillRect((i*73)%w,(i*97+Math.floor(i/3))%h,2,2)}
    p.textAlign='center';
    if(tea){
     p.fillStyle=color;p.fillRect(0,100,w,179);p.fillRect(0,0,w,23);
     p.fillStyle='#eddfb8';p.fillRect(81,72,94,212);
     p.strokeStyle=color;p.lineWidth=3;p.strokeRect(88,79,80,197);
     p.fillStyle='#414735';p.font='bold 55px "Songti SC",serif';
     [...name].forEach((c,i)=>p.fillText(c,128,149+i*61));
     p.font='31px "Songti SC",serif';p.fillText('茶',128,255);
     p.strokeStyle='#8c7858';p.beginPath();p.moveTo(0,74);p.lineTo(43,37);p.lineTo(213,37);p.lineTo(w,74);p.stroke();
    }else{
     p.fillStyle='#96714e';p.fillRect(0,51,w,5);p.fillRect(0,274,w,5);
     for(const x of [46,203]){p.fillStyle='#826342';p.fillRect(x,0,7,h);p.fillStyle='#dfc598';p.fillRect(x+1,0,3,h)}
     p.fillStyle='#dfc598';p.fillRect(0,161,w,5);
     p.fillStyle='#954938';p.beginPath();p.moveTo(128,62);p.lineTo(211,164);p.lineTo(128,265);p.lineTo(45,164);p.closePath();p.fill();
     p.fillStyle='#f2dfb7';p.font='bold 44px "Songti SC",serif';
     p.fillText(name.slice(0,-1),128,154);p.fillText('糕',128,205);
    }
   });
  }
  const inks=patterns.map(productPrint);
  function placeProduct(shelf,x,depth,kind,width,height,start){
   const base=joint(shelf,x,depth,-.010),leaves=[];
   base.name=patterns[kind].name+'货签';
   const material=new T.MeshLambertMaterial({map:inks[kind],side:T.DoubleSide});
   for(const side of [-1,1]){
    const shape=new T.Shape();shape.moveTo(0,0);
    for(const [y,r] of patterns[kind].profile)shape.lineTo(side*r*width/2,y*height);
    shape.lineTo(0,height);shape.closePath();
    const geometry=new T.ShapeGeometry(shape),pos=geometry.attributes.position,uv=geometry.attributes.uv;
    for(let i=0;i<pos.count;i++)uv.setXY(i,.5+pos.getX(i)/width,pos.getY(i)/height);
    const leaf=new T.Mesh(geometry,material);leaf.castShadow=leaf.receiveShadow=true;base.add(leaf);leaves.push({leaf,side});
   }
   
   products.push({base,leaves,start});
  }
  const shelfTop=print(540,240,(p,w,h)=>{
   p.drawImage(wood.image,0,0,w,h);p.fillStyle='#655444';p.fillRect(0,0,w,12);
   p.strokeStyle='#ddbe87';p.setLineDash([7,6]);p.beginPath();p.moveTo(0,h-7);p.lineTo(w,h-7);p.stroke();
  });
  function fitCounter(wall){
   for(const side of [-1,1]){
    const board=joint(wall,side*.51,.35,.032);
    board.name='翻板货架';shelves.push(board);
    card(board,0,.22,0,.99,.44,shelfTop);
    
    const kinds=side===-1?[0,1,2]:[3,4,5];
    for(const [i,kind] of kinds.entries()){
     const slot=i+(side===1?3:0);
     const tea=patterns[kind].tea;
     const width=tea?[.25,.27,.24][i]:[.28,.31,.29][i];
     const height=tea?[.34,.30,.36][i]:[.19,.22,.17][i];
     placeProduct(board,(i-1)*.315,i===1?.35:.403,kind,width,height,.77+.016*slot);
    }
   }
  }

  const shopfront=print(900,540,(p,w,h)=>{
   p.fillStyle='#dfcfaf';p.fillRect(0,0,w,h);
   p.drawImage(wood.image,0,0,w,95);
   p.fillStyle='#51453b';p.fillRect(85,95,730,310);
   for(let x=89;x<812;x+=48){p.fillStyle='#665646';p.fillRect(x,103,2,284)}
   p.fillStyle='#8e7258';p.fillRect(85,249,730,8);
   for(const [x,y,h] of [[174,249,61],[238,249,49],[330,249,74],[574,249,55],[650,249,68]]){
    p.fillStyle='#90805d';p.fillRect(x,y-h,46,h);p.fillStyle='#413c31';p.fillRect(x-2,y-h-4,50,7);
    p.fillStyle='#dfcda4';p.fillRect(x+15,y-h+14,14,h*.44);
   }
   for(const x of [45,81,809,845]){p.fillStyle='#685342';p.fillRect(x,83,12,340)}
   p.fillStyle='#6f5541';p.fillRect(36,397,828,120);
   for(let x=40;x<860;x+=102){p.drawImage(wood.image,x,409,98,96);p.strokeStyle='#655344';p.strokeRect(x+7,416,83,82)}
   p.fillStyle='#3d4338';p.fillRect(38,393,824,11);p.fillStyle='#a28c70';p.fillRect(0,510,w,30);
  });
  // A tile is measured from its upper seam. The rolled edge runs down the slope.
  const plaques=[],roofMoves=[];
  const clay=print(128,200,(p,w,h)=>{
   p.fillStyle='#bdc1c0';p.fillRect(0,0,w,h);
   let seed=371;
   function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
   for(let i=0;i<2000;i++){
    p.fillStyle=i%3?'#514e4021':'#eae6cc44';p.fillRect(noise()*w,noise()*h,noise()*3+1,noise()*4+1);
   }
   for(let i=0;i<32;i++){p.fillStyle='#55574e12';p.fillRect(noise()*w,noise()*h,1,10+noise()*42)}
   p.fillStyle='#67685e';p.fillRect(0,h-3,w,3);
  });
  const tileInk=new T.MeshLambertMaterial({map:clay,side:T.DoubleSide});
  function tileRoof(roof,frontPitch){
   reversePrint(card(roof,0,roofLength/2,0,W+.12,roofLength,null,'#625f54'),'屋面');
   roofMoves.push(addTileCourses(roof,W+.12,roofLength,frontPitch,tileInk));
  }
  function curledPlaque(hinge,w,h,map){
   const thickness=.060;
   const geo=new T.BoxGeometry(w,h,thickness,32,8,1);
   const pos=geo.attributes.position;
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i);
    // Bend the lower right corner along a diagonal, carrying both skins and the cut edge.
    const bend=Math.max(0,(x-w/2+.36)/.36-(y+h/2)/h*.92);
    pos.setXYZ(i,x-.078*bend*bend,y+.078*bend*bend,pos.getZ(i)+.208*bend*bend);
   }
   geo.computeVertexNormals();
   const edge=new T.MeshLambertMaterial({color:'#ead7af'});
   const ink=new T.MeshLambertMaterial({map});
   const board=new T.Mesh(geo,[edge,edge,edge,edge,ink,edge]);
   board.position.y=-h/2;board.castShadow=board.receiveShadow=true;hinge.add(board);
   return board;
  }
  function hangPlaque(parent,x,y,z,w,h,map,start){
   const hinge=joint(parent,x,y,z);hinge.name='牌匾挂轴';
   const curled=paperSign&&map===sign;
   const board=curled?curledPlaque(hinge,w,h,map):card(hinge,0,-h/2,0,w,h,map);
   for(const side of [-1,1])card(board,side*w*.40,h*.38,curled?.033:.008,.014,.014,null,'#b49a63');
   plaques.push({hinge,start});
  }
  const windowPlaque=print(320,100,(p,w,h)=>{
   p.fillStyle='#774735';p.fillRect(0,0,w,h);p.strokeStyle='#c2a67b';p.lineWidth=3;p.strokeRect(7,6,w-14,h-12);
   p.font='bold 60px "Songti SC",serif';p.fillStyle='#ebd6ae';p.textAlign='center';p.fillText('茶 食',w/2,70);
  });
  function cutWindow(parent,side){
   const w=D,h=H,halfW=.38,halfH=.265,cy=.025;
   const wall=new T.Shape();
   wall.moveTo(-w/2,-h/2);wall.lineTo(w/2,-h/2);wall.lineTo(w/2,h/2);wall.lineTo(-w/2,h/2);wall.closePath();
   const opening=new T.Path();
   opening.moveTo(-halfW,cy-halfH);opening.lineTo(-halfW,cy+halfH);opening.lineTo(halfW,cy+halfH);
   opening.lineTo(halfW,cy-halfH);opening.closePath();wall.holes.push(opening);
   const geo=new T.ShapeGeometry(wall),pos=geo.attributes.position,uv=geo.attributes.uv;
   for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/w+.5,pos.getY(i)/h+.5);
   const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map:paper,side:T.DoubleSide}));
   mesh.name='开窗山墙';mesh.castShadow=mesh.receiveShadow=true;mesh.rotation.y=side*halfTurn;mesh.position.y=H/2;parent.add(mesh);
   for(const s of [-1,1]){
    card(mesh,s*(halfW+.012),cy,.005,.024,2*halfH+.03,null,'#72614b');
    card(mesh,0,cy+s*(halfH+.01),.005,2*halfW,.020,null,'#72614b');
   }
   fitShutters(mesh);
   hangPlaque(mesh,0,cy-halfH-.04,.017,.32,.115,windowPlaque,.78);
  }
  function pulse(v,start,peak,end){
   return T.MathUtils.smoothstep(v,start,peak)*(1-T.MathUtils.smoothstep(v,peak,end));
  }
  const floor=card(root,0,.019,0,W,D,wood,'#c4b49a');floor.rotation.x=-halfTurn;
  let awning;
  for(const side of [1,-1]){
   const base=joint(root,0,.05,side*D/2);base.rotation.y=side===1?0:Math.PI;
   const wall=joint(base,0,0,0);wallHinges.push(wall);
   const face=card(wall,0,H/2,0,W,H,side===1?shopfront:paper);
   if(side===1){
    const ink=face.material[4];
    ink.emissiveMap=print(900,540,p=>{
     p.fillStyle='#000';p.fillRect(0,0,900,540);
     const glow=p.createLinearGradient(0,100,0,390);
     glow.addColorStop(0,'#98623a');glow.addColorStop(.55,'#ffda90');glow.addColorStop(1,'#b47543');
     p.fillStyle=glow;
     for(let col=0;col<7;col++)for(let row=0;row<2;row++)
      p.fillRect(98+col*102,110+row*145,94,133);
     p.globalCompositeOperation='multiply';p.drawImage(shopfront.image,0,0);
    });
    Object.assign(ink.userData,{lampColor:0xffc07a,lampPower:2.8,closingHour:22});
   }
   reversePrint(face,side===1?'店面':'后墙');
   
   const roof=joint(wall,0,H,0);roofHinges.push(roof);
   tileRoof(roof,side===1);
   
   if(side===1){
    card(wall,0,H-.046,.018,W+.07,.095,wood);
    for(const side of [-1,1])card(wall,side*.51,H-.060,.035,.028,.082,null,'#67553f');
    hangPlaque(wall,0,H-.066,.052,1.10,.19,sign,.69);
    shopLanterns(wall,W*.475,H-.18,.045,.61);
    fitCounter(wall);
    if(paperSign){
     const counterLight=new T.PointLight(0xffbd75,0,24,2);
     counterLight.position.set(0,.61,.65);
     Object.assign(counterLight.userData,{lampPower:110,closingHour:22});
     wall.add(counterLight);
    }
    awning=joint(wall,0,H-.31,.046);
    const cloth=card(awning,0,.26,0,1.99,.52,canopy);
    cloth.receiveShadow=false;
    card(awning,0,.52,0,2.02,.024,null,'#947a52');
    for(const x of [-.91,.91]){
     const bracket=card(awning,x,.25,-.024,.026,.49,wood);
     bracket.name='布篷木肋';
    }
    
   }
  }
  for(const side of [-1,1]){
   const g=joint(root,side*W/2,.05,0);sideHinges.push({g,side});
   cutWindow(g,side);
   const gable=new T.Shape();gable.moveTo(-D/2,0);gable.lineTo(0,rise);gable.lineTo(D/2,0);gable.closePath();
   const cap=new T.Mesh(new T.ExtrudeGeometry(gable,{depth:.012,bevelEnabled:false}),new T.MeshLambertMaterial({color:'#d8c9ac'}));
   cap.position.set(-side*.006,H,0);cap.rotation.y=side*halfTurn;
   cap.castShadow=cap.receiveShadow=true;g.add(cap);
   
  }
  function pose(value){
   if(paperSign)root.userData.paperPose=value;
   const wallOpen=T.MathUtils.smoothstep(value,0,.53),endsOpen=T.MathUtils.smoothstep(value,.10,.60);
   const roofOpen=T.MathUtils.smoothstep(value,.46,.82),awningOpen=T.MathUtils.smoothstep(value,.52,.77);
   for(const wall of wallHinges)wall.rotation.x=(1-wallOpen)*halfTurn;
   for(const {g,side} of sideHinges)g.rotation.z=-side*(1-endsOpen)*halfTurn;
   for(const roof of roofHinges)roof.rotation.x=-Math.atan2(D/2,rise)*roofOpen;
   awning.rotation.x=Math.PI-.99*awningOpen;
   const swing=pulse(value,.48,.68,.90);
   for(const {jamb,side} of shutters)jamb.rotation.y=side*1.90*swing;
   for(const move of roofMoves)move(value);
   for(const {hinge,start} of plaques){
    const swing=pulse(value,start,start+.07,start+.14);
    const settling=pulse(value,start+.14,start+.17,start+.21);
    hinge.rotation.x=-.64*swing-.12*settling;
   }
   shelves.forEach((board,i)=>{board.rotation.x=halfTurn*T.MathUtils.smoothstep(value,.65+i*.025,.84+i*.025)});
   for(const {base,leaves,start} of products){
    const open=T.MathUtils.smoothstep(value,start,start+.15);
    base.rotation.x=-Math.PI+open*halfTurn;
    for(const {leaf,side} of leaves)leaf.rotation.y=side*.40*open;
   }
  }
  pose(1);
  return {root,pose};
}
