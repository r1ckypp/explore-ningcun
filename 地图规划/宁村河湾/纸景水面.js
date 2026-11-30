import * as T from '../../dist/three.module.js';

// Green is unused inside water; dry pixels keep their paving direction.
export function inkShoreDistance(texture){
 const c=texture.image,ctx=c.getContext('2d'),im=ctx.getImageData(0,0,c.width,c.height);
 const w=c.width,h=c.height,p=im.data,d=new Uint8Array(w*h);
 for(let i=0;i<d.length;i++)d[i]=p[4*i]>128?40:0;
 for(let y=1;y<h;y++)for(let x=1;x<w;x++){
  const i=y*w+x;if(d[i])d[i]=Math.min(d[i],d[i-1]+2,d[i-w]+2,d[i-w-1]+3);
 }
 for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){
  const i=y*w+x;if(!d[i])continue;
  if(x+1<w)d[i]=Math.min(d[i],d[i+1]+2);
  if(y+1<h)d[i]=Math.min(d[i],d[i+w]+2,x+1<w?d[i+w+1]+3:40);
  p[4*i+1]=Math.round(d[i]*255/40);
 }
 ctx.putImageData(im,0,0);texture.needsUpdate=true;
}

export const waterUniforms={
 mirrorActive:{value:0},waterTime:{value:0},riverMirror:{value:null},riverProjection:{value:new T.Matrix4()},waterDay:{value:1}
};
export const waterShader=`
uniform float waterTime,waterDay,mirrorActive;
uniform sampler2D riverMirror;
uniform mat4 riverProjection;
float waterSeed(vec2 cell){return fract(sin(dot(cell,vec2(127.1,311.7)))*43758.5453);}
vec2 paperWaves(vec2 p){
 return vec2(sin(p.y*1.35+p.x*.13+waterTime*.94)+.43*sin(p.y*2.5-p.x*.21-waterTime*.67),
  sin(p.x*.53+p.y*.71-waterTime*.82)+.34*cos(p.y*1.83+waterTime));
}
float inkDash(vec2 p,float bridge){
 vec2 grid=vec2(p.x/9.,p.y/2.8);
 grid.x+=floor(grid.y)*.47;
 vec2 cell=floor(grid);
 float seed=waterSeed(cell);
 vec2 q=fract(grid)-vec2(.5+.17*sin(seed*56.+waterTime*.36),.5+.19*cos(seed*32.+waterTime*.45));
 float shape=abs(q.x)/((.12+.19*seed)*(1.+bridge*.20))+abs(q.y+.028*sin(q.x*11.+seed*19.))/mix(.063,.12,bridge);
 return (1.-smoothstep(.75,1.+min(.75,fwidth(shape)),shape))*smoothstep(.66,.88,seed)*(.65+.35*sin(waterTime*.72+seed*94.));
}
vec3 paperWater(vec3 under,vec2 p,float shore){
 vec2 wave=paperWaves(p);
 float fibre=dot(under,vec3(.21,.72,.07));
 float depth=smoothstep(.04,.92,shore+.04*wave.x);
 vec3 ink=mix(vec3(.31,.55,.43),vec3(.048,.34,.29),depth)*(.87+.27*clamp(fibre,0.,1.));
 ink*=.96+.04*sin(.31*p.y+wave.x*.8)+.025*cos(.17*p.x-.11*p.y);
 float rim=1.-smoothstep(.06,.17,shore+.025*wave.y);
 return mix(ink,vec3(.83,.81,.58),rim*.91);
}
vec3 waterFinish(vec3 lit,vec2 p,float coverage,float shore,float level){
 vec4 projected=riverProjection*vec4(p.x,level,p.y,1.);
 vec2 wave=paperWaves(p);
 float bridge=1.-smoothstep(28.,56.,length((p-vec2(610.,437.))*vec2(1.15,.76)));
 wave.x+=bridge*.52*sin(p.y*.72+.7*sin(p.x*.32)+waterTime*.91);
 vec2 uv=projected.xy/max(projected.w,.001)*.5+.5+wave*mix(vec2(.0065,.0024),vec2(.0125,.0034),bridge);
 vec4 reflected=texture2D(riverMirror,clamp(uv,.001,.999));
 float inside=step(0.,projected.w)*step(0.,min(uv.x,uv.y))*step(max(uv.x,uv.y),1.);
 float mirror=mirrorActive*coverage*smoothstep(.08,.37,shore)*inside;
 lit=mix(lit,reflected.rgb/max(.015,reflected.a)*vec3(.63,.80,.71),.72*mirror*reflected.a);
 float glint=inkDash(p,bridge)*coverage*smoothstep(.08,.3,shore);
 return mix(lit,lit*1.09+vec3(.48,.50,.36)*(1.+bridge*.76)*mix(.1,1.,waterDay),glint*.86);
}`;

export function riverReflection(renderer,scene,camera,terrain){
 const target=new T.WebGLRenderTarget(1,1,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType});
 const mirror=new T.PerspectiveCamera(),up=new T.Vector3(),forward=new T.Vector3();
 const clip=new T.Plane(),plane4=new T.Vector4(),corner=new T.Vector4(),savedColor=new T.Color();
 const size=new T.Vector2(),bounds=new T.Sphere(),omitted=[];
 let last=-Infinity,fadeIn=false;
 // Only the low-resolution reflection drops details that cover a few texels.
 function omitFineDetails(){
  const focalPixels=target.height*mirror.projectionMatrix.elements[5]*.5;
  scene.traverseVisible(mesh=>{
   if(!mesh.isMesh||mesh.children.length||mesh.isSkinnedMesh||!mesh.frustumCulled)return;
   const owner=mesh.isInstancedMesh?mesh:mesh.geometry;
   if(!owner.boundingSphere)owner.computeBoundingSphere();
   bounds.copy(owner.boundingSphere).applyMatrix4(mesh.matrixWorld);
   bounds.center.applyMatrix4(mirror.matrixWorldInverse);
   const nearest=-bounds.center.z-bounds.radius;
   if(nearest>0&&2*bounds.radius*focalPixels<3*nearest){
    mesh.visible=false;omitted.push(mesh);
   }
  });
 }
 return function update(now,level,visible,reduced,day,overview=false,gain=1){
  waterUniforms.waterTime.value=reduced?0:now*.001;waterUniforms.waterDay.value=day;
  if(visible&&gain===0){
   fadeIn=!waterUniforms.riverMirror.value;
   waterUniforms.mirrorActive.value=fadeIn?0:1;return;
  }
  waterUniforms.mirrorActive.value=visible?(fadeIn?gain:1):0;
  if(!visible){waterUniforms.riverMirror.value=null;last=-Infinity;return}
  if(now-last<42)return;
  last=now;renderer.getDrawingBufferSize(size);
  const scale=Math.min(.45,720/size.x);
  target.setSize(Math.max(1,Math.round(size.x*scale)),Math.max(1,Math.round(size.y*scale)));
  mirror.position.copy(camera.position);mirror.position.y=2*level-camera.position.y;
  camera.getWorldDirection(forward);forward.y*=-1;
  up.set(0,1,0).applyQuaternion(camera.quaternion);up.y*=-1;
  mirror.up.copy(up);mirror.lookAt(forward.add(mirror.position));mirror.updateMatrixWorld();
  mirror.layers.mask=camera.layers.mask;
  mirror.projectionMatrix.copy(camera.projectionMatrix);
  const m=mirror.projectionMatrix.elements;m[8]*=-1;m[12]*=-1;
  waterUniforms.riverProjection.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  clip.set(up.set(0,1,0),-level-.035).applyMatrix4(mirror.matrixWorldInverse);
  plane4.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant);
  corner.set((Math.sign(plane4.x)+m[8])/m[0],(Math.sign(plane4.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
  plane4.multiplyScalar(2/plane4.dot(corner));
  m[2]=plane4.x;m[6]=plane4.y;m[10]=plane4.z+1;m[14]=plane4.w;
  mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
  const background=scene.background,oldTarget=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
  const pending=renderer.shadowMap.needsUpdate,auto=renderer.shadowMap.autoUpdate,shown=terrain.visible;
  renderer.getClearColor(savedColor);
  try{
   terrain.visible=false;scene.background=null;renderer.setClearColor(0,0);
   waterUniforms.riverMirror.value=null;
   renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
   if(overview)omitFineDetails();
   renderer.setRenderTarget(target);renderer.render(scene,mirror);
  }finally{
   for(const mesh of omitted)mesh.visible=true;
   omitted.length=0;
   renderer.setRenderTarget(oldTarget);renderer.setClearColor(savedColor,alpha);
   scene.background=background;terrain.visible=shown;
   renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=pending;
  }
  waterUniforms.riverMirror.value=target.texture;
 };
}
