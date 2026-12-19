(() => {
  const intro = document.getElementById('brasa-intro')
  if (!intro.showModal) return
  const find = sel => intro.querySelector(sel)
  const button = find('.intro-open')
  const canvas = find('#embers')
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let frame, kill, show, curtain, lift, flyer, flyAnim, began = false, revealed = false, launched = false
  const event = name => dispatchEvent(new Event('brasa:'+name))
  intro.querySelectorAll('.vapor i').forEach((p,i)=>p.style.setProperty('--i',i))
  // Campo térmico pequeno. O calor sobe e se espalha com o movimento do ar.
  const flames=find('.flames'), flameCtx=flames.getContext('2d')
  const fw=flames.width,fh=flames.height, heat=new Float32Array(fw*fh)
  const pixels=flameCtx?.createImageData(fw,fh)
  function glow(t) {
    if(!pixels)return
    for(let y=0;y<fh;y++){
      const air=Math.sin(1.36*t+y*.101)*1.55
      const taper=Math.min(1,(fh-y)/19)
      for(let x=1;x<fw-1;x++){
        const i=y*fw+x, p=4*i
        let value
        if(y>fh-6){
          const band=.55+.22*Math.sin(x*.17+t*2.1)+.21*Math.sin(x*.39-t*3)
          value=(band+Math.random()*.49)*Math.sin(Math.PI*x/fw)
        }else{
          const j=i+fw*(2+Math.floor(Math.random()*3))+Math.round(air+Math.random()*1.6-.8)
          value=Math.max(0,(heat[j]+heat[j+1]+heat[j-1]+heat[j+fw])*.247-Math.random()*.034)
        }
        heat[i]=value
        const k=Math.min(1,Math.max(0,(value-.18)*1.38))
        pixels.data[p]=255*k
        pixels.data[p+1]=186*k*k
        pixels.data[p+2]=42*k*k*k
        pixels.data[p+3]=255*taper*Math.min(1,y/24)
      }
    }
    flameCtx.putImageData(pixels,0,0)
  }
  function fire() {
    cancelAnimationFrame(frame)
    if (!ctx || !intro.open || reduced.matches) return
    const w = canvas.width = innerWidth, h = canvas.height = innerHeight
    const sparks = Array.from({length:w<700 ? 45 : 85},(_,i)=>{
      const near = i % 3 === 0
      return {
        x:near?Math.random()*.21:Math.random(),
        y:near?.44:.51+Math.random()*.59,
        reach:near?.38:.35+Math.random()*.58,
        r:.6+Math.random()*1.72,
        start:Math.random(), period:2800+Math.random()*4900
      }
    })
    let previous = 0
    function paint(now) {
      frame = requestAnimationFrame(paint)
      if(now - previous < 30) return
      previous = now
      glow(now*.001)
      ctx.clearRect(0,0,w,h)
      ctx.globalCompositeOperation = 'lighter'
      for(const p of sparks) {
        const u = (p.start + now/p.period)%1
        const x = (p.x+u*.061)*w + Math.sin(u*8 + p.start*18)*16
        const y = (p.y - u*p.reach)*h
        const a = (.57 + .34*Math.sin(21*u+p.r*13))*Math.sin(u*Math.PI)
        ctx.globalAlpha = Math.max(0,a)
        ctx.shadowBlur = 7; ctx.shadowColor = '#ff7300'
        ctx.fillStyle = p.r>1.5?'#ffac41':'#ffde92'
        ctx.beginPath()
        ctx.ellipse(x,y,p.r*.6,p.r*1.3,.44*Math.sin(10*u),0,Math.PI*2)
        ctx.fill()
      }
    }
    frame = requestAnimationFrame(paint)
  }
  function cleanFlyer() {
    flyAnim = null
    flyer?.remove(); flyer = null
    const pie = find('.hotPie'); if (pie) pie.style.visibility = ''
    window.brasaFly = false
  }
  // A pizza da caixa sobe, gira diante das cortinas e pousa onde fica a pizza do site.
  function launchPizza() {
    const hero = document.getElementById('hero'), src = find('.hotPie')
    const home = !location.hash || location.hash === '#inicio'
    if (!hero || !src || reduced.matches || !home || !Element.prototype.animate) return
    const t = hero.getBoundingClientRect(), s = src.getBoundingClientRect()
    if (!t.width || !s.width) return
    window.brasaFly = true
    src.style.visibility = 'hidden'
    flyer = document.createElement('div'); flyer.className = 'flyer'; flyer.setAttribute('aria-hidden','true')
    flyer.style.cssText = 'left:'+t.left+'px;top:'+t.top+'px;width:'+t.width+'px;height:'+t.height+'px'
    flyer.innerHTML = '<i class="halo"></i><div class="tilt"><div class="pizza" style="background-image:url(img/margherita.webp)"></div></div>'
    intro.append(flyer)
    const dx = s.left + s.width/2 - (t.left + t.width/2), dy = s.top + s.height/2 - (t.top + t.height/2)
    const k = s.width / t.width, H = innerHeight, D = 3000
    const o = {duration:D, fill:'both'}
    const lastOne = 'cubic-bezier(.3,.9,.3,1)'
    flyAnim = flyer.animate([
      {transform:'translate('+dx+'px,'+dy+'px) scale('+k+')', opacity:0, easing:'cubic-bezier(.2,.8,.3,1)'},
      {offset:.07, opacity:1},
      {offset:.3, transform:'translate('+dx*.8+'px,'+(dy-H*.2)+'px) scale('+Math.max(k*1.5,.95)+')', easing:'ease-in-out'},
      {offset:.62, transform:'translate('+dx*.12+'px,'+(-H*.045)+'px) scale(1.13)', easing:'ease-in-out'},
      {offset:.82, transform:'translate(0,'+(-H*.012)+'px) scale(1.07)', easing:lastOne},
      {transform:'none', opacity:1}
    ], o)
    flyer.querySelector('.tilt').animate([
      {transform:'rotateX(62deg)', easing:'ease-out'},
      {offset:.34, transform:'rotateX(8deg)'},
      {offset:.62, transform:'rotateX(-14deg) rotateY(10deg)', easing:'ease-in-out'},
      {offset:.82, transform:'rotateX(6deg) rotateY(-5deg)'},
      {transform:'rotateX(0) rotateY(0)'}
    ], o)
    flyer.querySelector('.pizza').animate([
      {transform:'rotate(0deg)', easing:'cubic-bezier(.3,.4,.4,1)'},
      {transform:'rotate(720deg)'}
    ], o)
    flyer.querySelector('.halo').animate([
      {opacity:0, transform:'scale(.5)'},
      {offset:.3, opacity:.95, transform:'scale(1)'},
      {offset:.7, opacity:.75, transform:'scale(1.15)'},
      {opacity:0, transform:'scale(1.3)'}
    ], o)
  }
  function reveal() {
    if (revealed) return
    revealed = true
    cancelAnimationFrame(frame)
    event('reveal')
  }
  function finish() {
    if (!intro.open) return
    clearTimeout(kill); clearTimeout(show); clearTimeout(curtain)
    cancelAnimationFrame(frame)
    if (!revealed && began && !reduced.matches) reveal()
    clearTimeout(lift)
    cleanFlyer()
    intro.close()
    intro.classList.remove('playing','quiet-curtain','quiet-reveal')
    const hash=location.hash.slice(1)
    if(hash && hash!=='montar')document.getElementById(hash)?.scrollIntoView({behavior:'instant'})
    document.querySelector('main')?.focus({preventScroll:true})
    event('intro-finished')
  }
  function openBox(){
    if(began || !intro.open) return
    began = true
    button.setAttribute('aria-disabled','true')
    find('.feedback').textContent='Abrindo a caixa de pizza'
    intro.classList.add('playing')
    if (reduced.matches) {
      curtain=setTimeout(()=>intro.classList.add('quiet-curtain'),940)
      show=setTimeout(()=>{intro.classList.add('quiet-reveal');reveal()},1500)
      kill=setTimeout(finish,2070)
      return
    }
    lift=setTimeout(launchPizza,880)
    show=setTimeout(reveal,2500)
    kill=setTimeout(finish,4900)
  }
  function play() {
    if (intro.open) return
    began = revealed = false
    button.removeAttribute('aria-disabled')
    find('.feedback').textContent=''
    cleanFlyer()
    intro.showModal()
    if(!launched && !location.hash)window.scrollTo({top:0,behavior:'instant'})
    launched=true
    fire()
  }
  intro.addEventListener('animationend', e=>{
    if(e.animationName!=='raiseRight') return
    if(flyAnim) flyAnim.finished.then(finish,finish)
    else finish()
  })
  intro.addEventListener('cancel', e=>e.preventDefault())
  intro.addEventListener('close', ()=>cancelAnimationFrame(frame))
  button.onclick = find('.camera').onclick = openBox
  document.getElementById('replay').onclick=()=>{
    try{history.replaceState(null,'','#inicio')}catch{}
    window.scrollTo({top:0,behavior:'instant'})
    if (typeof go === 'function') go(0,false)
    play()
  }
  window.addEventListener('resize',()=>{if (intro.open && !revealed) fire()})
  reduced.addEventListener('change',()=>{if(!began && intro.open) fire()})
  play()
})()
