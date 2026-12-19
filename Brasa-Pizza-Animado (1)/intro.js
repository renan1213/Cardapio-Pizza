(() => {
  const intro = document.getElementById('brasa-intro')
  if (!intro.showModal) return
  const find = sel => intro.querySelector(sel)
  const button = find('.intro-open')
  const canvas = find('#embers')
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  // Os dois cortes já incluem fogo, tampa e cortinas no tempo das animações.
  const speaker = find('.sound-toggle')
  const track = new Audio()
  track.preload = 'auto'
  let soundOn = true, shortCut
  try { soundOn = localStorage.getItem('brasaSom') !== '0' } catch {}
  function syncSound() {
    track.muted = !soundOn || document.hidden
    speaker.setAttribute('aria-pressed',String(soundOn))
    speaker.title = soundOn ? 'Silenciar efeitos' : 'Ativar efeitos'
  }
  function prepareSound() {
    if (shortCut !== reduced.matches) {
      shortCut = reduced.matches
      track.src = shortCut ? 'sons/suave.mp3' : 'sons/abertura.mp3'
    }
    syncSound()
  }
  function startSound(at = 0) {
    try {
      track.currentTime = at
      track.play()?.catch(() => speaker.classList.remove('sounding'))
    } catch { /* O restante da abertura independe do suporte a áudio. */ }
  }
  track.addEventListener('playing', () => speaker.classList.add('sounding'))
  for (const eventName of ['pause', 'ended', 'error']) {
    track.addEventListener(eventName, () => speaker.classList.remove('sounding'))
  }
  let clickedAt
  speaker.onclick = () => {
    soundOn = !soundOn
    syncSound()
    try { localStorage.setItem('brasaSom', soundOn ? '1' : '0') } catch {}
    if (began && soundOn && track.paused && !track.ended) {
      startSound((performance.now() - clickedAt) / 1000)
    }
  }
  document.addEventListener('visibilitychange', syncSound)
  window.addEventListener('pagehide', () => track.pause())
  let frame, kill, show, curtain, began = false, revealed = false, launched = false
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
    track.pause()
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
    clickedAt = performance.now()
    prepareSound()
    // O play ocorre no próprio gesto do usuário, inclusive no celular.
    if (soundOn) startSound()
    else { try { track.currentTime = 0 } catch {} }
    button.setAttribute('aria-disabled','true')
    find('.feedback').textContent='Abrindo a caixa de pizza'
    intro.classList.add('playing')
    if (reduced.matches) {
      curtain=setTimeout(()=>intro.classList.add('quiet-curtain'),940)
      show=setTimeout(()=>{intro.classList.add('quiet-reveal');reveal()},1500)
      kill=setTimeout(finish,2070)
      return
    }
    show=setTimeout(reveal,2300)
    kill=setTimeout(finish,3800)
  }
  function play() {
    if (intro.open) return
    began = revealed = false
    button.removeAttribute('aria-disabled')
    find('.feedback').textContent=''
    prepareSound()
    intro.showModal()
    if(!launched && !location.hash)window.scrollTo({top:0,behavior:'instant'})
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
  window.addEventListener('resize',()=>{if (intro.open && !revealed) fire()})
  reduced.addEventListener('change',()=>{if(!began && intro.open) {prepareSound();fire()}})
  play()
})()
