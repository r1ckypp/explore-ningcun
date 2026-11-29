import * as T from './three.module.js';

// A continuous print under the village. Coordinates here match the street and river on the village sheet.
export function countryside(){
  const group=new T.Group();
  let seed=30947;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const extent=160,scale=16;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=extent*scale;
  const ink=canvas.getContext('2d');
  ink.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
  ink.fillStyle='#b8b486';ink.fillRect(-80,-80,160,160);
  const plots=['#b3af77','#a7ad7d','#c8b77e','#acb383','#b8b883','#beb57d'];
  for(let z=-80;z<80;z+=5){
    for(let x=-85+random()*4;x<80;){
      const w=3+random()*7,margin=.14+random()*.19;
      const skew=v=>.5*Math.sin(v*.17+z*.03);
      const y=z+skew(x);
      if(Math.abs(x+w/2)>18+w/2||Math.abs(y+2.5)>16){
        ink.fillStyle=plots[Math.floor(random()*plots.length)];
        ink.beginPath();ink.moveTo(x+margin,y);ink.lineTo(x+w,z+skew(x+w));
        ink.lineTo(x+w-.3,z+4.8+skew(x+w));ink.lineTo(x+.15,y+4.8);ink.fill();
        ink.strokeStyle='#ede2a656';ink.lineWidth=.055;
        for(let row=.4;row<4.7;row+=.42){ink.beginPath();ink.moveTo(x+.45,y+row);ink.lineTo(x+w-.43,z+skew(x+w)+row);ink.stroke()}
      }
      x+=w;
    }
  }
  function ribbon(center,width,color){
    ink.beginPath();for(let x=-80;x<=80;x+=.25)ink.lineTo(x,center(x)-width(x));
    for(let x=80;x>=-80;x-=.25)ink.lineTo(x,center(x)+width(x));ink.closePath();ink.fillStyle=color;ink.fill();
  }
  const beyond=x=>Math.max(0,Math.abs(x)-18);
  const river=x=>10+.04*Math.sin(x*1.24)+.055*Math.sin(x*.64)+2.5*Math.sin(beyond(x)*.105);
  const bank=x=>1+.35*Math.sin(beyond(x)*.17);
  ribbon(river,x=>bank(x)+.14,'#ab9e76');ribbon(river,bank,'#71a8a1');
  ribbon(x=>2.45-2.2*Math.sin(beyond(x)*.14),x=>.65+.85*Math.exp(-beyond(x)*.16),'#cebb94');
  // Carry the northern lanes into narrow field paths at the foot of the hills.
  for(const [x,start] of [[-8,-13.6],[8,-12.3]]){
    const edges=[[],[]];
    for(let i=0;i<=36;i++){
      const t=i/36,z=start-t*10,mid=x+Math.sin(t*3)*t*3;
      const width=.8*(1-t)+.08;
      edges[0].push([mid-width,z]);edges[1].push([mid+width,z]);
    }
    ink.beginPath();for(const [u,v] of edges[0].concat(edges[1].reverse()))ink.lineTo(u,v);
    ink.closePath();ink.fillStyle='#cdbb94';ink.fill();
  }
  for(let i=0;i<65000;i++){
    const x=random()*160-80,z=random()*160-80;
    ink.fillStyle=i%2?'#665d3924':'#fff1c43b';ink.fillRect(x,z,.08+random()*.25,.05);
  }
  for(let i=0;i<2800;i++){
    const x=random()*160-80;ink.fillStyle='#d1dfc377';
    ink.fillRect(x,river(x)+(random()-.5)*bank(x)*1.85,.12+random()*.45,.035);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.repeat.set(5,5);map.anisotropy=4;
  const floor=new T.Mesh(new T.PlaneGeometry(extent*5,extent*5),new T.MeshLambertMaterial({map}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.015;floor.receiveShadow=true;group.add(floor);
  // Overlapping faceted ridges behind the northern fields.
  for(const [distance,height,color] of [[47,8,'#9cae9b'],[32,5,'#889d85'],[21,2.7,'#859371']]){
    const vertices=[],colors=[];
    let previous;
    for(let x=-135;x<=135;x+=2.5){
      const crest=height*(.85+.35*Math.sin(x*.16+distance)+.2*Math.sin(x*.31)+random()*.18);
      const toe=-distance+2*Math.sin(x*.26)+random()*.8;
      const row=[[x,-.04,toe],[x,crest*.56,toe-2-random()],[x,crest,toe-5-random()]];
      if(previous)for(let j=0;j<2;j++){
        for(const tri of [[previous[j],row[j],row[j+1]],[previous[j],row[j+1],previous[j+1]]]){
          const shade=new T.Color(color).multiplyScalar(.95+random()*.10);
          for(const point of tri){vertices.push(...point);colors.push(shade.r,shade.g,shade.b)}
        }
      }
      previous=row;
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.computeVertexNormals();
    group.add(new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  }
  return group;
}
