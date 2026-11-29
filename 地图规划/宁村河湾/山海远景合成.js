import {templeX,gateZ,templeScale} from './汤和庙院.js';

export const horizonShader=`
uniform sampler2D panorama;
uniform mat4 unproject;
uniform vec3 eye;
uniform float daylight,scenicSlope;
vec3 blendHorizon(vec3 c,vec2 uv,float rawDepth){
 // Project the distant painting onto a level reference plane. Terrain relief
 // still controls the dissolve, but cannot bend the sea horizon.
 vec4 ref=unproject*vec4(uv*2.-1.,0.,1.);
 vec3 ray=ref.xyz/ref.w-eye;
 vec2 plain=eye.xz-ray.xz*eye.y/ray.y;
 vec4 world=unproject*vec4(uv*2.-1.,rawDepth*2.-1.,1.);
 vec2 groundPoint=world.xz/world.w;
 float westGarden=1.-smoothstep(23.,112.,abs(groundPoint.x-${templeX}.));
 float gardenDepth=westGarden*(248.-(${gateZ-4840*templeScale}-9.));
 float farWash=1.-smoothstep(145.-gardenDepth,248.-gardenDepth,min(world.z/world.w,plain.y));
 if(farWash>.001){
  float north=plain.y+.174*(plain.x-584.);
  // Lift the painted hills away from the field along a continuous incline.
  float rise=max(0.,209.-north)*scenicSlope/(1.+scenicSlope*(ray.z+.174*ray.x)/ray.y);
  vec2 painted=plain+rise*ray.xz/ray.y;
  vec2 puv=vec2((painted.x+36.)/1450.,(209.-painted.y-.174*(painted.x-584.))/226.);
  farWash*=smoothstep(-.15,.26,puv.y);
  // Extend paper sky by folding only a small clear-sky patch at the top.
  if(puv.y>.94)puv.y=.94-.11*abs(fract((puv.y-.94)*4.545+.5)*2.-1.);
  if(puv.x<.02)puv.x=.02+.05*abs(fract((puv.x-.02)*10.+.5)*2.-1.);
  if(puv.x>.98)puv.x=.98-.05*abs(fract((puv.x-.98)*10.+.5)*2.-1.);
  c=mix(c,texture2D(panorama,clamp(puv,.001,.999)).rgb*mix(vec3(.18,.24,.36),vec3(1.),daylight),farWash);
 }
 return c;
}
`;
