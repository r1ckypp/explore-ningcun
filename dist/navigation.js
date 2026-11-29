// Positions use half-metre cells for walking directions and click-to-walk.
const spacing=.4;
export function navigatorFor(blocks) {
  const inside=(x,z)=>Math.abs(x)<17.4 && Math.abs(z)<13.4 &&
    !(z>8.75 && z<11.25 && Math.abs(x+4)>.60) &&
    !blocks.some(b=>Math.abs(x-b.x)<b.w/2+.12 && Math.abs(z-b.z)<b.d/2+.12);
  function path(from,to) {
    const cell=p=>[Math.round(p.x/spacing),Math.round(p.z/spacing)];
    const start=cell(from),goal=cell(to),key=([x,z])=>x+','+z;
    const score=([x,z])=>Math.hypot(x-goal[0],z-goal[1]);
    const open=[{p:start,g:0,f:score(start)}],prev=new Map(),cost=new Map([[key(start),0]]);
    let best=start;
    const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    for(let n=0;open.length && n<5700;n++){
      open.sort((a,b)=>b.f-a.f);
      const {p,g}=open.pop();if(cost.get(key(p))!==g)continue;
      if(score(p)<score(best))best=p;
      if(score(best)===0)break;
      for(const [dx,dz] of dirs){
        const next=[p[0]+dx,p[1]+dz],x=next[0]*spacing,z=next[1]*spacing;
        // Some lantern posts fit between two cell centres. Test the actual edge as well.
        const midX=(p[0]*spacing+x)/2,midZ=(p[1]*spacing+z)/2;
        if(!inside(midX,midZ)||!inside(x,z) || dx&&dz&&(!inside(x,p[1]*spacing)||!inside(p[0]*spacing,z)))continue;
        const k=key(next),ng=g+Math.hypot(dx,dz);
        if(ng>=(cost.get(k)??Infinity))continue;
        cost.set(k,ng);prev.set(k,p);open.push({p:next,g:ng,f:ng+score(next)});
      }
    }
    const result=[];let pt=best;
    while(prev.has(key(pt))){result.push({x:pt[0]*spacing,z:pt[1]*spacing});pt=prev.get(key(pt))}
    return result.reverse();
  }
  return {inside,path};
}
