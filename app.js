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
const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches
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
 if(!motion || !element.animate) return
 transitions.get(element)?.cancel()
 const anim=element.animate(frames,{duration,delay,easing,fill:'backwards'})
 transitions.set(element,anim)
 return anim
}
function fit(){
 const amount=innerWidth*.9 / Math.max(heading.offsetWidth,1)
 heading.style.setProperty('--scale',Math.min(1.17,amount))
}
function dress(index,animate,dir){
 toppings.forEach((el,k)=>{
  el.style.backgroundImage='url('+asset(garnish[index][k])+')'
  el.style.setProperty('--cycle',(4+.44*k)+'s')
  el.style.setProperty('--delay',(-k*.92)+'s')
  if(!animate)return
  const x=[-34,-20,21,24,29,-26,33][k],y=[-20,-36,-22,-14,-17,22,19][k]
  playOn(el,[
   {opacity:0,transform:'translate('+x+'vw,'+y+'vh) rotate('+dir*(260+k*37)+'deg) scale(.3)'},
   {opacity:1,offset:.5},
   {offset:.78,transform:'translate('+(-x*.04)+'vw,'+(-y*.05)+'vh) rotate('+(-dir*14)+'deg) scale(1.14)'},
   {opacity:1,transform:'none'}
  ],1000+30*k,20+50*k,'cubic-bezier(.2,.8,.25,1)')
 })
}
function ring(){
 if(!motion||!main.animate)return
 const r=document.createElement('i');r.className='ring';r.setAttribute('aria-hidden','true')
 main.append(r)
 r.animate([{opacity:.65,transform:'scale(.82)'},{opacity:0,transform:'scale(1.55)'}],{duration:900,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>r.remove()
}
let leaving
// A rotação fica no disco. A entrada e a saída agem no suporte externo.
function changeHero(index,dir,animate,first=false){
 if(leaving){leaving.remove();leaving=null}
 if(animate && !first && motion && active.animate){
  const old=active.cloneNode(true), frozen=old.firstElementChild
  const snapshot=getComputedStyle(active)
  const start={transform:snapshot.transform,opacity:snapshot.opacity}
  frozen.style.transform=getComputedStyle(disc).transform
  frozen.style.animation='none'
  old.classList.add('leaving')
  hero.prepend(old)
  leaving=old
  const out=old.animate([start,
   {offset:.5,opacity:.78,transform:'translate('+(-dir*38)+'%,10%) rotate('+(-dir*35)+'deg) scale(.83)'},
   {opacity:0,transform:'translate('+(-dir*88)+'%,35%) rotate('+(-dir*88)+'deg) scale(.54)'}
  ],{duration:530,easing:'cubic-bezier(.34,0,.45,1)',fill:'forwards'})
  out.onfinish=()=>{old.remove();if(leaving===old)leaving=null}
 }
 disc.style.backgroundImage='url('+asset(menu[index][7])+')'
 if(!animate)return
 ring()
 playOn(active,[
  {opacity:0,transform:'translate('+(first?0:dir*104)+'%,'+(first?68:20)+'%) rotate('+(first?-63:dir*190)+'deg) scale(.45)'},
  {opacity:1,offset:.34},
  {offset:.66,transform:'translate('+(-dir*3)+'%,-4%) rotate('+(-dir*9)+'deg) scale(1.09)'},
  {offset:.84,transform:'translate('+(dir*.8)+'%,.6%) rotate('+(dir*2)+'deg) scale(.985)'},
  {opacity:1,transform:'none'}
 ],first?1250:1050,first?0:45,'cubic-bezier(.19,.74,.24,1)')
}
function animateCopy(direction,first=false){
 playOn(heading,[{opacity:0,translate:'calc(-50% + '+(direction*10)+'vw) 34%',clipPath:'inset(0 0 100% 0)'},{opacity:1,translate:'-50% 0',clipPath:'inset(0)'}],820,first?75:0)
 document.querySelectorAll('#thumbs button').forEach((b,k)=>{if(first)playOn(b,[{opacity:0,transform:'translateY(24px) scale(.6)'},{opacity:1,transform:'none'}],520,500+k*55,'cubic-bezier(.2,.9,.3,1.3)')})
 document.querySelectorAll('.num,#name,#desc,.portion,#items div').forEach((node,k)=>{
  playOn(node,[{opacity:0,transform:'translate('+(node.closest('.right')?direction*34:-direction*0)+'px,'+(node.closest('.right')?0:24)+'px) scale(.96)'},{opacity:1,transform:'none'}],640,60+k*55,'cubic-bezier(.2,.9,.3,1.1)')
 })
 playOn($('#buy span'),[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],490,60)
 if(first){
  playOn($('header'),[{opacity:0,transform:'translateY(-60%)'},{opacity:1,transform:'none'}],790,220)
  playOn($('.actions'),[{opacity:0,transform:'translateY(130%)'},{opacity:1,transform:'none'}],680,310)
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
 idx=next

 let [,name,desc,items,cost,bg,ink]=menu[idx]
 main.style.setProperty('--bg',bg)
 main.style.setProperty('--ink',ink)
 document.querySelector('meta[name="theme-color"]').content=bg
 $('#progress').style.setProperty('--amount',(idx+1)/menu.length)
 $('.wheel b').textContent=idx===menu.length-1?'Ver cardápio':'Role para trocar'
 heading.textContent=shortTitle[idx]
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
 dress(idx,true,1)
 // Se a pizza da caixa está voando, a do site espera o pouso.
 if(window.brasaFly) active.style.opacity=0
 else changeHero(idx,1,true,true)
 animateCopy(1,true)
})
addEventListener('brasa:intro-finished',()=>{
 sync()
 if(active.style.opacity==='0'){
  active.style.opacity=''
  disc.style.animation='none';void disc.offsetWidth;disc.style.animation=''
  playOn(active,[{transform:'scale(1.045)'},{transform:'scale(.99)',offset:.6},{transform:'none'}],620,0,'ease-out')
  ring()
 }
})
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
main.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('button,a'))return
 pointer=e.pointerId;startX=e.clientX;startY=e.clientY
 main.setPointerCapture(pointer)
})
main.addEventListener('pointermove',e=>{
 if(!motion||pointer!==e.pointerId)return
 const dx=e.clientX-startX
 if(Math.abs(dx)>Math.abs(e.clientY-startY)){
  hero.classList.add('grabbing')
  hero.style.transform='translateX('+Math.max(-100,Math.min(100,dx*.45))+'px) rotate('+dx*.08+'deg)'
 }
})
function releaseHero(e){
 if(pointer!==e.pointerId)return
 pointer=null
 hero.classList.remove('grabbing')
 hero.style.transform=''
 const x=startX-e.clientX,y=startY-e.clientY
 if(e.type==='pointerup' && Math.abs(x)>43 && Math.abs(x)>Math.abs(y)*1.18)go(idx+Math.sign(x))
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
  if(e.pointerType!=='mouse')return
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
 if(!document.querySelector('dialog[open]'))$('#cartPanel').showModal()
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
let current=0,timer
function step(i){
 clearInterval(timer)
 current=i
 $('#stepTitle').textContent=steps[i][0]
 $('#stepText').textContent=steps[i][1]
 document.querySelectorAll('#stage div').forEach((el,j)=>el.classList.toggle('front',j===i))
 document.querySelectorAll('.steps button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
}
step(0)
if(motion&&'IntersectionObserver' in window){
 const show=new IntersectionObserver(entries=>{for(const e of entries){
 if(e.target.id==='casa')e.target.classList.toggle('open',e.isIntersecting)
 else if(e.isIntersecting&&current<2)timer=setInterval(()=>{const n=current+1;step(n);if(n<2)timer=setInterval(()=>step(2),4000)},4000)
 else clearInterval(timer)
 }},{threshold:.28})
 show.observe($('#preparo'));show.observe($('#casa'))
}
update()
if(motion&&'IntersectionObserver' in window){let observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.animate([{transform:'translateY(70px) rotate(-20deg)',opacity:0},{opacity:1}],{duration:820,easing:'ease-out'});observer.unobserve(e.target)}}));document.querySelectorAll('article .pie').forEach(el=>observer.observe(el))}

if(motion&&'IntersectionObserver' in window){
 const rise=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!e.isIntersecting)return
  const n=[...e.target.parentNode.children].indexOf(e.target)
  e.target.animate([{opacity:0,transform:'translateY(56px) scale(.97)'},{opacity:1,transform:'none'}],{duration:760,delay:(n%4)*90,easing:'cubic-bezier(.2,.8,.25,1)',fill:'backwards'})
  rise.unobserve(e.target)
 }),{threshold:.12})
 document.querySelectorAll('#cardapio small,#cardapio h2,.special,#cards article,#casa>div,#preparo .prepText,#stage').forEach(el=>rise.observe(el))
 document.querySelectorAll('#cards article .pie').forEach((el,n)=>el.style.setProperty('--n',n))
}
