import * as T from './three.module.js';

const WIDTH = 36;
const DEPTH = 28;
const SCALE = 72;

const roadRibbons=[
  [0,2.45,36,1.5,false,0],
  [-8,-1,25.7,.82,true,.7],
  [8,-.5,24,.84,true,2],
  [.1,-3.48,8.7,4.15,true,.7],
  [-4,6.7,8.4,.74,true,1.6],
  [-2,6.35,11.4,.58,false,.7],
  [9,-6.9,12.5,.68,false,1.4],
];
// The printed road edges wander by at most .265 from their nominal width.
export function offRoad(x,z,radius){
 return roadRibbons.every(([cx,cz,length,width,vertical])=>{
  const along=vertical?z-cz:x-cx,across=vertical?x-cx:z-cz;
  return Math.abs(along)>length/2+radius || Math.abs(across)>width+.265+radius;
 });
}

function randomSource(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function drawSheet() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * SCALE;
  canvas.height = DEPTH * SCALE;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(SCALE, 0, 0, SCALE, canvas.width / 2, canvas.height / 2);
  const random = randomSource(748129);
  const between = (low, high) => low + random() * (high - low);
  const pick = list => list[Math.floor(random() * list.length)];
  function poly(points, color) {
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function line(points, color, width) {
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function oval(x, y, rx, ry, angle, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function blade(x, z, size, color) {
    poly([[x,z],[x-size*.45,z-size*.75],[x-size*.12,z-size*.55],[x+.03,z-size*.08],[x+size*.29,z-size],[x+size*.35,z-size*.76],[x+size*.1,z]], color);
  }
  ctx.fillStyle = '#b8b486';
  ctx.fillRect(-18,-14,36,28);
  for (let i=0; i<1650; i++) {
    const x=between(-18,18), z=between(-14,14), r=between(.18,1.15);
    const wash=ctx.createRadialGradient(x,z,0,x,z,r);
    wash.addColorStop(0,pick(['#b58e4622','#dde1a833','#71815225','#f3d69834']));
    wash.addColorStop(1,'#eeeeaa00');
    ctx.fillStyle=wash;
    ctx.fillRect(x-r,z-r,2*r,2*r);
  }
  for (let i=0; i<3200; i++) {
    const x=between(-18,18), z=between(-14,14);
    blade(x,z,between(.035,.13),pick(['#676c4433','#eff0b66b','#86854d46']));
    if (random()>.6) blade(x+.09,z+.02,.055,'#77734444');
  }

  // The irregular surface of the warm paper remains visible between vegetable beds.
  function garden(x,z,w,h) {
    poly([[x,z],[x+w,z-.05],[x+w+.04,z+h],[x-.03,z+h+.02]],'#a59260');
    for (let row=z+.15; row<z+h; row+=.27) {
      line([[x+.06,row+.035],[x+w-.07,row]],'#866e50',.025);
      for(let xx=x+.15;xx<x+w-.1;xx+=.25) {
        const yy=row+between(-.04,.04);
        oval(xx,yy,.12,.058,-.45,pick(['#9da067','#99a570','#96a368']));
        line([[xx-.075,yy+.038],[xx+.07,yy-.035]],'#c7c78d',.018);
      }
    }
  }
  for (const [x,z,w,h] of [[-16,-10,2.9,2.4],[-12.8,-10,1.7,2.4],[10,-11,2.4,1.8],[12.7,-11,2,1.8],[-16.8,6.3,2.5,1.4],[11.5,6.1,2.1,1.7],[13.9,6.1,2.8,1.7]]) garden(x,z,w,h);

  // All the connected stone and clay paths share one cut-paper silhouette.
  const roads = new Path2D();
  function ribbon(cx,cz,length,halfWidth,vertical,phase) {
    const edges=[[],[]];
    const steps=Math.ceil(length/.42);
    for(let i=0;i<=steps;i++) {
      const t=i/steps, u=length*(t-.5);
      const drift=.11*Math.sin(t*11+phase)+.055*Math.sin(t*34+phase);
      for(let k=0;k<2;k++){
        const v=(k?1:-1)*(halfWidth + .10*Math.sin(t*24+k*2+phase))+drift;
        edges[k].push(vertical ? [cx+v,cz+u]:[cx+u,cz+v]);
      }
    }
    // Clockwise winding remains consistent in both orientations.
    const ring=[...edges[0],...edges[1].reverse()];
    if(vertical) ring.reverse();
    ring.forEach(([x,z],i)=>i?roads.lineTo(x,z):roads.moveTo(x,z));
    roads.closePath();
  }
  for(const args of roadRibbons)ribbon(...args);
  ctx.fillStyle='#ccb481';ctx.fill(roads);
  ctx.save();ctx.clip(roads);
  ctx.fillStyle='#dac49c';ctx.fillRect(-18,-14,36,28);
  for(let i=0;i<1750;i++) {
    oval(between(-18,18),between(-14,14),between(.1,.9),between(.08,.38),between(-.2,.2),pick(['#bea06e0b','#fbdfa61a','#9a8b6c0e']));
  }
  // Sparse broken strokes leave passages of unprinted deckle between stone impressions.
  const stoneTints=['#c6b597','#d4c3a3','#c2b197','#d5c5a6','#ceba99','#c5b496','#c5b5a0'];
  function paver(x,z,w,h) {
    const j=()=>between(-.026,.026);
    const points=[[x+.07,z+j()],[x+w-.05,z+.015+j()],[x+w,z+.07+j()],[x+w-.012,z+h-.053],[x+w-.065,z+h],[x+.04,z+h+j()],[x,z+h-.055],[x+.013,z+.07]];
    poly(points,pick(stoneTints));
    if(random()>.35) line(points.slice(2,6),'#87795c5f',.016);
    if(random()>.46) line(points.slice(0,2),'#f3ddb3ba',.020);
    if(random()>.86) line([[x+w*.22,z],[x+w*.25,z+.05],[x+w*.21,z+h*.46]],'#88755d54',.014);
  }
  function pavedArea(x0,z0,w,h,stepY,spacing,skip) {
    let row=0;
    for(let z=z0; z<z0+h; z+=stepY,row++) {
      let x=x0-(row%2)*spacing*.39;
      while(x<x0+w) {
        const len=spacing*between(.78,1.25);
        if(random()>skip) paver(x+.012,z+.02,len-.035,stepY-.027);
        x+=len;
      }
    }
  }
  pavedArea(-18,1.06,36,2.88,.36,.79,.12);
  pavedArea(-4.13,-7.6,8.1,8.72,.52,.96,.19);
  for (const x of [-8,8]) pavedArea(x-.67,-13,1.35,14.02,.41,.66,.23);
  ctx.restore();

  function streamZ(x) { return .04*Math.sin(x*1.24)+.055*Math.sin(x*.64); }
  function bank(z,offset) {
    const a=[];
    for(let i=0;i<=180;i++) {
      const x=-18+i*.2;
      a.push([x,z+streamZ(x)+offset+.012*Math.sin(x*8)]);
    }
    return a;
  }
  poly([...bank(8.96,-.09),...bank(11.04,.11).reverse()],'#b09a70');
  poly([...bank(9,0),...bank(11,0).reverse()],'#71a8a1');
  line(bank(9,.048),'#3d7370',.09);
  line(bank(9,.15),'#86b3a6',.035);
  line(bank(11,-.06),'#bfd1b9',.05);
  for(let i=0;i<1200;i++) {
    const x=between(-18,18), z=between(9.15,10.88)+streamZ(x), l=between(.04,.46);
    line([[x,z],[x+l*.46,z+.013],[x+l,z-.006]],pick(['#d3dcc28a','#437f8057','#8bb1a9','#57959760']),between(.011,.025));
  }
  // Split stone blocks and a few folded reeds set the scale of the river.
  for(const z of [8.91,11.09]) {
    for(let x=-18;x<18;) {
      const w=between(.33,.76), top=z+streamZ(x);
      poly([[x,top-.059],[x+w-.03,top-.07],[x+w,top+.041],[x+.04,top+.065]],pick(['#ac9e82','#d4c7a4','#b6ab91','#b8ad8b']));
      line([[x+.02,top+.048],[x+w-.04,top+.04]],'#887c677a',.015);
      x+=w;
    }
  }
  for(let i=0;i<82;i++) {
    const x=between(-17.8,17.8),z=random()>.5?8.84:11.23;
    if (Math.abs(x+4)<1.2) continue;
    blade(x,z+streamZ(x),between(.12,.28),pick(['#647b59','#81864a','#8b9658']));
  }
  // The fibres run across ink and stock alike, like printing through a coarse paper tooth.
  ctx.lineCap='round';
  for(let i=0;i<22500;i++) {
    const x=between(-18,18),z=between(-14,14),l=between(.017,.14),v=between(-.05,.05);
    line([[x,z],[x+l*.55,z+v*.38],[x+l,z+v]],random()<.56?'#fff2cf4b':'#66543822',between(.006,.014));
  }
  // A repeatable single-pixel grain gives both the river and stone a dry, fibrous surface.
  const grain=document.createElement('canvas');
  grain.width=grain.height=192;
  const g=grain.getContext('2d'),pixels=g.createImageData(192,192);
  for(let i=0;i<pixels.data.length;i+=4) {
    const gray= random()<.5 ? 255 : 34;
    pixels.data[i]=gray; pixels.data[i+1]=gray; pixels.data[i+2]=gray;
    pixels.data[i+3]=Math.floor(random()*33);
  }
  g.putImageData(pixels,0,0);
  ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle=ctx.createPattern(grain,'repeat');
  ctx.fillRect(0,0,canvas.width,canvas.height);
  // Feather the printed sheet into the surrounding meadows.
  ctx.globalCompositeOperation='destination-in';
  for(const horizontal of [true,false]){
    const extent=horizontal?canvas.width:canvas.height;
    const fade=ctx.createLinearGradient(0,0,horizontal?extent:0,horizontal?0:extent);
    const margin=.75*SCALE/extent;
    for(const [at,alpha] of [[0,0],[margin,1],[1-margin,1],[1,0]])fade.addColorStop(at,'rgba(0,0,0,'+alpha+')');
    ctx.fillStyle=fade;ctx.fillRect(0,0,canvas.width,canvas.height);
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  return texture;
}

export function groundHeight(x,z) {
  if(Math.abs(x+4)>.9 || Math.abs(z-10)>1.5) return 0;
  const t=(z-10)/1.5;
  return .36*(1-t*t);
}

// Merge the planar sides of the footbridge into a single dry-ink mesh.
export function footbridge() {
  const positions=[], colors=[];
  function face(a,b,c,d,hex) {
    const color=new T.Color(hex);
    for (const p of [a,b,d,b,c,d]) {
      positions.push(...p);colors.push(color.r,color.g,color.b);
    }
  }
  const left=-4.88,right=-3.12, count=15;
  const height=z=>groundHeight(-4,z);
  for(let i=0;i<count;i++) {
    const z=8.5+3*i/count,n=z+3/count;
    const y=height(z)+.006, yn=height(n)+.006;
    const shade=['#c9b595','#c0ac90','#d0bea1','#bca98d','#cabb9d'][i%5];
    face([left,y,z],[left,yn,n-.011],[right,yn,n-.011],[right,y,z],shade);
    face([left,yn,n-.011],[left,yn,n],[right,yn,n],[right,yn,n-.011],'#846e56');
    for(const [x,inside] of [[left,left+.09],[right,right-.09]]) {
      face([x,y-.15,z],[x,y+.12,z],[x,yn+.12,n],[x,yn-.15,n],i%2?'#b7a386':'#ac967b');
      face([inside,y+.12,z],[inside,yn+.12,n],[x,yn+.12,n],[x,y+.12,z],'#dfcfad');
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}

export function ground() {
  const group=new T.Group();
  const plane=new T.Mesh(new T.PlaneGeometry(WIDTH,DEPTH), new T.MeshLambertMaterial({map:drawSheet(),transparent:true,alphaTest:.01}));
  plane.rotation.x=-Math.PI/2;
  plane.receiveShadow=true;
  group.add(plane,footbridge());
  return group;
}
