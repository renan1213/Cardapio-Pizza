const recipes=[
 ['Muçarela',7],
 ['Pepperoni',9],
 ['Tomate',4],
 ['Manjericão',3],
 ['Cebola roxa',4],
 ['Frango',8],
 ['Calabresa',8,'linguica'],
 ['Presunto',7,'presunto'],
 ['Bacon',9,'toucinho'],
 ['Milho',4,'milho'],
 ['Cogumelos',9,'champignon'],
 ['Azeitona preta',5,'azeitona']
]
const kitchen=document.querySelector('#lab'),el=id=>document.getElementById(id)
let pizzas=[],chosen=new Set(),phase='closed',clock,dragging
try{const saved=JSON.parse(localStorage.brasaCustom);if(Array.isArray(saved))pizzas=saved.filter(p=>p&&Number.isSafeInteger(p.q)&&p.q>0&&Array.isArray(p.ids)&&p.ids.length>0&&p.ids.length<=recipes.length&&p.ids.every(i=>Number.isInteger(i)&&i>=0&&i<recipes.length))}catch{}
const cost=ids=>[...ids].reduce((s,i)=>s+recipes[i][1],35)
const ingredients=ids=>ids.map(i=>recipes[i][0]).join(', ')
const customCount=()=>pizzas.reduce((t,p)=>t+p.q,0)
const customCost=()=>pizzas.reduce((t,p)=>t+p.q*cost(p.ids),0)
const customMessages=()=>pizzas.map(p=>p.q+' × Pizza personalizada (35 cm) — '+price(cost(p.ids)*p.q)+'\nMassa, molho de tomate, '+ingredients(p.ids))
function customRows(){
 return pizzas.map((p,i)=>'<div class="row"><div class="packArt mini"></div><strong>Personalizada<br><small>Massa, molho, '+ingredients(p.ids)+'</small><br>'+price(p.q*cost(p.ids))+'</strong><button aria-label="Diminuir personalizada '+(i+1)+'" onclick="adjust('+i+',-1)">−</button>'+p.q+'<button aria-label="Aumentar personalizada '+(i+1)+'" onclick="adjust('+i+',1)">+</button></div>').join('')
}
function savePizza(){try{localStorage.brasaCustom=JSON.stringify(pizzas)}catch{}update()}
function adjust(i,n){pizzas[i].q+=n;if(pizzas[i].q<=0)pizzas.splice(i,1);savePizza();cart()}
function place(){
 const ids=[...chosen].sort((a,b)=>a-b)
 const existing=pizzas.find(p=>p.ids.join()===ids.join())
 if(existing)existing.q++
 else pizzas.push({ids,q:1})
 savePizza()
 chosen.clear()
 kitchen.close()
 cart()
}
function renderRecipe(){
 el('amount').textContent=price(cost(chosen))
 el('bill').innerHTML='<div>Massa e molho <span>'+price(35)+'</span></div>'+[...chosen].map(i=>'<div>'+recipes[i][0]+'<span>'+price(recipes[i][1])+'</span></div>').join('')
 for(const [i,b] of [...el('pans').children].entries()){
  b.setAttribute('aria-pressed',chosen.has(i))
  b.disabled=phase!=='mix'
 }
 kitchen.dataset.phase=phase
 el('baked').style.backgroundPosition=chosen.has(0)?'100% 100%':'0 100%'
 el('clear').hidden=phase!=='mix'
 el('clear').disabled=!chosen.size
 el('edit').hidden=phase!=='done'
 el('bake').disabled=!chosen.size||!['mix','done'].includes(phase)
 el('bake').textContent=({closed:'Abrindo a caixa…',mix:'Levar ao forno',heat:'Assando…',done:'Adicionar à sacola',pack:'Fechando a caixa…'})[phase]
 el('stageLabel').textContent=({closed:'Brasa Pizza',mix:chosen.size?'Escolha mais ou leve ao forno':'Escolha o primeiro ingrediente',heat:'No forno a lenha',done:'Sua pizza está pronta!',pack:'Indo para a sacola'})[phase]
}
// Atlas, column count, cell, proportion of cell occupied.
const raw=[['montagem',2,0,.97],['img/salame.webp',1,0,1],['montagem',2,1,.96],['img/folha.webp',1,0,1],['img/cebola.webp',1,0,1],['img/frango.webp',1,0,1]]
const cooked=[null,0,2,1,2,3].map((cell,i)=>i===2?['montagem',2,2,.96]:['assados',2,cell,.97])
recipes.slice(6).forEach(([, ,art])=>{
 raw.push(['img/'+art+'.webp',1,0,1])
 cooked.push(['img/'+(art==='champignon'?'funghi':art)+'.webp',1,0,1])
})
function skin([file,n,cell,fill],scale=1){
 if(n===1) return 'background:url('+file+') center/contain no-repeat;transform:scale('+scale/fill+')'
 const pos=k=>k*100/(n-1)+'%'
 return 'background:url('+file+'.webp) '+pos(cell%n)+' '+pos(Math.floor(cell/n))+'/'+n*100+'% '+n*100+'%;transform:scale('+scale/fill+')'
}
function arrange(added,from){
 const fresh=[]
 const spots=recipes.map(()=>[])
 function ring(types,count,radius,start,diameter,offset=0){
  if(!types.length)return
  for(let k=0;k<count;k++){
   const i=types[(k+offset)%types.length],a=start+2*Math.PI*k/count
   const r=radius?radius+.85*Math.sin(7*k+i):0
   const factor=[1,1,1,1,1,.84,.91,.9,.73,.52,.9,.52][i]
   const size=diameter*factor*(1+.075*Math.cos(5*k+i))
   spots[i].push([50+r*Math.sin(a),50-r*Math.cos(a),size])
  }
 }
 spots[0].push([50,50,77])
 const main=[2,1,5].filter(i=>chosen.has(i))
 if(main.length===1&&main[0]===2){
  ring(main,7,26,.16,23.7)
  ring(main,1,0,0,26)
 }else if(main.length===3||main[0]===5){
  ring(main,12,29,.13,17.6)
  ring(main,5,14,.36,17,1)
  ring(main,1,0,0,16,0)
 }else{
  ring(main,10,28,.15,20)
  ring(main,4,11,.47,19)
 }
 ring([4],7,25,.58,main.length?21:26)
 ring([4],1,3,1,22)
 ring([3],6,23,main.length===3?.39:-.13,main.length===3?15.5:main.length?19:23)
 ring([3],1,2,4,main.length===3?14:18)
 const extra=[...chosen].filter(i=>i>=6).sort((a,b)=>a-b)
 const dense = extra.includes(9) || extra.includes(11)
 ring(extra,dense?15:12,30,.53,16.2)
 ring(extra,dense?8:6,15,1.16,15.3,2)
 ring(extra,1,0,0,15,1)
 chosen.forEach(i=>{
  let l=el('layer'+i)
  if(!l){
   l=document.createElement('div')
   l.id='layer'+i
   l.style.zIndex=[1,3,4,6,5,2][i]??5
   el('layers').append(l)
  }
  while(l.children.length>spots[i].length)l.lastChild.remove()
  spots[i].forEach(([x,y,s],k)=>{
   let b=l.children[k]
   if(!b){
    b=document.createElement('i')
    b.innerHTML='<span style="'+skin(raw[i])+'"></span>'+(i?'<span style="'+skin(cooked[i],.94)+'"></span>':'')
    if(i===added&&motion)fresh.push([b,k,i])
    l.append(b)
   }
   Object.assign(b.style,{left:x-s/2+'%',top:y-s/2+'%',width:s+'%',rotate:(k*137+i*23)+'deg'})
  })
 })
 if(fresh.length){
  const pan=el('pans').children[added]?.firstElementChild
  const pr=pan?.getBoundingClientRect()
  const origin=from||(pr?{x:pr.left+pr.width/2,y:pr.top+pr.height/2}:null)
  fresh.forEach(([b,k,i])=>drop(b,k,i,origin))
  setTimeout(()=>{if(phase==='mix')el('tray').animate([{transform:'scale(1)'},{transform:'scale(1.018)',offset:.35},{transform:'scale(.995)',offset:.7},{transform:'none'}],{duration:420,easing:'ease-out'})},420+fresh.length*18)
 }
}
// Cada ingrediente sai do pote (ou do ponteiro), faz um arco e cai sobre a massa.
function drop(b,k,i,from){
 const ease='cubic-bezier(.3,.7,.3,1)'
 if(!i||!from){
  b.animate([{opacity:0,transform:'scale(.2) rotate(-40deg)'},{opacity:1,transform:'scale(1.07)',offset:.7},{transform:'none'}],{duration:620,delay:k*34,easing:ease,fill:'backwards'})
  return
 }
 const r=b.getBoundingClientRect()
 const dx=from.x-(r.left+r.width/2), dy=from.y-(r.top+r.height/2), spin=(k%2?-1:1)*(160+k*23)
 b.animate([
  {opacity:0,translate:dx+'px '+dy+'px',transform:'scale(.45) rotate('+spin+'deg)',easing:'cubic-bezier(.3,.1,.5,1)'},
  {opacity:1,offset:.14},
  {offset:.58,translate:dx*.38+'px '+(dy*.38-70)+'px',transform:'scale(1.3) rotate('+spin*.4+'deg)',easing:'cubic-bezier(.5,0,.9,.6)'},
  {offset:.82,translate:'0px 0px',transform:'scale(1.2) rotate(0)',easing:'ease-out'},
  {offset:.92,transform:'translate(0,0) scale(.93)'},
  {opacity:1,translate:'0px 0px',transform:'none'}
 ],{duration:900,delay:k*38,fill:'backwards'})
}
function toggle(i,onlyAdd=false,from){
 if(phase!=='mix')return
 if(chosen.has(i)){if(onlyAdd)return;chosen.delete(i);el('layer'+i).remove()}
 else{
  chosen.add(i)
  if(motion)el('pans').children[i]?.firstElementChild?.animate([{transform:'translateY(0)'},{transform:'translateY(-12px) scale(1.1) rotate(-5deg)',offset:.35},{transform:'none'}],{duration:420,easing:'ease-out'})
 }
 arrange(i,from)
 renderRecipe()
 if(motion)playOn(el('amount'),[{scale:'.9'},{scale:'1.17',offset:.51},{scale:'1'}],460)
}
let sparkTimer
function sparks(n){
 if(!motion||!el('tray').animate)return
 for(let k=0;k<n;k++){
  const s=document.createElement('b'),a=Math.random()*Math.PI*2,r=14+Math.random()*34,rise=70+Math.random()*130,drift=(Math.random()-.5)*90
  s.className='spark'
  s.style.left=(50+Math.cos(a)*r)+'%';s.style.top=(50+Math.sin(a)*r)+'%'
  el('tray').append(s)
  s.animate([{opacity:0,transform:'translate(0,0) scale(.7)'},{opacity:1,offset:.2},{opacity:0,transform:'translate('+drift+'px,'+-rise+'px) scale(.2)'}],{duration:800+Math.random()*1000,easing:'ease-out'}).onfinish=()=>s.remove()
 }
}
function change(next){
 const before=phase
 phase=next
 clearInterval(sparkTimer)
 if(next==='heat'&&motion){sparks(14);sparkTimer=setInterval(()=>sparks(5),110)}
 if(next==='done'&&before==='heat'&&motion){
  sparks(22)
  el('crust').animate([{transform:'scale(.96)'},{transform:'scale(1.06)',offset:.45},{transform:'none'}],{duration:640,easing:'cubic-bezier(.2,.9,.3,1.3)'})
 }
 renderRecipe()
 if(motion)playOn(el('stageLabel'),[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],440)
}
function openLab(){
 if(kitchen.open)return
 el('layers').replaceChildren()
 arrange()
 change('closed')
 kitchen.showModal()
 kitchen.scrollTop=0
 clock=setTimeout(()=>change('mix'),motion?830:0)
 if(motion){
  ;[...el('pans').children].forEach((b,k)=>b.animate([{opacity:0,transform:'translateY(30px) scale(.8)'},{opacity:1,transform:'none'}],{duration:520,delay:150+k*45,easing:'cubic-bezier(.2,.9,.3,1.25)',fill:'backwards'}))
  kitchen.querySelector('.ticket').animate([{opacity:0,transform:'translateX(44px)'},{opacity:1,transform:'none'}],{duration:600,delay:300,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'})
  el('tray').animate([{transform:'translateY(40px) scale(.9)',opacity:0},{transform:'none',opacity:1}],{duration:650,easing:'cubic-bezier(.2,.9,.3,1.1)'})
 }
}
function exitLab(){kitchen.close()}
kitchen.onclose=()=>{
 clearTimeout(clock);clearInterval(sparkTimer)
 phase='closed'
 if(location.hash==='#montar')try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
el('leave').onclick=exitLab
el('clear').onclick=()=>{chosen.clear();el('layers').replaceChildren();renderRecipe()}
el('edit').onclick=()=>change('mix')
el('bake').onclick=()=>{
 if(!chosen.size)return
 if(phase==='mix'){
  change('heat')
  clock=setTimeout(()=>change('done'),motion?2100:100)
 }else if(phase==='done'){
  change('pack')
  clock=setTimeout(place,motion?850:0)
 }
}
recipes.forEach(([name,value,art],i)=>{
 const b=document.createElement('button')
 b.innerHTML='<i style="background-image:url('+(art?'img/bancada.webp':'bancada.webp')+');background-position:'+((i%3)*50)+'% '+(i%6>2?100:0)+'%"></i><span>'+name+'</span><em>+ R$ '+value+'</em>'
 b.onclick=()=>toggle(i)
 el('pans').append(b)
})
const glove=document.createElement('div')
glove.id='glove'
glove.ariaHidden='true'
kitchen.append(glove)
function release(){
 dragging=null
 glove.replaceChildren()
 glove.classList.remove('grip')
 el('tray').classList.remove('target')
}
function hideGlove(){
 release()
 kitchen.classList.remove('usingMouse')
}
function follow(e){
 if(e.pointerType!=='mouse'){hideGlove();return}
 kitchen.classList.add('usingMouse')
 glove.style.left=e.clientX+'px'
 glove.style.top=e.clientY+'px'
}
kitchen.onpointermove=e=>{
 follow(e)
 if(!dragging||dragging.active||Math.hypot(e.clientX-dragging.x,e.clientY-dragging.y)<6)return
 dragging.active=true
 kitchen.setPointerCapture(e.pointerId)
 el('tray').classList.add('target')
 glove.innerHTML='<span style="'+skin(raw[dragging.i])+'"></span>'
}
kitchen.onpointerdown=e=>{
 follow(e)
 if(e.pointerType!=='mouse'||e.button!==0)return
 glove.classList.add('grip')
 const i=[...el('pans').children].indexOf(e.target.closest('button'))
 if(i>=0&&phase==='mix')dragging={i,x:e.clientX,y:e.clientY}
}
kitchen.onpointerup=e=>{
 if(dragging?.active&&el('tray').contains(document.elementFromPoint(e.clientX,e.clientY)))toggle(dragging.i,true,{x:e.clientX,y:e.clientY})
 release()
}
kitchen.onpointerleave=kitchen.onpointercancel=kitchen.onkeydown=hideGlove
kitchen.addEventListener('close',hideGlove)
window.addEventListener('blur',hideGlove)
document.querySelectorAll('a[href="#montar"]').forEach(link=>link.onclick=e=>{
 e.preventDefault()
 try{history.pushState(null,'','#montar')}catch{}
 openLab()
})
addEventListener('popstate',()=>{if(!el('brasa-intro').open)location.hash==='#montar'?openLab():exitLab()})
const openInitialRecipe=()=>{if(location.hash==='#montar'&&!document.getElementById('brasa-intro')?.open)openLab()}
addEventListener('DOMContentLoaded',openInitialRecipe)
addEventListener('brasa:intro-finished',openInitialRecipe)
