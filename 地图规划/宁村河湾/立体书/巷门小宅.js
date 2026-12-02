// The lane is on +Z. The gap between the two entrance jambs is walkable.
export function courtyardHome(T,art){
 const root=new T.Group(),folds=[],roofs=[],inks=[],blocks=[];
 root.name='巷门小宅';
 const opening=.27,front=.94,hall=-.32,half=1.84;
 function crop(x,y,w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  c.getContext('2d').drawImage(art,x/500*art.width,y/313*art.height,w/500*art.width,h/313*art.height,0,0,w,h);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
 }
 const tiles=crop(77,63,338,80),windowBay=crop(64,161,129,114),plaster=crop(60,178,34,72),stone=crop(62,255,126,20);
 // Trace the glazed panes in the printed 129 × 114 window bay; leave timber and plaster opaque.
 const paneCanvas=document.createElement('canvas');paneCanvas.width=129;paneCanvas.height=114;
 const mask=paneCanvas.getContext('2d');mask.fillStyle='#000';mask.fillRect(0,0,129,114);
 mask.fillStyle='#ffdfa3';
 for(const [left,width] of [[44,8],[56,8],[69,8],[81,6]]){
  for(const [top,height] of [[21,6],[32,21],[58,6]])mask.fillRect(left,top,width,height);
 }
 const paneMap=new T.CanvasTexture(paneCanvas);paneMap.colorSpace=T.SRGBColorSpace;
 const trim=crop(210,170,65,78);
 function sheet(parent,x,y,z,w,h,d,color,map,role){
  const m=new T.MeshLambertMaterial({color,map:map||null});inks.push([m,m.color.clone(),m.map,role]);
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);
  mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;
 }
 function leaf(x,z,yaw=0){
  const frame=new T.Group(),g=new T.Group();root.add(frame);frame.add(g);frame.position.set(x,.023,z);frame.rotation.y=yaw;folds.push(g);return g;
 }
 function wall(x,z,w,h,yaw=0,texture=plaster){
  const g=leaf(x,z,yaw);const panel=sheet(g,0,h/2,0,w,h,.045,'white',texture,'wall');
  if(texture===windowBay){
   panel.material.emissiveMap=paneMap;
   Object.assign(panel.material.userData,{lampColor:0xffcc8a,lampPower:1.9,closingHour:23});
  }
  sheet(g,0,.07,.026,w,.14,.012,'white',stone,'wall');
  return g;
 }
 function roof(x,z,w,run,base,rise,yaw=0){
  const frame=new T.Group();root.add(frame);frame.position.set(x,.025,z);frame.rotation.y=yaw;
  const span=Math.hypot(run,rise);
  for(const side of [-1,1]){
   const pivot=new T.Group();frame.add(pivot);
   sheet(pivot,0,0,side*span/2,w,.036,span,'white',tiles,'roof');
   roofs.push({pivot,side,base,span,slope:Math.atan2(rise,run)});
  }
 }
 const sideWing=-half+.32;
 // Narrow side wing faces the paving. One side of the front court stays open.
 wall(sideWing+.34,.18,.93,.84,Math.PI/2,windowBay);
 wall(sideWing-.31,.18,.93,.84,-Math.PI/2);
 wall(sideWing,.64,.66,.84);roof(sideWing,.18,1.04,.39,.84,.2,Math.PI/2);
 blocks.push([sideWing,.18,.34,.47]);
 // The central bay is open all the way to the hall's furniture.
 const jamb=.42;
 wall((opening-jamb-half)/2,hall,opening-jamb+half,1.25,0,windowBay);
 wall((opening+jamb+half)/2,hall,half-opening-jamb,1.25,0,windowBay);
 for(const x of [opening-jamb,opening+jamb]){
  const g=leaf(x,hall+.017);sheet(g,0,.625,0,.062,1.25,.065,'#75523b',null,'wood');
 }
 const interior=wall(0,-1.13,half*2,1.24);
 sheet(interior,opening,.69,.028,.28,.4,.014,'#d2bb91',null,'wood');
 for(const y of [.48,.90])sheet(interior,opening,y,.035,.32,.025,.019,'#654b36',null,'wood');
 for(const s of [-1,1])wall(s*half,-.72,.8,1.25,s*Math.PI/2);
 roof(0,-.72,2*half+.13,.51,1.25,.30);
 blocks.push([0,-.73,half,.41]);
 sheet(root,0,.025,-.73,half*2,.05,.84,'#aa9178',null,'stone');
 const table=leaf(opening,-.68);
 sheet(table,0,.39,0,.55,.06,.25,'#745139',null,'wood');
 for(const x of [-.21,.21])sheet(table,x,.18,0,.045,.36,.12,'#614633',null,'wood');
 // Gateposts and a shallow tiled lintel frame the view of the hall.
 const gateHalf=.48,gateHeight=1.49;
 for(const [lo,hi] of [[-half,opening-gateHalf],[opening+gateHalf,half]]){
  wall((lo+hi)/2,front,hi-lo,.59);
  roof((lo+hi)/2,front,hi-lo+.025,.072,.59,.036);
  blocks.push([(lo+hi)/2,front,(hi-lo)/2,.05]);
 }
 for(const x of [opening-gateHalf,opening+gateHalf]){
  wall(x,front,.11,gateHeight,0,trim);blocks.push([x,front,.06,.06]);
 }
 roof(opening,front,1.19,.12,gateHeight,.07);
 wall(half,.30,1.28,.55,Math.PI/2);
 blocks.push([half,.30,.04,.64],[-half,.14,.045,.80]);
 wall(-half,.14,1.60,.55,-Math.PI/2);
 const rail=leaf(-.91,front+.10,0);
 for(const x of [-.65,.65])sheet(rail,x,.43,0,.038,.86,.04,'#816b55',null,'wood');
 sheet(rail,0,.85,0,1.4,.035,.045,'#977957',null,'wood');
 const coat=new T.Group();coat.position.set(0,.82,.025);rail.add(coat);
 sheet(coat,0,-.14,0,.46,.28,.025,'#816c80',null,'wall');
 for(const side of [-1,1]){
  const sleeve=sheet(coat,side*.28,-.13,0,.16,.27,.025,'#816c80',null,'wall');sleeve.rotation.z=side*.38;
 }
 const hem=new T.Group();hem.position.y=-.28;coat.add(hem);
 sheet(hem,0,-.13,0,.46,.26,.025,'#816c80',null,'wall');
 sheet(hem,-.13,-.10,.020,.13,.10,.014,'#c4a57d',null,'wall');
 const pavers=['#c2b398','#b6a78c','#cdc0a4'];
 for(let row=0;row<5;row++)for(let col=0;col<9;col++){
  sheet(root,-half+(col+.5)*2*half/9,.009,-.19+row*.25,2*half/9-.008,.018,.243,pavers[(col+row*2)%3],null,'stone');
 }
 function pose(v){
  const a=Math.max(0,Math.min(1,v))*Math.PI/2;
  const stacked=1-Math.sin(a);
  for(const [i,g] of folds.entries()){
   g.rotation.x=a-Math.PI/2;g.position.y=stacked*(.045+i*.002);
  }
  for(const [i,{pivot,side,base,span,slope}] of roofs.entries()){
   const pitch=slope*Math.sin(a);
   pivot.rotation.x=side*pitch;
   pivot.position.set(0,stacked*(.105+i*.002)+base*Math.sin(a)+Math.sin(pitch)*span,-base*Math.cos(a));
  }
 }
 const tones={wood:'#ae826a',wall:'#9786ac',roof:'#b99a56',stone:'#a7a48c'};
 function structural(on){for(const [m,c,map,role] of inks){m.map=on?null:map;if(on)m.color.set(tones[role]);else m.color.copy(c);m.needsUpdate=true}}
 pose(1);return {root,pose,structural,blocks,opening,front,setCoatWind(gust,flutter){coat.rotation.x=-.12*gust;coat.rotation.z=flutter;hem.rotation.x=-.33*gust}};
}
