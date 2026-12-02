const inscriptions=[
 ['bearer.promise','阿姐，你举的中间那一节，我在街边看清了。'],
 ['filmer.met','这回，举灯的人也都在画里。'],
 ['keeper.patch','想起阿婆那张小照片，我也低下头，在人群里慢慢认人。'],
 ['street','最后一个「平」字站稳了。七月十五，我也在街边看过这场龙灯。']
];
const items={
 photo:{name:'散场前的合影',giver:'七月十五 · 庙前街'},
 ribbon:{name:'练灯的红绸结',giver:'龙队阿姐',art:'ribbon',story:'绸边已经磨软了。阿姐说，刚合练时，她总忍不住追前面那节，回头看手机才发现，整个字被她挤瘦了。她把备用的小绸结递给你，让你站到街边，替阵里的人看一眼。'},
 portrait:{name:'阿婆的小照片',giver:'照片阿婆',art:'portrait',story:'阿婆多洗了一张照片。拍照前她翻过箱子，最后还是穿了那件买菜的衣裳。左边口袋的补丁，在相纸上只剩指甲盖那么大。她说，孙女隔着半条街就是靠它认出自己的。'},
 frame:{name:'纸取景框',giver:'拍灯人',art:'frame',story:'背面写着“再退半步”。拍灯人头一次追龙，把龙眼睛拍得很清楚，举灯的人却全出了画。现在他先举起这只小纸框，等龙头、执杆的手和街边的人一起进来，才拿出手机。'}
};
export function keepsakeBag(memory,onOpen,onClose,asset=path=>path){
 const dialog=document.getElementById('bag'),button=document.getElementById('open-bag');
 const shelf=dialog.querySelector('.bag-shelf'),detail=dialog.querySelector('.bag-detail'),empty=dialog.querySelector('.bag-empty');
 function photoStory(){
  let entry=inscriptions.find(([key])=>memory.matches(['photo.caption.'+key]));
  if(!entry){
   entry=inscriptions.find(([key])=>memory.matches([key]))??inscriptions.at(-1);
   memory.remember('photo.caption.'+entry[0]);
  }
  return entry[1];
 }
 if(memory.matches(['dragon.finished']))photoStory();
 const itemImage=id=>id==='photo'?document.querySelector('#celebration img').src:asset('./keepsakes/'+items[id].art+'.svg');
 const owns=id=>memory.matches([id==='photo'?'dragon.finished':'gift.'+id]);
 function showItem(id){
  const item=items[id];detail.hidden=false;detail.querySelector('img').src=itemImage(id);
  detail.querySelector('h3').textContent=item.name;detail.querySelector('small').textContent=id==='photo'?item.giver:item.giver+' 赠';detail.querySelector('p').textContent=id==='photo'?photoStory():item.story;
  if(id==='ribbon'&&memory.matches(['bearer.promise'])){
   const errand=memory.matches(['dialogue.read.bearer.report'])?'已经把认出的字告诉街口的阿姐了。':memory.matches(['dragon.finished'])?'散场了，回十字街口把认出的字告诉阿姐。':'去汤和庙前广场，点「看龙灯拼字」，替阿姐认一认龙队摆的字。';
   detail.querySelector('p').textContent=errand+' '+item.story;
  }
  detail.querySelector('h3').focus();shelf.hidden=true;
 }
 function list(){
  detail.hidden=true;shelf.hidden=false;shelf.replaceChildren();
  const owned=Object.keys(items).filter(owns);empty.hidden=owned.length>0;
  for(const id of owned){const item=items[id],b=document.createElement('button'),img=new Image();
   img.src=itemImage(id);img.alt='';b.append(img,document.createTextNode(item.name));b.onclick=()=>showItem(id);shelf.append(b)}
 }
 button.onclick=()=>{onOpen();list();dialog.showModal()};
 dialog.querySelector('.bag-back').onclick=()=>{list();shelf.querySelector('button')?.focus()};
 dialog.querySelector('.bag-close').onclick=()=>dialog.close();
 dialog.addEventListener('close',onClose);
 return {photoStory,get open(){return dialog.open},give(id){
  if(owns(id))return '';memory.remember('gift.'+id);return '收到'+items[id].giver+'的「'+items[id].name+'」，已放进背包。';
 }};
}
