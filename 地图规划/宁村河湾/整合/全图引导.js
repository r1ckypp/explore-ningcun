const steps=[
 ['#map','全图与人物视角','现在看到的是整个宁村。点「回到人物」或按 Esc 接着走，想再看村子时，点同一处的「全图」。'],
 ['#open-fair','逛庙会','从这里可以直接看龙灯、编福灯，或挑一门街头手艺试试。'],
 ['#craft-menu summary','游览路线','选一个想去的地方，人物会沿街走过去。'],
 ['#open-about','关于','在这里可以读到宁村纸景的创作背景和素材出处。'],
 ['#place','村里的时间','点这里选择时刻。想看灯火，就选「夜间」，再点「调到此刻」。'],
 ['.village-tools','随身工具','这里可以开关声音、翻看背包里的纪念物，也可以打开设置。']
];

export function mapGuide(memory){
 const guide=document.getElementById('map-guide'),card=guide.querySelector('.guide-card');
 const windowBox=guide.querySelector('.guide-window'),next=guide.querySelector('#guide-next');
 let index=0;
 function place(){
  if(!guide.open)return;
  const target=document.querySelector(steps[index][0]);
  const rect=typeof NINGCUN_TOUCH==='undefined'?target.getBoundingClientRect():NINGCUN_TOUCH.rect(target);
  Object.assign(windowBox.style,{left:rect.left-3+'px',top:rect.top-3+'px',width:rect.width+6+'px',height:rect.height+6+'px'});
  const left=Math.max(12,Math.min(rect.right-card.offsetWidth,guide.clientWidth-card.offsetWidth-12));
  const below=rect.bottom+12;
  card.style.left=left+'px';
  card.style.top=(below+card.offsetHeight<=guide.clientHeight-8?below:Math.max(8,rect.top-card.offsetHeight-12))+'px';
 }
 function show(){
  const [,title,copy]=steps[index];
  guide.querySelector('#guide-count').textContent=(index+1)+' / '+steps.length;
  guide.querySelector('#guide-title').textContent=title;
  guide.querySelector('#guide-copy').textContent=copy;
  next.textContent=index===steps.length-1?'开始逛村':'下一步';place();
 }
 next.onclick=()=>{if(index===steps.length-1)guide.close();else{index++;show()}};
 guide.querySelector('#guide-skip').onclick=()=>guide.close();
 guide.onclose=()=>{memory.remember('guide.map.seen');document.getElementById('map').focus()};
 window.addEventListener(typeof NINGCUN_TOUCH==='undefined'?'resize':'village-layout',place);
 return (replay=false)=>{if(!guide.open&&(replay||!memory.matches(['guide.map.seen']))){index=0;guide.showModal();show();next.focus()}};
}
