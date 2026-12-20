(() => {
  const intro = document.getElementById('brasa-intro')
  if (!intro.showModal) return
  const find = sel => intro.querySelector(sel)
  const button = find('.intro-open')
  const canvas = find('#embers')
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let frame, kill, show, curtain, began = false, revealed = false, launched = false
  const event = name => dispatchEvent(new Event('brasa:'+name))
  intro.querySelectorAll('.vapor i').forEach((p,i)=>p.style.setProperty('--i',i))
  // Campo térmico pequeno. O calor sobe e se espalha com o movimento do ar.
  const flames=find('.flames'), flameCtx=flames.getContext('2d')
  const fw=flames.width,fh=flames.height, heat=new Float32Array(fw*fh)
  const pixels=flameCtx?.createImageData(fw,fh)
  // Calculado de novo em tela dividida, mudança de orientação e revisita.
  const camera = find('.camera'), pizza = find('.hotPie')
  const hero = document.getElementById('hero')
  function dock(){
    const from = camera.getBoundingClientRect(), to = hero.getBoundingClientRect()
    const delta = to.top + to.height / 2 - from.top - from.height / 2
    if (!pizza.offsetWidth || !to.width) return
    // Antes de abrir o veludo, reservar o alto da cena para a assinatura.
    const h = intro.clientHeight || innerHeight
    // A versão vertical tem uma faixa de ilustrações abaixo da pizza.
    const w = intro.clientWidth || innerWidth
    const portrait = w / h <= 4/5, square = !portrait && w / h <= 4/3
    const center = portrait ? .485 : square ? .532 : .575
    const displayY = h * center - from.top - from.height / 2
    const displayWidth = Math.min(w * (portrait ? .644 : square ? .403 : .41),
      h * (portrait ? .365 : square ? .51 : .55),to.width * 1.05)
    intro.style.setProperty('--display-y',displayY+'px')
    intro.style.setProperty('--display-size',displayWidth/pizza.offsetWidth)
    intro.style.setProperty('--land-size',to.width/pizza.offsetWidth)
    intro.style.setProperty('--dock-y',delta+'px')
    intro.style.setProperty('--lift-y',(delta - to.width * .055)+'px')
  }
  const letters=find('.wordmark')
  letters.replaceChildren(...Array.from(letters.textContent,(ch,i)=>{
    const glyph=document.createElement('span')
    glyph.textContent=ch===' '?'\u00a0':ch
    glyph.style.setProperty('--n',i)
    return glyph
  }))
  intro.addEventListener('pointermove',e=>{
    if(began||e.pointerType!=='mouse'||reduced.matches)return
    const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5
    camera.style.setProperty('--lean',x*6+'deg')
    camera.style.setProperty('--tilt',-y*4+'deg')
    find('.interior').style.translate=(-x*1.3)+'% '+(-y*1.2)+'%'
  })
  intro.addEventListener('pointerleave',()=>{
    camera.style.removeProperty('--lean')
    camera.style.removeProperty('--tilt')
    find('.interior').style.translate=''
  })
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
    const sparks = Array.from({length:w<700 ? 61 : 108},(_,i)=>{
      const near = i % 3 === 0
      return {
        x:near?Math.random()*.21:Math.random(),
        y:near?.44:.51+Math.random()*.59,
        reach:near?.38:.35+Math.random()*.58,
        r:.65+Math.random()*2.05,
        start:Math.random(), period:1750+Math.random()*3500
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
    intro.close()
    find('.lift-garnish').replaceChildren()
    intro.classList.remove('playing','quiet-curtain','quiet-reveal')
    const hash=location.hash.slice(1)
    if(hash && hash!=='montar')document.getElementById(hash)?.scrollIntoView({behavior:'instant'})
    document.querySelector('main')?.focus({preventScroll:true})
    event('intro-finished')
  }
  function openBox(){
    if(began || !intro.open) return
    began = true
    dock()
    event('open')
    button.setAttribute('aria-disabled','true')
    find('.feedback').textContent='Abrindo a caixa de pizza'
    intro.classList.add('playing')
    if(!reduced.matches) event('toss')
    if (reduced.matches) {
      curtain=setTimeout(()=>intro.classList.add('quiet-curtain'),940)
      show=setTimeout(()=>{intro.classList.add('quiet-reveal');reveal()},2640)
      kill=setTimeout(finish,3200)
      return
    }
    show=setTimeout(reveal,3430)
    kill=setTimeout(finish,5130)
  }
  function play() {
    if (intro.open) return
    began = revealed = false
    button.removeAttribute('aria-disabled')
    find('.feedback').textContent=''
    intro.showModal()
    if(!launched && (!location.hash || location.hash==='#inicio'))window.scrollTo({top:0,behavior:'instant'})
    launched=true
    fire()
  }
  intro.addEventListener('animationend', e=>{if(e.animationName==='raiseRight') finish()})
  intro.addEventListener('cancel', e=>e.preventDefault())
  intro.addEventListener('close', ()=>cancelAnimationFrame(frame))
  button.onclick = find('.camera').onclick = openBox
  document.getElementById('replay').onclick=()=>{
    try{history.replaceState(null,'','#inicio')}catch{}
    window.scrollTo({top:0,behavior:'instant'})
    play()
  }
  window.addEventListener('resize',()=>{if (intro.open) { if(!revealed) fire(); dock() }})
  reduced.addEventListener('change',()=>{if(!began && intro.open) fire()})
  play()
})()
