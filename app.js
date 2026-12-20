const $=s=>document.querySelector(s),all=[
['Margherita','A clássica italiana','Tomate fresco, muçarela derretida e manjericão numa massa leve de borda dourada.','Molho de tomate|Muçarela|Manjericão|Azeite',49,'#c80d24','#fff6e5','margherita'],
['Pepperoni','Pepperoni picante','Pepperoni crocante sobre uma camada generosa de muçarela, com um toque de pimenta.','Pepperoni|Muçarela|Tomate|Pimenta',56,'#4c0e23','#ffbf56','pepperoni'],
['Queijos','Quatro queijos','O sabor intenso do gorgonzola encontra a cremosidade do requeijão e lascas de parmesão.','Muçarela|Gorgonzola|Parmesão|Requeijão',59,'#ffdf96','#7f3219','queijos'],
['Smoky','Frango barbecue','Frango assado, cebola roxa e barbecue defumado sobre uma base de queijo derretido.','Frango|Cebola roxa|Barbecue|Muçarela',58,'#221931','#fff1cd','smoky']]
const extraMenu=[
 ['Calabresa da Brasa','Calabresa da Brasa','Calabresa fatiada e cebola roxa sobre muçarela, com um toque de orégano.','Calabresa|Cebola roxa|Muçarela|Orégano',55,'#9f2031','#fff3da','calabresa'],
 ['Portuguesa','Portuguesa','Presunto, ovo, cebola roxa e azeitona preta sobre muçarela.','Presunto|Ovo|Cebola roxa|Azeitona preta|Muçarela',61,'#f3bf77','#3c2418','portuguesa'],
 ['Bacon com Milho','Bacon com Milho','Bacon crocante e milho doce por cima da muçarela derretida.','Bacon|Milho|Muçarela',59,'#7c3218','#fff2d3','bacon'],
 ['Cogumelos da Casa','Cogumelos da Casa','Cogumelos com muçarela, cebola roxa e um fio de azeite.','Cogumelos|Muçarela|Cebola roxa|Azeite',64,'#194333','#fff1d0','cogumelos']
]
const menu=[...all,...extraMenu]
const menuName=i=>i===2?menu[i][1]:menu[i][0]
const shortTitle=['Margherita','Pepperoni','Queijos','Smoky','Calabresa','Portuguesa','Bacon e Milho','Cogumelos']
const motionSetting=matchMedia('(prefers-reduced-motion: reduce)')
let motion = !motionSetting.matches
motionSetting.addEventListener('change',()=>{motion=!motionSetting.matches})
const asset = key=>'img/'+key+'.webp'
let idx=0,qty=menu.map(()=>0),startX,startY
try{const v=JSON.parse(localStorage.brasa);if(Array.isArray(v))qty=menu.map((_,i)=>Number.isSafeInteger(v[i])&&v[i]>=0?v[i]:0)}catch{}
const price=v=>'R$ '+v.toFixed(2).replace('.',',')
const pie=i=>'<div class="pie" aria-hidden="true" style="background-image:url('+asset(menu[i][7])+')"></div>'
menu.forEach((a,i)=>$('#thumbs').innerHTML+='<button aria-label="'+menuName(i)+'" onclick="go('+i+')">'+pie(i)+'</button>')
menu.forEach((a,i)=>{
 $('#cards').innerHTML+='<article style="background:'+a[5]+';color:'+a[6]+'">'+pie(i)+'<h3>'+menuName(i)+'</h3><p>'+a[3].split('|').join(' · ')+'</p><button aria-label="Adicionar '+menuName(i)+'" onclick="add('+i+')">Adicionar · '+price(a[4])+'</button></article>'
})

// Cada linha associa os sete ingredientes em movimento a um sabor.
const garnish = [
 ['basilico','tomate','folha','cereja','manjericao','tomate-fatia','folha'],
 ['pimenta','salame','mucarela','salame','pimenta','salame','salame'],
 ['lasca','gorgonzola','mucarela','parmesao','lasca','parmesao','gorgonzola'],
 ['cebola','frango','barbecue','cebola','frango','frango','cebola'],
 ['linguica','cebola','oregano','linguica','cebola','linguica','oregano'],
 ['presunto','ovo','azeitona','cebola','azeitona','presunto','ovo'],
 ['toucinho','milho','toucinho','milho','toucinho','milho','toucinho'],
 ['champignon','cebola','funghi','champignon','cebola','funghi','champignon']
]
const desktop=matchMedia('(min-width: 961px) and (min-height: 600px) and (min-aspect-ratio: 6/5) and (pointer: fine)')
const main=$('main'), heading=$('h1'), hero=$('#hero'), active=hero.firstElementChild
const disc=active.firstElementChild, toppings=[...document.querySelectorAll('#garnish i')]
const easeOut='cubic-bezier(.17,.76,.2,1)'
const transitions=new WeakMap()
function playOn(element,frames,duration,delay=0,easing=easeOut){
 if(!motion || !element?.animate) return
 transitions.get(element)?.cancel()
 const anim=element.animate(frames,{duration,delay,easing,fill:'backwards'})
 transitions.set(element,anim)
 return anim
}
function fit(){
 const amount=innerWidth*.9 / Math.max(heading.offsetWidth,1)
 heading.style.setProperty('--scale',Math.min(1.17,amount))
}
// Os ingredientes começam no centro da caixa e descrevem arcos antes da abertura das cortinas.
addEventListener('brasa:open',()=>{
 $('.hotPie').style.backgroundImage='url('+asset(menu[idx][7])+')'
})
addEventListener('brasa:toss',()=>{
 if(!motion||!main.animate)return
 const box=$('.camera').getBoundingClientRect(), host=$('.lift-garnish')
 const radius=box.width, across=innerWidth/2, height=innerHeight
 for(let k=0;k<9;k++){
  const leaf=document.createElement('i'), side=k%2===0?-1:1, depth=(k*7%9)/9
  const end=side*Math.min(across*1.22,radius*(1.08+depth*.85))
  const high=-radius*(.54+depth*.52)
  const rot=side*(140+depth*205)
  leaf.style.width=radius*(.096+depth*.103)+'px'
  leaf.style.backgroundImage='url('+asset(garnish[idx][k%7])+')'
  host.append(leaf)
  const shot=leaf.animate([
    {opacity:0,transform:'translate(0,0) scale(.28)'},
    {offset:.19,opacity:1},
    {offset:.45,opacity:1,transform:'translate('+end*.53+'px,'+high+'px) rotate('+rot*.37+'deg) scale(1.04)',easing:'cubic-bezier(.37,.02,.8,.69)'},
    {offset:.78,opacity:.95},
    {opacity:0,transform:'translate('+end+'px,'+Math.min(radius,height*.49)+'px) rotate('+rot+'deg) scale(.76)'}
  ],{duration:1280+depth*210,delay:810+k*44,easing:'cubic-bezier(.3,.58,.64,.95)'})
  shot.onfinish=()=>leaf.remove()
 }
})
// Pequenos fragmentos de ervas. O fim de cada efeito libera os elementos.
function scatterSeasoning(dir,first=false){
 if(!motion||!main.animate)return
 const bed=$('.seasoning'),radius=hero.offsetWidth/2
 const count=innerWidth<660?16:29
 bed.replaceChildren()
 for(let n=0;n<count;n++){
  const seed=document.createElement('i')
  const angle=2*Math.PI*(n+.35*Math.random())/count
  const spread=radius*(1.14+.5*Math.random())
  const x=spread*Math.cos(angle),y=spread*Math.sin(angle)
  const degree=dir*(245+Math.random()*340)
  const shift=(d,r,s)=>'translate('+x*d+'px,'+(y*d+s)+'px) rotate('+r+'deg)'
  seed.style.width=(1.8+Math.random()*4.1)+'px'
  seed.style.backgroundColor=['#fdc674','#ffeac1','#ffae52','#9ba049','#ffd9a1'][n%5]
  bed.append(seed)
  const anim=seed.animate([
   {opacity:0,transform:shift(.48,0,0)},
   {opacity:.91,transform:shift(.86,degree*.24,-9),offset:.27},
   {opacity:.74,transform:shift(.97,degree*.54,-4),offset:.56},
   {opacity:0,transform:shift(1.12,degree,42)}
  ],{duration:810+Math.random()*440,delay:(first?330:130)+Math.random()*185,easing:'cubic-bezier(.2,.54,.42,1)'})
  anim.onfinish=()=>seed.remove()
 }
}
function wipe(old,dir){
 if(!motion)return
 const wall=$('.wash')
 wall.style.backgroundColor=old
 playOn(wall,[
  {opacity:1,transform:'translateX(0) skewX(0) scaleX(1)'},
  {opacity:.8,transform:'translateX('+(-dir*40)+'%) skewX('+dir*9+'deg) scaleX(1.1)',offset:.53},
  {opacity:0,transform:'translateX('+(-dir*110)+'%) skewX(0) scaleX(1)'}
 ],670,0,'cubic-bezier(.44,0,.18,1)')
}
function label(text){
 heading.setAttribute('aria-label',text)
 heading.replaceChildren(...Array.from(text,ch=>{
  const part=document.createElement('span')
  part.textContent=ch===' '?'\u00a0':ch
  part.setAttribute('aria-hidden','true')
  return part
 }))
}
function dress(index,animate,dir,first=false){
 const stage=hero.getBoundingClientRect(),top=main.getBoundingClientRect().top
 toppings.forEach((el,k)=>{
  el.style.backgroundImage='url('+asset(garnish[index][k])+')'
  el.style.setProperty('--cycle',(5.8+.39*k)+'s')
  el.style.setProperty('--delay',(-k*1.83)+'s')
  if(!animate||!motion)return
  const x=stage.left+stage.width*.5-el.offsetLeft-el.offsetWidth*.5
  const y=stage.top+stage.height*.5-top-el.offsetTop-el.offsetHeight*.5
  const r=dir*(196+k*17)
  const phase=first?245:82
  playOn(el,[
    {opacity:0,transform:'translate('+x*.86+'px,'+y*.86+'px) rotate('+r+'deg) scale(.1)'},
    {opacity:1,offset:.32},
    {opacity:1,offset:.74,transform:'translate('+(-x*.038)+'px,'+(-y*.04-8)+'px) rotate('+(-dir*9)+'deg) scale(1.09)'},
    {opacity:1,transform:'none'}
  ],875+18*k,phase+41*k,'cubic-bezier(.22,.71,.28,1)')
 })
 if(animate)scatterSeasoning(dir,first)
}
function ring(){
 if(!motion||!main.animate)return
 const r=document.createElement('i');r.className='ring';r.setAttribute('aria-hidden','true')
 main.append(r)
 r.animate([{opacity:.65,transform:'scale(.82)'},{opacity:0,transform:'scale(1.55)'}],{duration:900,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>r.remove()
}
let leaving,peek=null
function changeHero(index,dir,animate){
 if(leaving){leaving.remove();leaving=null}
 const handoff=peek && Number(peek.dataset.index)===index ? peek:null
 const arrival=handoff?{transform:handoff.style.transform, opacity:handoff.style.opacity}:null
 clearPeek()
 if(animate && motion && active.animate){
  const old=active.cloneNode(true), frozen=old.firstElementChild
  const snapshot=getComputedStyle(active)
  const start={transform:snapshot.transform,opacity:snapshot.opacity}
  old.style.translate=getComputedStyle(active).translate
  frozen.style.transform=getComputedStyle(disc).transform
  frozen.style.animation='none'
  old.classList.add('leaving')
  hero.prepend(old)
  leaving=old
  const out=old.animate([start,
   {offset:.46,opacity:.88,transform:'translate('+(-dir*45)+'%,7%) rotate('+(-dir*47)+'deg) scale(.78)'},
   {opacity:0,transform:'translate('+(-dir*120)+'%,44%) rotate('+(-dir*146)+'deg) scale(.42)'}
  ],{duration:630,easing:'cubic-bezier(.35,0,.52,1)',fill:'forwards'})
  out.onfinish=()=>{old.remove();if(leaving===old)leaving=null}
 }
 disc.style.backgroundImage='url('+asset(menu[index][7])+')'
 if(!animate)return
 ring()
 playOn(active,[
  arrival||{opacity:0,transform:'translate('+(dir*119)+'%,-25%) rotate('+(dir*156)+'deg) scale(.48)'},
  {opacity:1,offset:.27},
  {offset:.73,transform:'translate('+(-dir*3.1)+'%,-2%) rotate('+(-dir*6)+'deg) scale(1.037)'},
  {opacity:1,transform:'none'}
 ],arrival?730:975,arrival?0:24,'cubic-bezier(.21,.66,.22,1)')
}
function animateCopy(direction,first=false){
 if(!motion)return
 const parts=[...heading.children]
 parts.forEach((node,k)=>{
  const rank=direction===1?k:parts.length-1-k
  playOn(node,[
   {opacity:0,transform:'translate('+direction*.22+'em,.79em) rotate('+direction*14+'deg) scale(.77)'},
   {opacity:1,offset:.45},
   {transform:'translateY(-.036em) rotate('+(-direction*1.5)+'deg) scale(1.015)',offset:.76},
   {opacity:1,transform:'none'}
  ],675,rank*35+(first?170:15),'cubic-bezier(.18,.71,.24,1)')
 })
 const start=first?350:42
 document.querySelectorAll('.num,#name,#desc,.portion,#items div').forEach((node,k)=>{
  playOn(node,[{opacity:0,transform:'translate('+(direction*16)+'px,25px)'},{opacity:1,transform:'none'}],600,start+k*40)
 })
 playOn($('#buy span'),[{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'none'}],490,start+60)
 playOn($('#orbit'),[{opacity:.1,scale:'.7'},{opacity:.98,scale:'1.055',offset:.69},{opacity:1,scale:'1'}],880,first?335:0)
 if(first){
  playOn($('header'),[{opacity:0,transform:'translateY(-80%)'},{opacity:1,transform:'none'}],870,360)
  playOn($('.actions'),[{opacity:0,transform:'translateY(130%)'},{opacity:1,transform:'none'}],810,530)
  document.querySelectorAll('#thumbs button,.arr').forEach((node,k)=>playOn(node,[{opacity:0,scale:'.1',rotate:'-66deg'},{opacity:1,scale:'1',rotate:'0deg'}],570,480+k*36,'cubic-bezier(.17,.85,.26,1.3)'))
 } else {
  playOn($('#thumbs button[aria-pressed=true]'),[{scale:'.7'},{scale:'1.22',offset:.55},{scale:'1'}],540)
 }
}
function progress(sec){const r=sec.getBoundingClientRect();sec.style.setProperty('--p',Math.min(1,Math.max(0,(innerHeight-r.top)/(innerHeight+r.height))).toFixed(3))}
function sync(){
 if(motion){progress($('#casa'));progress($('#preparo'))}
 $('#dock').classList.toggle('visible',main.getBoundingClientRect().bottom < 64)
}
// Uma rolagem causada por foco, âncora ou mudança de tamanho não seleciona outro pedido.
let wheelTotal=0, wheelTime=0, lastChange=-Infinity
main.addEventListener('wheel',e=>{
 if (!desktop.matches || e.ctrlKey || e.metaKey || scrollY>1 || !e.cancelable || document.querySelector('dialog[open]'))return
 const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY) ? e.deltaX:e.deltaY
 if(!delta)return
 const dir=Math.sign(delta), now=performance.now()
 if(now-wheelTime>180 || dir!==Math.sign(wheelTotal))wheelTotal=0
 wheelTime=now
 if(now-lastChange<510){e.preventDefault();return}
 if(idx+dir<0 || idx+dir>=menu.length)return
 e.preventDefault()
 wheelTotal+=delta*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1)
 if(Math.abs(wheelTotal)>=38){
  lastChange=now;wheelTotal=0
  go(idx+dir)
 }
},{passive:false})
function go(n,animate=true){
 const dir=n<idx?-1:1
 const next=(n%menu.length+menu.length)%menu.length
 if(animate && desktop.matches && scrollY>0)window.scrollTo({top:0,behavior:"instant"})
 if(animate && next===idx) return
 if(animate)wipe(menu[idx][5],dir)
 idx=next

 let [,name,desc,items,cost,bg,ink]=menu[idx]
 main.style.setProperty('--bg',bg)
 main.style.setProperty('--ink',ink)
 document.querySelector('meta[name="theme-color"]').content=bg
 $('#progress').style.setProperty('--amount',(idx+1)/menu.length)
 $('.wheel b').textContent=idx===menu.length-1?'Ver cardápio':'Role para trocar'
 label(shortTitle[idx])
 fit()
 $('#name').textContent=name
 $('#desc').textContent=desc
 $('#num').textContent=String(idx+1).padStart(2,'0')
 $('#items').innerHTML=items.split('|').map(t=>'<div>'+t+'</div>').join('')
 $('#buy span').textContent=price(cost)
 document.querySelectorAll('#thumbs button').forEach((b,i)=>b.setAttribute('aria-pressed',idx===i))
 dress(idx,animate,dir)
 changeHero(idx,dir,animate)
 if(animate)animateCopy(dir)
}
go(0,false)
document.fonts.ready.then(fit)
addEventListener('brasa:reveal',()=>{
 if (location.hash && location.hash!=='#inicio')return
 dress(idx,true,1,true)
 animateCopy(1,true)
})
addEventListener('brasa:intro-finished',()=>{sync();if(!location.hash||location.hash==='#inicio')ring()})
addEventListener('resize',()=>{fit();sync()})
addEventListener('pageshow',sync)
let queued=false
addEventListener('scroll',()=>{
 if(!queued)requestAnimationFrame(()=>{queued=false;sync()})
 queued=true
},{passive:true})
const mobileMenu=$('.mobile')
function toggleNav(open){
 $('nav').classList.toggle('show',open)
 mobileMenu.setAttribute('aria-expanded',open)
}
mobileMenu.onclick=()=>toggleNav(!$('nav').classList.contains('show'))
document.addEventListener('click',e=>{if(!e.target.closest('.mobile'))toggleNav(false)})
let pointer=null
function clearPeek(){peek?.remove();peek=null}
function dragPeek(dx) {
 const direction=dx<0?1:-1
 const index=(idx+direction+menu.length)%menu.length
 if(!peek){
  peek=document.createElement('div')
  peek.className='hero-layer peek'
  peek.innerHTML='<div class="pie hero-disc"></div>'
  hero.prepend(peek)
 }
 if(Number(peek.dataset.index)!==index){
  peek.dataset.index=index
  peek.firstElementChild.style.backgroundImage='url('+asset(menu[index][7])+')'
 }
 const amount=Math.min(1,Math.abs(dx)/(hero.offsetWidth*.63))
 peek.style.opacity=String(amount*.88)
 peek.style.transform='translate('+direction*(123-49*amount)+'%,'+(-21+14*amount)+'%) rotate('+direction*(136-92*amount)+'deg) scale('+(.46+.31*amount)+')'
}
main.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('button,a'))return
 pointer=e.pointerId;startX=e.clientX;startY=e.clientY
 main.setPointerCapture(pointer)
})
function breeze(x,y){
 $('#garnish').style.translate=x||y?x+'px '+y+'px':''
}
main.addEventListener('pointermove',e=>{
 if(!motion)return
 if(pointer===null){
  if(e.pointerType==='mouse')$('#garnish').style.translate=''
  return
 }
 if(pointer!==e.pointerId)return
 const dx=e.clientX-startX
 if(Math.abs(dx)>Math.abs(e.clientY-startY)&&Math.abs(dx)>5){
  hero.classList.add('grabbing')
  const t=Math.max(-.4,Math.min(.4,dx/hero.offsetWidth*.68))
  hero.style.transform='translateX('+(t*100)+'%) rotate('+(t*64)+'deg) scale('+(1-Math.abs(t)*.36)+')'
  breeze(t*78,-Math.abs(t)*20)
  dragPeek(dx)
 }
})
main.addEventListener('pointerleave',()=>breeze(0,0))
function releaseHero(e){
 if(pointer!==e.pointerId)return
 pointer=null
 hero.classList.remove('grabbing')
 hero.style.transform=''
 breeze(0,0)
 const x=startX-e.clientX,y=startY-e.clientY
 if(e.type==='pointerup' && Math.abs(x)>43 && Math.abs(x)>Math.abs(y)*1.18)go(idx+Math.sign(x))
 else clearPeek()
}
main.addEventListener('pointerup',releaseHero)
main.addEventListener('pointercancel',releaseHero)
main.addEventListener('lostpointercapture',releaseHero)
addEventListener('keydown',e=>{
 if(e.key==='Escape')toggleNav(false)
 if(document.querySelector('dialog[open]')||main.getBoundingClientRect().bottom<innerHeight*.5) return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  go(idx+(e.key==='ArrowRight'?1:-1))
 }
})
if(motion){
 main.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!motion)return
  const r=main.getBoundingClientRect()
  main.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3))
  main.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3))
 })
 main.addEventListener('pointerleave',()=>{main.style.setProperty('--mx',0);main.style.setProperty('--my',0)})
}
function update(){try{localStorage.brasa=JSON.stringify(qty)}catch{}$('.bag').setAttribute('aria-label','Sacola, '+(qty.reduce((a,b)=>a+b,0)+customCount())+' itens');$('#dockCount').textContent=$('#count').textContent=qty.reduce((a,b)=>a+b,0)+customCount()}
function bump(){for(const n of ['.bag','#dockCount'])playOn($(n),[{transform:'scale(1)'},{transform:'scale(1.3)',offset:.4},{transform:'scale(1)'}],480,0,'ease-out')}
function add(i,d=1){qty[i]=Math.max(0,qty[i]+d);update();if(d>0)bump();cart()}
function subtotal(){return qty.reduce((s,q,i)=>s+q*menu[i][4],0)+customCost()}
function cart(){
 let total=subtotal()
 $('#order').innerHTML=total?qty.map((q,i)=>q?'<div class="row">'+pie(i)+'<strong>'+menuName(i)+'<br>'+price(q*menu[i][4])+'</strong><button aria-label="Diminuir '+menuName(i)+'" onclick="add('+i+',-1)">−</button>'+q+'<button aria-label="Aumentar '+menuName(i)+'" onclick="add('+i+')">+</button></div>':'').join('')+customRows()+'<div class="row"><b>Subtotal</b><b>'+price(total)+'</b></div>':'Sua sacola está vazia.'
 $('#checkout').hidden=!total
 delivery()
 if(!document.querySelector('dialog[open]')){$('#cartPanel').showModal();receipt()}
}
const phone=''
function delivery(){
 const send=$('input[name=type]:checked').value==='Entrega'
 $('#destination').hidden=!send
 $('#address').required=send
 $('#next').textContent=(phone?'Confira a mensagem antes de enviar.':'Escolha o contato da pizzaria no WhatsApp e confirme o envio.')+(send?' Taxa de entrega a combinar.':'')
}
$('.fulfillment').onchange=delivery
$('#checkout').onsubmit=e=>{
 e.preventDefault()
 if(!subtotal())return
 const method=$('input[name=type]:checked').value
 const message=['Olá, Brasa Pizza! Quero pedir:',...qty.map((q,i)=>q?q+' × '+menuName(i)+' (35 cm) — '+price(q*menu[i][4]):''),...customMessages(),'Subtotal: '+price(subtotal()),method==='Entrega'?'Entrega: '+$('#address').value.trim()+' (confirmar taxa)':'Retirada na pizzaria',$('#note').value.trim()?'Obs.: '+$('#note').value.trim():'','Podem confirmar o valor e o prazo?'].filter(Boolean).join('\n')
 window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer')
}
const steps=[['A massa','Abrimos cada disco à mão, do centro para as bordas. O ar que fica nas pontas dá volume à massa no forno.'],['O molho','Espalhamos o tomate amassado em espiral. A borda fica livre para crescer e dourar.'],['O forno','A muçarela derrete no forno a lenha. A Margherita sai com folhas de manjericão fresco e um fio de azeite.']]
// Etapas do preparo. Se o cliente escolhe uma delas, ela permanece na tela.
let current=0,timer,autoStep=true,watching=false
function scheduleStep(){
 clearTimeout(timer)
 if(!autoStep||!motion||!watching||document.hidden||document.querySelector('dialog[open]'))return
 timer=setTimeout(()=>step((current+1)%steps.length,true),4900)
}
function step(i,automatic=false){
 if(!automatic)autoStep=false
 current=i
 $('#stepTitle').textContent=steps[i][0]
 $('#stepText').textContent=steps[i][1]
 document.querySelectorAll('#stage div').forEach((node,j)=>node.classList.toggle('front',j===i))
 document.querySelectorAll('.steps button').forEach((node,j)=>node.setAttribute('aria-pressed',j===i))
 if(watching){
  playOn($('#stepTitle'),[{opacity:0,transform:'translateY(25%) rotate(2deg)'},{opacity:1,transform:'none'}],590)
  playOn($('#stepText'),[{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'none'}],630,65)
 }
 scheduleStep()
}
step(0,true)
document.addEventListener('visibilitychange',scheduleStep)
motionSetting.addEventListener('change',scheduleStep)
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('close',scheduleStep))
update()

if('IntersectionObserver' in window){
 const watched=new IntersectionObserver(entries=>{
  for(const entry of entries){
   const node=entry.target, visible=entry.isIntersecting
   if(node===main){main.classList.toggle('paused',!visible);continue}
   if(node.id==='casa')node.classList.toggle('open',visible)
   if(node.id==='preparo'){watching=visible;scheduleStep()}
   node.classList.toggle('in-view',visible)
   if(!visible||!motion)continue
   if(node.tagName==='ARTICLE'){
    const delay=(Number(node.dataset.order)%(innerWidth<960?2:4))*73
    playOn(node.querySelector('.pie'),[
     {opacity:0,transform:'translateY(21%) rotate(-68deg) scale(.69)'},
     {opacity:1,transform:'translateY(-1.4%) rotate(3deg) scale(1.025)',offset:.72},
     {opacity:1,transform:'none'}
    ],960,delay)
    playOn(node.querySelector('h3'),[{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],610,delay+164)
    playOn(node.querySelector('button'),[{opacity:0,scale:'.78'},{opacity:1,scale:'1'}],520,delay+210)
   }else if(node.classList.contains('special')){
    playOn(node,[{opacity:0,transform:'translateX(-8%)'},{opacity:1,transform:'none'}],750)
    playOn(node.querySelector('.packArt'),[{transform:'translateX(80%) rotate(58deg) scale(.55)'},{transform:'none'}],970,50)
   }else if(node.id==='casa'){
    playOn(node.querySelector('h2'),[{opacity:0,transform:'translateY(16%)'},{opacity:1,transform:'none'}],880)
    playOn(node.querySelector('.lift'),[{opacity:0,transform:'translate(25%,14%) rotate(40deg) scale(.82)'},{opacity:1,transform:'none'}],1120)
   }else if(node.id==='preparo'){
    playOn($('#stage'),[{opacity:0,transform:'translate(-18%,13%) rotate(-32deg)'},{opacity:1,transform:'none'}],940)
   }else if(node.tagName==='H2'){
    playOn(node,[{opacity:0,transform:'translateY(24%)',clipPath:'inset(0 0 100% 0)'},{opacity:1,transform:'none',clipPath:'inset(0)'}],770)
   }
  }
 },{threshold:.075})
 document.querySelectorAll('#cards article').forEach((article,i)=>{
  article.dataset.order=i
  article.style.setProperty('--tempo',(31+2.4*i)+'s')
  watched.observe(article)
 })
 for(const selector of ['main','#cardapio h2','.special','#casa','#preparo'])watched.observe($(selector))
}
// Resposta imediata ao adicionar, inclusive para quem usa o teclado.
function receipt(){
 if(!motion)return
 for(const item of document.querySelectorAll('#count,#dockCount')){
  playOn(item,[{scale:'.65'},{scale:'1.32',offset:.52},{scale:'1'}],460)
 }
 if(!$('#cartPanel').open)return
 document.querySelectorAll('#order .row').forEach((row,k)=>{
  playOn(row,[{opacity:0,transform:'translateX(24px)'},{opacity:1,transform:'none'}],440,Math.min(7,k)*57)
 })
}
