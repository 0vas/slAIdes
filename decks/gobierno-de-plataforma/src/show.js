const $=id=>document.getElementById(id)
const slides=Array.from(document.querySelectorAll('section.scene'))
const pad=n=>String(n).padStart(2,'0')
const modal=document.querySelector('dialog')
const nav=document.querySelector('nav')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let at=0,step=0,hideTimer,start
for (const [i,s] of slides.entries()){
  const head=document.createElement('header')
  const mark=document.createElement('b')
  mark.textContent='{{handle}}'
  const label=document.createElement('span')
  label.textContent=s.dataset.line
  head.append(mark,label)
  const foot=document.createElement('footer')
  for(const text of ['{{name}}',pad(i+1)+' / '+slides.length]){
    const tag=document.createElement('span')
    tag.textContent=text
    foot.append(tag)
  }
  s.append(head,foot)
}
const bio=document.querySelector('.bio')
const talks=[...bio.querySelectorAll('.event')]
let talk=0,talkTimer,paused=false
function showTalk(delta){
  talk=(talk+delta+talks.length)%talks.length
  talks.forEach((card,i)=>{
    const offset=(i-talk+talks.length)%talks.length
    card.classList.toggle('active',offset===0)
    card.classList.toggle('upcoming',offset===1)
    card.classList.toggle('departing',offset===talks.length-1)
    card.setAttribute('aria-hidden',String(offset!==0))
  })
}
function syncTalks(){
  clearInterval(talkTimer)
  if(slides[at]===bio && !paused && !document.hidden && !modal.open &&
      !document.body.classList.contains('reduced') && talks.length>1){
    talkTimer=setInterval(()=>showTalk(1),2800)
  }
}
function holdTalks(value){
  paused=value
  $('holdTalks').textContent=paused?'▶':'Ⅱ'
  $('holdTalks').setAttribute('aria-label',paused?'Reanudar carrusel':'Pausar carrusel')
  syncTalks()
}
$('prevTalk').onclick=()=>{holdTalks(true);showTalk(-1)}
$('nextTalk').onclick=()=>{holdTalks(true);showTalk(1)}
$('holdTalks').onclick=()=>holdTalks(!paused)
document.addEventListener('visibilitychange',syncTalks)
modal.addEventListener('close',syncTalks)
showTalk(0)
function scale(){document.documentElement.style.setProperty('--zoom',Math.min(innerWidth/1600,innerHeight/900))}
function motion(off){
  if(off)endFlights()
  document.body.classList.toggle('reduced',off)
  syncTalks()
  $('motion').setAttribute('aria-pressed',String(off))
  $('motion').textContent=off?'Animar':'Sin movimiento'
}
// Follow the same capability from the team diagram to the AKS map and the delivery sequence.
const flights=new Set()
function endFlights(){
  for(const animation of flights) animation.cancel()
  flights.clear()
}
function positions(from,to){
  if(document.body.classList.contains('reduced')||Math.abs(to-from)!==1||
    !slides[Math.min(from,to)].matches('.capabilities,.planes'))return
  return new Map(Array.from(slides[from].querySelectorAll('use[href^="#unit-"]'),el=>
    [el.getAttribute('href'),el.getBoundingClientRect()]))
}
function connect(previous,scene){
  if(!previous)return
  // Keep labels out of the path until their blocks settle.
  const labels=scene.querySelectorAll('.aks [data-plane]>div,.assembled text,.assembled .drop,.swap b,.movingwork strong')
  for(const label of labels){
    const fade=label.animate([{opacity:0},{opacity:0,offset:.55},{opacity:1}],{duration:680})
    flights.add(fade)
    fade.onfinish=()=>flights.delete(fade)
  }
  for(const el of scene.querySelectorAll('use[href^="#unit-"]')){
    const start=previous.get(el.getAttribute('href'))
    if(!start?.width)continue
    const end=el.getBoundingClientRect()
    if(!end.width)continue
    const group=el.parentNode
    const scale=group.getScreenCTM().a
    const x=(start.x-end.x+(start.width-end.width)/2)/scale
    const y=(start.y-end.y+(start.height-end.height)/2)/scale
    const anim=group.animate([
      {transform:'translate('+x+'px,'+y+'px) scale('+start.width/end.width+')'},
      {transform:'none'}
    ],{duration:640,easing:'cubic-bezier(.22,.74,.15,1)'})
    flights.add(anim)
    anim.onfinish=()=>flights.delete(anim)
  }
}
function go(index,phase=0){
  const next=Math.max(0,Math.min(index,slides.length-1))
  endFlights()
  const previous=positions(at,next)
  const s=slides[next]
  slides[at].classList.remove('current')
  at=next
  step=Math.max(0,Math.min(phase,Number(s.dataset.steps||0)))
  s.classList.remove('s0','s1','s2')
  s.classList.add('current','s'+step)
  syncTalks()
  connect(previous,s)
  const text=pad(at+1)+' / '+slides.length
  $('counter').textContent=text+'  ▦'
  document.querySelector('.sr').textContent=text+' '+s.dataset.title
  $('progress').style.width=((at+1)*100/slides.length)+'%'
  history.replaceState(null,'','#'+(at+1))
}
function advance(d){
  if (d>0 && step<Number(slides[at].dataset.steps||0)) go(at,step+1)
  else if (d<0 && step) go(at,step-1)
  else if (slides[at+d]) go(at+d,d<0?2:0)
}
function panel(notes){
  const body=$('panel')
  body.replaceChildren()
  document.querySelector('h3').textContent=notes?slides[at].dataset.title:'Recorrido'
  body.className=notes?'script':'index'
  if(notes) body.textContent=slides[at].querySelector('.notes').textContent
  else slides.forEach((s,i)=>{
    const button=document.createElement('button')
    button.textContent=pad(i+1)+'  '+s.dataset.title
    button.onclick=()=>{modal.close();go(i)}
    body.append(button)
  })
  modal.showModal()
  syncTalks()
}
function replay(){
  slides[at].classList.remove('current')
  void slides[at].offsetWidth
  go(at)
}
function reveal(){
  nav.classList.add('visible')
  clearTimeout(hideTimer)
  hideTimer=setTimeout(()=>nav.classList.remove('visible'),2400)
}
function fromHash(){go((Number(location.hash.match(/^#\/?(\d+)$/)?.[1])||1)-1)}
$('prev').onclick=()=>advance(-1)
$('next').onclick=()=>advance(1)
$('counter').onclick=()=>panel(false)
$('again').onclick=replay
$('memo').onclick=()=>panel(true)
$('exit').onclick=()=>modal.close()
$('motion').onclick=()=>motion(!document.body.classList.contains('reduced'))
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
addEventListener('resize',scale)
addEventListener('hashchange',fromHash)
addEventListener('pointermove',reveal)
addEventListener('keydown',e=>{
  if(modal.open||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.key===' '&&e.target.closest('a,button'))return
  const k=e.key.toLowerCase()
  if(['arrowright','pagedown',' '].includes(k)) e.shiftKey?go(at+1):advance(1)
  else if(['arrowleft','pageup'].includes(k)) e.shiftKey?go(at-1):advance(-1)
  else if(k==='home')go(0)
  else if(k==='end')go(slides.length-1)
  else if(k==='n'||k==='i')panel(k==='n')
  else if(k==='r')replay()
  else if(k==='f')$('full').click()
  else if(k==='m')$('motion').click()
  else return
  e.preventDefault()
})
const stage=document.querySelector('main')
stage.addEventListener('pointerdown',e=>{start=e.clientX})
stage.addEventListener('pointerup',e=>{
  if(e.target.closest('a,button')||e.button!==0||start==null)return
  const dx=e.clientX-start
  start=null
  if(Math.abs(dx)>48)advance(dx<0?1:-1)
  else if(e.pointerType==='touch'&&e.clientY>innerHeight*.8)reveal()
  else advance(e.clientX<innerWidth*.22?-1:1)
})
scale()
motion(reduce.matches)
reduce.addEventListener('change',e=>motion(e.matches))
fromHash()
addEventListener('beforeprint',()=>{
  clearInterval(talkTimer)
  endFlights()
  for(const s of slides){
    s.classList.remove('s0','s1','s2')
    s.classList.add('s'+(s.dataset.steps||0))
  }
})
addEventListener('afterprint',()=>go(at,step))
