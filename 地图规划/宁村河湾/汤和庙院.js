import * as T from '../../dist/three.module.js';
import {buildTemple} from './立体书/汤和庙台门/全院纸模.js';

export const templeX=466,gateZ=413,templeScale=.046;
const north=gateZ-4838*templeScale,south=gateZ+545*templeScale,half=427*templeScale;
export function templeMargin(x,z){
 return Math.hypot(Math.max(0,Math.abs(x-templeX)-half),Math.max(0,north-z,z-south));
}
export function inTempleLot(x,z,rx=0,rz=rx){
 return Math.abs(x-templeX)<half+rx && z+rz>north && z-rz<south;
}
// Sample the assembled paper architecture once, before the fixed parts are batched.
// The fine local grid keeps side doors walkable even when the roof folds over them.
const pitch=5,columns=200;
const solid=new Uint8Array(columns*1120),floor=new Float32Array(solid.length);
const col=x=>Math.floor((x+500)/pitch),row=z=>Math.floor((z+5000)/pitch);
function sample(grid,x,z){
 if(!inTempleLot(x,z))return 0;
 return grid[row((z-gateZ)/templeScale)*columns+col((x-templeX)/templeScale)]||0;
}
export const stageZ=gateZ-1085*templeScale;
let deckClosed=false;
export const onStagePassage=(x,z)=>Math.abs(x-templeX)<80*templeScale+.48&&Math.abs(z-stageZ)<145*templeScale+.48;
export const templeBlocked=(x,z)=>Boolean(sample(solid,x,z))||(deckClosed&&onStagePassage(x,z));
export const templeRise=(x,z)=>inTempleLot(x,z)?sample(floor,x,z)*templeScale+.085:0;

export function placeTemple(scene,height,scenery,folds){
 const box=new T.Box3();
 const {root,joints,roofs,stageDeck}=buildTemple(true,mesh=>{
  if(mesh.parent.userData.templePillar||mesh.userData.gardenTree)return;
  if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
  box.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
  const {min,max}=box;
  const well=Math.abs((min.z+max.z)/2+3110)<50 && max.y>28 && max.y<33;
  const obstacle=(max.y>=64 && min.y<108)||well;
  if(!obstacle && (min.y>58 || max.y>61 || !mesh.geometry.isBufferGeometry))return;
  const margin=obstacle?3:0;
  const left=Math.max(0,col(min.x-margin)),right=Math.min(columns-1,col(max.x+margin));
  for(let r=Math.max(0,row(min.z-margin));r<=Math.min(1119,row(max.z+margin));r++){
   for(let c=left;c<=right;c++){
    const i=r*columns+c;
    if(obstacle)solid[i]=1;
    else if(mesh.geometry.type==='BoxGeometry')floor[i]=Math.max(floor[i],max.y);
   }
  }
 });
 root.scale.setScalar(templeScale);
 root.position.set(templeX,height(templeX,gateZ,false)+.08,gateZ);scene.add(root);
 for(const roof of roofs){
  roof.userData.cutawayRoof=true;scenery.push(roof);
 }
 root.traverse(node=>{if(node.userData.templePillar)scenery.push(node)});
 for(const joint of joints){
  const z=gateZ+joint.z*templeScale;
  folds.push({anchor:new T.Vector3(templeX,root.position.y+5,z),duration:2.4,
   anticipate:(x,z)=>Math.abs(x-templeX)<half+2 && z<=south+14 && z>=north,
   pose(progress){for(const move of joint.moves)move.apply(progress)}});
 }
 return (progress,bow)=>{deckClosed=progress>0;stageDeck(progress,bow)};
}
