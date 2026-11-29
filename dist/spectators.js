// Four wardrobes for each age and gender. Outfits, hair and handheld objects are layered cut-paper shapes.
const wardrobes=[
 [['#477c93','short','cap','kite'],['#dc9b45','stripe','crop','windmill'],['#63875a','overall','fringe','satchel'],['#bd6858','vest','beanie','snack']],
 [['#cf7163','dress','pigtail','windmill'],['#799373','overall','bob','kite'],['#e1b75e','stripe','braid','satchel'],['#7c85aa','coat','bun','snack']],
 [['#61746e','jacket','crop','camera'],['#b48657','stripe','cap','phone'],['#657d9a','denim','fringe','satchel'],['#ab6453','hood','beanie','cup']],
 [['#719384','dress','bun','camera'],['#b58a66','coat','braid','bag'],['#6889a6','denim','bob','phone'],['#ce786a','stripe','pony','cup']],
 [['#6c7968','vest','cap','fan'],['#92745e','jacket','part','basket'],['#648696','check','crop','camera'],['#b18a51','shirt','hat','bag']],
 [['#906b85','floral','bun','fan'],['#7c9b8a','apron','bob','basket'],['#bf815e','coat','pony','bag'],['#6788a2','check','braid','phone']],
 [['#81917c','vest','bald','cane'],['#99836b','jacket','cap','fan'],['#5c778a','shirt','part','cup'],['#a27b56','coat','hat','basket']],
 [['#987e95','floral','bun','cane'],['#658b87','vest','bob','fan'],['#a88264','apron','braid','basket'],['#78889d','check','hat','bag']]
];
export const spectatorCount=32;
export function drawSpectator(c,id){
 const group=Math.floor(id/4),age=Math.floor(group/2),v=id%4,female=group%2;
 const [coat,style,hair,item]=wardrobes[group][v],ink='#4f4035',skin=['#d5a179','#e3b38b','#c99770','#dbaa85'][v],locks=age===3?'#c0b7a3':age===2?'#584c42':'#473d36';
 const shape=(d,color,edge=ink)=>{const p=new Path2D(d);c.fillStyle=color;c.fill(p);if(edge){c.strokeStyle=edge;c.lineWidth=.85;c.stroke(p)}};
 const line=(d,color=ink,w=1)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d))};
 const oval=(x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
 const pants=['#4e585e','#65574d','#526967','#565768'][v],cream='#efdbad';
 c.save();if(v%2){c.translate(82,0);c.scale(-1,1)}
 const short=age===0,headY=short?29:23,neck=short?45:37,hem=short?78:76;
 shape('M27 70L42 70 40 91 35 107 26 107 29 88Z',pants);
 shape('M40 70L53 70 52 90 55 107 46 108 40 88Z',pants);
 if(style==='short'){shape('M27 88L38 88 35 106 28 106Z',skin);shape('M45 88L52 88 54 106 47 106Z',skin)}
 shape('M26 104L36 104 36 111 20 111 20 109Z',ink);shape('M45 105L54 104 60 109 59 111 45 111Z',ink);
 const torso=new Path2D('M32 '+neck+' Q39 '+(neck-4)+' 49 '+neck+' L55 '+(neck+6)+' 53 '+(hem-10)+' 56 '+hem+' Q42 '+(hem+5)+' 24 '+hem+' L27 '+(neck+8)+'Z');
 c.fillStyle=coat;c.fill(torso);c.strokeStyle=ink;c.lineWidth=.9;c.stroke(torso);
 c.save();c.clip(torso);
 if(['stripe','check','floral'].includes(style))for(let y=neck+6;y<hem;y+=6){
 if(style==='floral'){for(let x=24+(y%4);x<58;x+=8){oval(x,y,1.8,.8,cream);oval(x,y, .8,1.7,cream)}}else line('M24 '+y+'l34 3',cream,1.2)}
 if(style==='check')for(let x=24;x<58;x+=7)line('M'+x+' 36v45',cream,.8);
 if(['vest','denim','jacket','coat','shirt'].includes(style)){
 shape('M33 35L40 46 47 36 44 50 38 53Z',cream);
 line('M40 47l-1 30',ink);line('M46 55h6v7h-6Z',cream,.9);
 for(let y=53;y<76;y+=6)oval(41,y,.85,.85,cream)}
 if(style==='overall'||style==='apron'){shape('M31 38l4 1 1 15h9l2-16 4 2-2 17 6 21H27l4-24Z',style==='overall'?'#556f80':'#d0ad79');line('M35 61h10v6h-10Z',cream)}
 if(style==='hood')shape('M28 39q10-11 23-1l-9 11Z','#d09b72');
 c.restore();
 if(style==='dress')shape('M28 63l23-1 9 25q-12 4-37 0Z',coat);
 shape('M35 '+(neck-8)+'h11v9l-6 6-5-6Z',skin);
 c.save();c.translate(0,headY);const r=short?12:10;
 oval(40,0,r,r+3,skin);oval(50,1,2.1,2.7,skin);
 shape('M29 -1Q27 -16 40 -15Q50 -15 52 -5L49 -3 46 -9 35 -7 32 0Z',locks);
 if(hair==='bald')oval(40,-8,8.7,6,skin);
 if(hair==='fringe'||hair==='part')shape('M30 -9q12-9 22 2l-6-1-6 5 1-4-9 5Z',locks);
 if(hair==='bob')shape('M31 -9q-4 6-3 18l6 3 2-18Z',locks);
 if(['pigtail','pony','braid','bun'].includes(hair)){oval(29,-4,hair==='bun'?5:3.7,4.2,locks);if(hair!=='bun')for(let k=0;k<3;k++)oval(29-k,-1+k*4,3.2-k*.4,3.5,locks);if(hair==='pigtail')oval(51,3,3.4,6,locks)}
 if(['cap','beanie','hat'].includes(hair)){shape('M28 -7q3-16 18-9l6 9 6 2-3 2-24-1Z',hair==='hat'?'#c49c57':hair==='cap'?'#617a80':'#b96f50');if(hair==='hat')shape('M21 -4l14-5 15-1 11 5-6 3-32 1Z','#dbb870')}
 oval(43,1,1,1.1,ink);line('M46 3l2 2-2 1');line('M41 8q3 2 5 0',ink,.7);
 if(age===3){line('M39 5l-4 1 M47 7l2 1','#9c775b',.7);if(v%2===0){line('M39 1q0-4 6-2l0 4q-5 3-6-2 M45 0l4-1',ink,.85)}}
 c.restore();
 const hand=item==='phone'||item==='camera'?[47,neck+7]:[51,62];
 shape('M28 '+(neck+4)+'q-4 3-5 17l7 6 7-4-7-6 3-10Z',coat);
 shape('M51 '+(neck+3)+'q5 1 7 14l-8 7-5-4 7-8Z',coat);
 line('M30 '+(neck+23)+'L'+hand.join(' '),skin,4);oval(hand[0],hand[1],2.6,2.6,skin);
 if(item==='satchel'||item==='bag'){line('M31 '+neck+'l22 38','#6d5039',2.5);shape('M46 69l12-2 2 14-13 2Z','#b18455')}
 if(item==='camera'){shape('M40 '+(neck+4)+'h14v9H40Z','#494c49');oval(48,neck+8,3.2,3.2,'#98aaa8')}
 if(item==='phone')shape('M46 '+neck+'l6-1 1 11-6 1Z','#38494c');
 if(item==='kite'||item==='windmill'){line('M51 62l10-34','#956c48',1.6);if(item==='kite'){shape('M61 14l9 9-9 13-8-11Z','#bf6844');line('M54 25l15-2 M61 15v19',cream)}else for(let i=0;i<4;i++){c.save();c.translate(61,28);c.rotate(i*Math.PI/2);shape('M0 0L1 -11 8 -5Z',['#c6674d','#e1af55','#819c8b','#c98b74'][i]);c.restore()}}
 if(item==='fan'){shape('M51 65L45 49Q56 36 65 52Z','#dfc58c');line('M51 64l4-17m-4 17l9-13','#9e855a',.8)}
 if(item==='cane'){line('M47 63q6-7 9 0l4 46','#81684d',2.5)}
 if(item==='basket'){line('M47 70q5-19 12 0',ink,1.5);shape('M43 69h20l-3 11H46Z','#c19a62');line('M46 73h14m-13 3h12','#8a6e48')}
 if(item==='cup'||item==='snack'){shape('M48 54l8-1-1 11-6 1Z',item==='cup'?cream:'#c27646')}
 c.restore();
}
