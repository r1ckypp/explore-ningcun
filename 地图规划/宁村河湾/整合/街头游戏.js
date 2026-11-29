export function activity(i,content,award,leave,asset) {
 const isStage=i===1;
 const objects='street-art/objects/',art='street-art/';
 const section=document.createElement('section');section.className='activity';
 section.innerHTML='<small>宁村 · 七月十五</small><h2></h2><div class="vignette"></div><p role="status"></p><div class="controls"></div>';
 content.append(section);
 section.querySelector('h2').textContent=isStage?'今天开戏':'给龙队让条路';
 const scene=section.querySelector('.vignette'),line=section.querySelector('p'),controls=section.querySelector('.controls');
 const add=(file,cls,x,y,w)=>{const img=new Image();img.src=asset(file);img.alt='';img.className=cls;img.draggable=false;img.style.cssText='left:'+x+'%;bottom:'+y+'%;width:'+w+'%';scene.append(img);return img};
 function button(parent,label,cls,fn){const b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=fn;parent.append(b);return b}
 let finished=false;
 function complete(){if(finished||!section.isConnected)return;finished=true;award(i);button(controls,'回街上走走','',leave)}
 if(isStage){
  add(objects+'stage.png','stage-house',50,21,64);
  add(art+'visitor2.png','side-walker',42,12,5);
  const target=button(scene,'中门楼板位','slot',lay);
  const plank=button(scene,'楼板','plank',lay);
  line.textContent='把木板拖到中门，看看街坊怎样把这里变成戏台。也可以点木板铺设。';
  let dragging=false,startX=0,startY=0,suppressClick=false;
  plank.onclick=()=>{if(!suppressClick)lay();suppressClick=false};
  plank.onpointerdown=e=>{dragging=true;suppressClick=false;startX=e.clientX;startY=e.clientY;plank.setPointerCapture(e.pointerId)};
  plank.onpointermove=e=>{if(!dragging)return;const r=scene.getBoundingClientRect();plank.style.left=(e.clientX-r.left)/r.width*100+'%';plank.style.top=(e.clientY-r.top)/r.height*100+'%'};
  plank.onpointerup=e=>{dragging=false;suppressClick=Math.hypot(e.clientX-startX,e.clientY-startY)>6;const r=target.getBoundingClientRect();if(e.clientX>=r.left-15&&e.clientX<=r.right+15&&e.clientY>=r.top-20&&e.clientY<=r.bottom+20)lay();else{plank.style.left='';plank.style.top=''}};
  plank.onpointercancel=()=>{dragging=false;plank.style.left='';plank.style.top=''};
  function lay(){if(finished)return;scene.classList.add('laid');plank.hidden=true;target.disabled=true;target.textContent='';line.textContent='楼板铺齐，戏台就绪。中门让给戏台，两侧旁门仍能通行。';complete()}
 }else{
  scene.classList.add('bridge-market');
  add(objects+'shop.png','',83,40,28);add(objects+'bridge.png','',23,32,42);
  add(art+'locals/elder.png','',21,57,4);add(art+'locals/child.png','',25,57,2.8);
  add(objects+'cart.png','',86,29,15);add(art+'locals/vendor.png','',79,29,4.6);
  for(const [j,name] of ['phone','mother','child'].entries())add(art+'locals/'+name+'.png','spectator',55+j*5,20+j*2,j===2?3.5:5);
  const team=document.createElement('div');team.className='turn-team';scene.append(team);
  for(let j=0;j<9;j++){
   const pair=document.createElement('div');pair.className='pair';team.append(pair);
   const carrier=new Image(),lamp=new Image();carrier.alt=lamp.alt='';
   carrier.src=asset(art+'dancer'+j%4+'.png');lamp.src=asset(art+(j===0?'head':j===8?'tail':'segment')+'.png');pair.append(carrier,lamp);
  }
  const path=[[5,77],[36,70],[50,63],[57,53],[67,45],[99,44]];
  function pose(s){const k=Math.min(path.length-2,Math.floor(Math.max(0,s))),u=s<0?s:s-k;
   return path[k].map((v,i)=>v+(path[k+1][i]-v)*u)}
  function position(t){[...team.children].forEach((pair,j)=>{const [x,y]=pose(1.4+t*3.15-j*.23);pair.style.left=x+'%';pair.style.top=y+'%';pair.style.zIndex=Math.round(y);pair.firstChild.src=asset(art+'dancer'+(Math.floor(t*24+j)%4)+'.png')})}
  position(0);line.textContent='龙头要拐弯了。点一下街边的空地，请围观的人往旁边站。';
  const side=button(scene,'让到街边','kerb',()=>{
   side.disabled=true;scene.classList.add('cleared');line.textContent='龙头先转，后面的队员沿着同一个街角跟上。';
   const start=performance.now(),duration=matchMedia('(prefers-reduced-motion:reduce)').matches?1:3600;
   function advance(now){if(!section.isConnected)return;const t=Math.min(1,(now-start)/duration);position(t);if(t<1)requestAnimationFrame(advance);else complete()}
   requestAnimationFrame(advance);
  });
 }
}
