// The scene is decorative. All planner functions work without animation.
const Experience = (() => {
  const by = selector => document.querySelector(selector)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const storageKey = 'daylight.2027.scenery'
  const scenes = {
    Glow:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
    Rain:'M6 15a4 4 0 0 1 0-8 6 6 0 0 1 11.6 1A3.5 3.5 0 1 1 18 15M10 14l-2 5m7-5-3 8m6-4-1 2',
    Snow:'M12 2v20M8 4l4 3 4-3m0 16-4-3-4 3M3 7l18 10M3 12l4-3-1-4m12 14-1-4 4-3M3 17 21 7M6 19l1-4-4-3m18 0-4-3 1-4',
    Stars:'M10 2Q10 11 2 12Q10 13 10 22Q11 13 18 12Q11 11 10 2ZM19 2v6m-3-3h6m0 11v4m-2-2h4'
  }
  const svg = d => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
  let mode='Glow', paused=false
  try {
    const saved=JSON.parse(localStorage.getItem(storageKey))
    if(Object.hasOwn(scenes,saved?.mode)) mode=saved.mode
    paused=!!saved?.paused
  } catch {}
  const motion=()=>!paused && !reduced.matches
  const landscape=by('.landscape')
  // Shift the view outside the window independently of the reader.
  window.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse' || !motion() || innerWidth<931)return
    const x=(.5-event.clientX/innerWidth)*16
    landscape.style.setProperty('--drift',x.toFixed(1)+'px')
  },{passive:true})
  let toastTimer
  function toast(text){
    const el=by('#toast')
    el.textContent=text
    clearTimeout(toastTimer)
    toastTimer=setTimeout(()=>el.textContent='',3600)
  }

  const canvas=by('#sky')
  const ctx=canvas.getContext('2d')
  const particles=Array.from({length:120},()=>({
    x:Math.random()*1440, y:Math.random()*440, r:Math.random(), phase:Math.random()*6.28
  }))
  let frame, last=0, elapsed=0, visible=true
  function resize(){
    const scale=Math.min(devicePixelRatio,1.7)
    canvas.width=Math.round(canvas.clientWidth*scale)
    canvas.height=Math.round(canvas.clientHeight*scale)
    ctx?.setTransform(canvas.width/1440,0,0,canvas.height/440,0,0)
    redraw()
  }
  function dot(x,y,r,opacity,color='#fff'){
    ctx.globalAlpha=opacity
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.arc(x,y,r,0,2*Math.PI)
    ctx.fill()
  }
  // Weather drifts behind the reader and desk.
  const cloud=new Path2D('M-20 0q3-8 23-8 3-19 25-16 9-26 39-17 29-47 65-2 8 9 8 19 24-1 27 13 26 1 28 11Z')
  const clouds=[[25,170,.86,6],[670,134,.55,9],[1224,184,.9,5],[955,186,.5,7],[474,242,.73,8],[1353,130,.47,11],[221,92,.39,4]]
  function scenery(t){
    ctx.save()
    const mist=ctx.createLinearGradient(0,-62,0,0)
    mist.addColorStop(0,'#ffffff')
    mist.addColorStop(1,'#fff3ff9c')
    ctx.fillStyle=mist
    ctx.globalAlpha=mode==='Rain' ? .6 : .85
    for(const [x,y,scale,speed] of clouds){
      ctx.save()
      const left=(x+220+speed*t)%1680-220
      ctx.translate(left,y+Math.sin(t*.5+x)*3)
      ctx.scale(scale,scale)
      ctx.fill(cloud)
      ctx.restore()
    }
    // A small flock glides above the ridge, with staggered wingbeats.
    if(mode==='Glow'){
      const lead=(t*36+1000)%1680-90
      ctx.lineWidth=2.1
      ctx.strokeStyle='#514574'
      ctx.globalAlpha=.74
      for(const [dx,dy,size] of [[0,0,1],[-26,-12,.8],[-44,6,.65]]){
        const x=lead+dx,y=77+dy+Math.sin(t*.7+dx*.02)*12
        const wing=5*Math.sin(t*4+dx)+2
        ctx.beginPath()
        ctx.moveTo(x-10*size,y-wing*size)
        ctx.quadraticCurveTo(x-4*size,y-3*size,x,y+2*size)
        ctx.quadraticCurveTo(x+4*size,y-3*size,x+10*size,y-wing*size)
        ctx.stroke()
      }
    }
    ctx.restore()
  }
  function draw(t){
    if(!ctx) return
    ctx.clearRect(0,0,1440,440)
    ctx.lineCap='round'
    scenery(t)
    ctx.strokeStyle='#fff'
    for(const [i,p] of particles.entries()){
      const phase=t*1.6+p.phase
      if(mode==='Rain'){
        const y=(p.y+t*(216+125*p.r))%454-10
        const x=p.x-y*.23+70
        ctx.globalAlpha=.24+p.r*.44
        ctx.lineWidth=1.6
        ctx.beginPath()
        ctx.moveTo(x,y)
        ctx.lineTo(x-3,y+13)
        ctx.stroke()
      }else if(mode==='Snow'){
        dot(p.x+12*Math.sin(phase*.5), (p.y+t*(12+23*p.r))%448-4,1+p.r*3,.4+p.r*.55)
      }else if(i<30 || mode==='Stars'){
        const y=p.y*.67
        if(p.x>240 && p.x<675 && y<260) continue
        const light=(1+Math.sin(phase))*.5
        dot(p.x,y,.7+light*1.5,.35+.65*light)
        if(i%4===0)dot(p.x,y,3+5*light,.2*light)
      }else if(i<49){
        const x=p.x+19*Math.sin(phase*.4), y=370+45*p.r+7*Math.cos(phase)
        dot(x,y,6,.15,'#dcfff0')
        dot(x,y,2,.6+.37*Math.cos(phase))
      }
    }
    if(mode==='Stars'){
      const s=(t%7)/1.3
      if(s<1){
        const x=1320-s*364,y=24+s*155
        ctx.globalAlpha=Math.sin(s*Math.PI)
        const tail=ctx.createLinearGradient(x,y,x+100,y-43)
        tail.addColorStop(0,'white')
        tail.addColorStop(1,'transparent')
        ctx.strokeStyle=tail
        ctx.lineWidth=2.8
        ctx.beginPath()
        ctx.moveTo(x,y)
        ctx.lineTo(x+100,y-43)
        ctx.stroke()
      }
    }
    ctx.globalAlpha=1
  }
  function tick(now){
    if(now-last>=33){
      elapsed+=Math.min(now-last,80)/1000
      last=now
      draw(elapsed)
    }
    frame=requestAnimationFrame(tick)
  }
  function redraw(){
    cancelAnimationFrame(frame)
    draw(elapsed)
    if(motion() && visible && !document.hidden && ctx) frame=requestAnimationFrame(tick)
  }
  function apply(){
    document.body.dataset.scene=mode
    document.body.classList.toggle('still',!motion())
    for(const button of by('.weather').children){
      button.setAttribute('aria-pressed',button.dataset.scene===mode)
    }
    redraw()
  }
  function store(){
    try{ localStorage.setItem(storageKey,JSON.stringify({mode,paused})) }catch{}
    apply()
  }
  by('.weather').innerHTML=Object.entries(scenes).map(([name,path])=>
    '<button type="button" title="'+name+'" aria-label="'+name+' scenery" data-scene="'+name+'">'+svg(path)+'</button>'
  ).join('')
  by('.weather').addEventListener('click',event=>{
    const button=event.target.closest('button')
    if(button){mode=button.dataset.scene;store()}
  })
  reduced.addEventListener('change',apply)
  document.addEventListener('visibilitychange',redraw)
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    redraw()
  }).observe(canvas)
  apply()

  function celebrate(el){
    if(!motion() || !el.animate)return
    const {left,top,width,height}=el.getBoundingClientRect()
    for(let i=0;i<15;i++){
      const piece=document.createElement('div')
      piece.className='confetti'
      piece.style.left=left+width/2+'px'
      piece.style.top=top+height/2+'px'
      piece.style.background=['#ff7ae3','#96e4d1','#a980fa','#548cc8'][i%4]
      document.body.append(piece)
      const x=Math.cos(i*2.4)*(30+Math.random()*42)
      const y=-30-Math.random()*68
      const anim=piece.animate([
        {transform:'translate(0,0)',opacity:1},
        {transform:'translate('+x+'px,'+y+'px) rotate(135deg)',opacity:1,offset:.5},
        {transform:'translate('+x*1.3+'px,16px) rotate(320deg)',opacity:0}
      ],{duration:650+Math.random()*250,easing:'ease-out'})
      anim.onfinish=()=>piece.remove()
    }
  }

  // A deadline avoids drift when the browser throttles background tabs.
  const timer=by('#focus')
  const launcher=by('.timer-launch')
  const clock=svg('M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 2h6M12 9v5l3 2M18 6l2-2')
  let seconds=1500, remaining=seconds, deadline=0, interval
  function updateTimer(){
    if(deadline){
      remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000))
      if(!remaining){
        clearInterval(interval)
        deadline=0
        toast('Focus session complete. Take a stretch!')
        Reminders.notify('focus','Focus session complete. Take a stretch!')
        celebrate(launcher)
      }
    }
    const value=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0')
    const label=deadline || remaining!==seconds?value:'Focus timer'
    launcher.innerHTML=clock+'<span>'+label+'</span>'
    launcher.setAttribute('aria-label','Focus timer · '+value)
    launcher.classList.toggle('running',!!deadline)
    if(!timer.open)return
    by('#dial').textContent=value
    by('#dial').style.setProperty('--time',remaining/seconds*100+'%')
    by('#start').textContent=deadline?'Pause':remaining && remaining!==seconds?'Resume':'Start'
  }
  function showTimer(){
    timer.innerHTML='<h2>Focus timer</h2><div id="dial" role="timer"></div>'+
      '<div class="durations">'+[5,15,25,50].map(n=>'<button data-minutes="'+n+'" aria-pressed="'+(n*60===seconds)+'">'+n+' min</button>').join('')+'</div>'+
      '<div class="controls"><button id="start" class="solid">Start</button><button id="reset">Reset</button><button id="dismiss">Close</button></div>'
    timer.showModal()
    updateTimer()
  }
  launcher.addEventListener('click',showTimer)
  timer.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(!button)return
    if(button.id==='dismiss')return timer.close()
    clearInterval(interval)
    if(button.id==='start' && !deadline){
      if(!remaining) remaining=seconds
      deadline=Date.now()+remaining*1000
      interval=setInterval(updateTimer,500)
    }else{
      if(button.dataset.minutes){
        seconds=Number(button.dataset.minutes)*60
        for(const preset of timer.querySelectorAll('[data-minutes]'))preset.setAttribute('aria-pressed',preset===button)
      }
      if(button.id==='start')updateTimer()
      else remaining=seconds
      deadline=0
    }
    updateTimer()
  })
  updateTimer()
  return {celebrate,toast,motion,paused:()=>paused,pause:value=>{paused=value;store()}}
})()
