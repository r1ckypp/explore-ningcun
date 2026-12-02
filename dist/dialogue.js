const storageKey='ningcun-village-stories-v1';
export function storyMemory(){
 let flags=new Set();
 try{const saved=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(saved))flags=new Set(saved.filter(v=>typeof v==='string'));
 const stamps=JSON.parse(localStorage.getItem('ningcun-fair-stamps-v2'));if(Array.isArray(stamps)&&stamps.includes(0))flags.add('dragon.finished')}catch{}
 return {
  matches:keys=>(keys??[]).every(key=>flags.has(key)),
  remember(key){if(!key||flags.has(key))return;flags.add(key);try{localStorage.setItem(storageKey,JSON.stringify([...flags]))}catch{}}
 };
}

export function villageDialogue(dialog,memory,onClose,giveItem,onDirections){
 const title=dialog.querySelector('h2'),portrait=dialog.querySelector('img'),line=dialog.querySelector('.spoken'),options=dialog.querySelector('.replies');
 let speaker=null,entry=null;
 const currentEntry=character=>character.entries.find(candidate=>memory.matches(candidate.when));
 const readFlag=(character,start)=>'dialogue.read.'+character.id+'.'+start.node;
 function show(id){
  const node=speaker.nodes[id];line.textContent=node.line;options.replaceChildren();
  const notice=dialog.querySelector('.gift-notice');
  notice.textContent=node.gift?giveItem(node.gift):'';
  notice.hidden=!notice.textContent;
  for(const choice of node.choices??[]){
   if(!memory.matches(choice.when))continue;
   const button=document.createElement('button');button.textContent=choice.say;
   button.onclick=()=>{memory.remember(choice.remember);show(choice.to)};options.append(button);
  }
  if(!options.childElementCount)memory.remember(readFlag(speaker,entry));
  if(node.directions&&onDirections){
   const button=document.createElement('button');button.textContent='在全图上指给我看';
   button.onclick=()=>{dialog.close();onDirections()};options.append(button);
  }
  (options.firstElementChild??dialog.querySelector('.goodbye')).focus();
 }
 dialog.querySelector('.goodbye').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{speaker=null;onClose()});
 return {get active(){return dialog.open},hasNew(character){
  const start=currentEntry(character);
  return start.prompt!==false&&!memory.matches([readFlag(character,start)]);
 },open(character){
  if(dialog.open)return;
  speaker=character;title.textContent=speaker.name;portrait.src=speaker.art;portrait.alt=speaker.name;
  dialog.querySelector('small').textContent=speaker.location;
  entry=currentEntry(character);dialog.showModal();show(entry.node);
 }};
}
