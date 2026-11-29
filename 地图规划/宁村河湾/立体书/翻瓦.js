import * as T from '../../../dist/three.module.js';

const tileStock=new Map();
export function addTileCourses(roof,width,roofLength,frontPitch,tileInk){
 const courses=3,columns=Math.max(8,Math.round(width/.0946)),pitch=roofLength/courses,unit=width/columns;
 const key=width+','+roofLength;
  function tileGeometry(){
   const vertices=[],uvs=[],indices=[];
   const profile=[[0,.004],[.20,0],[.61,.001],[.73,.007],[.78,.020],[.86,.026],[.94,.018],[1,.005]];
   for(const [i,[u,z]] of profile.entries()){
    const x=(u-.5)*(unit-.002),lip=pitch+.013+.004*Math.sin(Math.PI*u);
    vertices.push(x,0,z,x,-lip,z+.006,x,-lip,z-.001);
    uvs.push(u,1,u,.015,u,0);
    if(i===0)continue;
    const n=i*3;
    indices.push(n-3,n-2,n,n,n-2,n+1,n-2,n-1,n+1,n+1,n-1,n+2);
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
   return geo;
  }
 if(!tileStock.has(key))tileStock.set(key,tileGeometry());
 const tileShape=tileStock.get(key),tileRows=[];
   for(let row=0;row<courses;row++){
    const seam=new T.Group();seam.position.set(0,(row+1)*pitch,.010+row*.002);roof.add(seam);seam.name='瓦垄折边';
    const tiles=new T.InstancedMesh(tileShape,tileInk,columns);
    for(let col=0;col<columns;col++){
     const x=(col+.5)*unit-width/2;
     tiles.setMatrixAt(col,new T.Matrix4().makeTranslation(x,0,0));
     tiles.setColorAt(col,new T.Color().setHSL(.55,.035,.47+((col*13+row*5)%9)*.012,T.SRGBColorSpace));
    }
    tiles.computeBoundingBox();tiles.castShadow=tiles.receiveShadow=true;seam.add(tiles);
    tileRows.push({seam,row,tiles,wasTurning:false});
   }
   if(frontPitch){
    const ridge=new T.Mesh(new T.CylinderGeometry(.030,.030,width+.015,8),new T.MeshLambertMaterial({color:'#777b78'}));
    ridge.rotation.z=Math.PI/2;ridge.position.set(0,roofLength,.012);ridge.castShadow=true;roof.add(ridge);
   }
   const localTile=new T.Matrix4();
 function pulse(v,start,peak,end){return T.MathUtils.smoothstep(v,start,peak)*(1-T.MathUtils.smoothstep(v,peak,end))}
 return value=>{
   for(const course of tileRows){
    const {seam,row,tiles}=course;
    const start=.54+row*.12;
    seam.rotation.x=-.70*pulse(value,start,start+.085,start+.20);
    const turning=value>start&&value<start+.193;
    if(!turning&&!course.wasTurning)continue;
    course.wasTurning=turning;
    for(let col=0;col<columns;col++){
     const at=start+.033*col/(columns-1);
     localTile.makeRotationX(-.16*pulse(value,at,at+.07,at+.16));
     localTile.setPosition((col+.5-columns/2)*unit,0,0);tiles.setMatrixAt(col,localTile);
    }
    tiles.instanceMatrix.needsUpdate=true;
   }
 };
}
