const town = (() => {
  const body=document.body, mini=window.xhs && window.xhs.miniTool;
  let left=0,top=0,scale=1,turned=false,frameWidth=0,width=0,height=0;
  let info=null,revision=0;
  function layout(){
    const w=window.innerWidth,h=window.innerHeight;
    const safe=info && info.safeArea;
    const buttons=info && Object.values(info.menuButtons || {});
    const css=getComputedStyle(document.documentElement);
    const inset=edge=>parseFloat(css.getPropertyValue('--safe-'+edge))||0;
    left=Math.max(inset('left'),safe?safe.left:0);
    top=Math.max(inset('top'),safe?safe.top:0);
    if(buttons)for(const rect of buttons)if(rect && rect.top<h/3 && rect.bottom>0)top=Math.max(top,rect.bottom+3);
    frameWidth=Math.max(1,w-left-Math.max(inset('right'),safe?w-safe.right:0));
    const frameHeight=Math.max(1,h-top-Math.max(inset('bottom'),safe?h-safe.bottom:0));
    turned=frameWidth<frameHeight;
    scale=Math.min(1,Math.min(frameWidth,frameHeight)/490);
    width=Math.max(frameWidth,frameHeight)/scale;height=Math.min(frameWidth,frameHeight)/scale;
    Object.assign(body.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px',
      transform:(turned?'translateX('+frameWidth+'px) rotate(90deg) ':'')+'scale('+scale+')'});
    body.style.setProperty('--vw',width/100+'px');body.style.setProperty('--vh',height/100+'px');
    window.dispatchEvent(new Event('village-layout'));
  }
  function resize(){
    const id=++revision;info=null;layout();
    if(mini && mini.getWindowInfo)Promise.resolve(mini.getWindowInfo()).then(result=>{
      if(revision===id && Math.abs(result.windowWidth-window.innerWidth)<3 && Math.abs(result.windowHeight-window.innerHeight)<3){info=result;layout()}
    }).catch(()=>{});
  }
  function x(e){return (turned?e.clientY-top:e.clientX-left)/scale}
  function y(e){return (turned?frameWidth-e.clientX+left:e.clientY-top)/scale}
  function rect(el){
    const r=el.getBoundingClientRect();
    const left=x({clientX:r.left,clientY:r.top}),top=y({clientX:turned?r.right:r.left,clientY:r.top});
    const width=(turned?r.height:r.width)/scale,height=(turned?r.width:r.height)/scale;
    return {left,top,width,height,right:left+width,bottom:top+height};
  }
  function bindStick(surface,begin,move){
    const ring=document.createElement('div'),knob=document.createElement('i');
    ring.className='floating-stick';if(surface.id==='world')ring.id='floating-stick';ring.hidden=true;ring.setAttribute('aria-hidden','true');ring.appendChild(knob);(surface.closest('dialog')||body).appendChild(ring);
    let id=null,timer,originX,originY,currentX,currentY;
    function release(){
      clearTimeout(timer);
      const captured=id;id=null;ring.hidden=true;move(0,0);
      if(captured!==null && surface.hasPointerCapture(captured))surface.releasePointerCapture(captured);
    }
    function update(){
      const dx=currentX-originX,dy=currentY-originY,length=Math.hypot(dx,dy);
      const factor=1/Math.max(30,length);
      knob.style.transform='translate('+dx*factor*27+'px,'+dy*factor*27+'px)';
      const speed=Math.min(1,Math.max(0,(length-5)/25));
      move(speed*dx/(length||1),-speed*dy/(length||1));
    }
    surface.addEventListener('pointerdown',e=>{
      if(e.target!==surface||id!==null||e.button!==0||!e.isPrimary||!begin())return;
      e.stopImmediatePropagation();e.preventDefault();id=e.pointerId;originX=currentX=x(e);originY=currentY=y(e);
      surface.setPointerCapture(id);
      timer=setTimeout(()=>{
        ring.style.left=originX+'px';ring.style.top=originY+'px';ring.hidden=false;update();
      },180);
    },true);
    surface.addEventListener('pointermove',e=>{
      if(e.pointerId!==id)return;
      currentX=x(e);currentY=y(e);if(!ring.hidden)update();
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(type,e=>{if(e.pointerId===id)release()});
    surface.addEventListener('contextmenu',e=>e.preventDefault());
    window.addEventListener('blur',release);window.addEventListener('resize',release);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
    document.addEventListener('pointerdown',e=>{if(id!==null&&e.target!==surface)release()},true);
    return release;
  }
  function craftStick(floor,canWalk,cancelWalk){
    const axes={x:0,z:0};
    const release=bindStick(floor,()=>{
      if(!canWalk())return false;
      cancelWalk();return true;
    },(right,forward)=>{axes.x=right;axes.z=-forward});
    floor.closest('dialog').addEventListener('close',release);
    axes.release=release;return axes;
  }
  // Keep modal content inside the rotated game viewport, including nested reading panels.
  for(const dialog of document.querySelectorAll('dialog')){
    const shade=document.createElement('div');shade.className='modal-shade';shade.hidden=true;dialog.before(shade);
    dialog.showModal=()=>{
      if(dialog.open)return;
      shade.hidden=false;shade.style.zIndex=String(1000+document.querySelectorAll('dialog[open]').length*2);
      dialog.style.zIndex=String(Number(shade.style.zIndex)+1);
      dialog.show();body.classList.add('with-modal');
      dialog.focus({preventScroll:true});dialog.scrollTop=0;
    };
    dialog.addEventListener('close',()=>{shade.hidden=!dialog.open;body.classList.toggle('with-modal',!!body.querySelector('dialog[open]'))});
  }
  document.addEventListener('click',e=>{if(e.target.closest('a[href]'))e.preventDefault()},true);
  const values=new Map(),storageKey='ningcun.preferences';let writes=Promise.resolve();
  const platformStore=mini && typeof mini.getStorage==='function' && typeof mini.setStorage==='function';
  function queueSave(remove=[]){
    const write=writes.then(async()=>{
      const next=new Map(values);
      for(const key of remove)next.delete(key);
      if(!platformStore)throw new Error('Platform storage unavailable');
      const result=await mini.setStorage({key:storageKey,data:JSON.stringify(Array.from(next))});
      if(!result||result.errMsg!=='setStorage:ok')throw new Error('Save not confirmed');
      for(const key of remove)values.delete(key);
    });
    writes=write.catch(()=>{});
    return write;
  }
  const storage={
    getItem:key=>values.has(key)?values.get(key):null,
    setItem(key,value){values.set(key,String(value));if(platformStore)queueSave()},
    removeItems(keys){return queueSave(keys)}
  };
  async function readProgress(){
    let saved;
    try{saved=await mini.getStorage({key:storageKey})}
    catch(error){
      // Some bridge versions reject reads of a missing key.
      if(typeof mini.getStorageInfo==='function'){
        const info=await mini.getStorageInfo();
        if(info && info.errMsg==='getStorageInfo:ok' && Array.isArray(info.keys) && !info.keys.includes(storageKey))return [];
      }
      throw error;
    }
    if(!saved||(saved.errMsg && saved.errMsg!=='getStorage:ok'))throw new Error('Read not confirmed');
    if(saved.data===null||saved.data==='')return [];
    const entries=JSON.parse(saved.data);
    if(!Array.isArray(entries)||!entries.every(entry=>Array.isArray(entry)&&entry.length===2&&entry.every(v=>typeof v==='string'))){
      throw new Error('Invalid village save');
    }
    return entries;
  }
  let loadAttempt=0,started=false;
  async function start(){
    if(started)return;
    document.getElementById('fold-range').defaultValue='85';
    document.getElementById('fold-limit').defaultValue='4';
    const status=document.getElementById('status');
    if(platformStore){
      const attempt=++loadAttempt;
      function offerRetry(message){
        if(attempt!==loadAttempt||started)return;
        const button=document.createElement('button');
        button.type='button';button.textContent='重新读取';button.onclick=start;
        status.textContent=message+' ';status.appendChild(button);
      }
      status.textContent='正在读取游村进度…';
      const slow=setTimeout(()=>offerRetry('还在读取游村进度…'),5000);
      try{
        const entries=await readProgress();
        if(attempt!==loadAttempt)return;
        for(const [key,value] of entries)values.set(key,value);
      }catch{
        offerRetry('未能读取游村进度。');
        return;
      }finally{clearTimeout(slow)}
    }
    started=true;status.textContent='正在展开纸景…';
    const script=document.createElement('script');script.src='./game.js';body.appendChild(script);
  }
  window.addEventListener('resize',resize);resize();
  return {get width(){return width},get height(){return height},x,y,rect,bindStick,craftStick,storage,start};
})();
