import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const scenes=[...html.matchAll(/<section class="scene ([^"]+)"[^>]*>(.*?)<\/section>/gs)]
const scene=name=>scenes.find(m=>m[1].split(' ').includes(name))?.[2]?.split('<aside')[0] || ''
test('organizational change follows the same product team',()=>{
 for(const frame of ['launch','selfserve']) assert.match(scene(frame),/Pagos/)
 assert.match(scene('selfserve'),/autoservicio/i)
})
test('leadership has a hierarchy and supports a dual role',()=>{
 for(const name of ['Platform Product Owner','Platform Tech Lead','Platform Engineering Lead'])assert.ok(scene('leadership').includes(name),name)
 assert.match(scene('leadership'),/PPO \+ PTL/)
})
test('one user journey crosses five planes and leads to a shared decision',()=>{
 for(const plane of ['Developer Control Plane','Integration and Delivery Plane','Dev Team Workload / Resource Plane','Monitoring and Logging Plane','Security Plane'])assert.ok(scene('planes').includes(plane),plane)
 for(const role of ['PPO','PEL','PTL','Pagos'])assert.ok(scene('leadership').includes(role),role)
})

test('PEL sits above peers, staffing transfers and self-service is reversible',async()=>{
  const {chromium}=await import('playwright-chromium')
  const browser=await chromium.launch()
  try {
    const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',offline:true})
    const open=async name=>{
      const num=scenes.findIndex(m=>m[1].split(' ').includes(name))+1
      await page.goto(new URL('../index.html#'+num,import.meta.url).href)
      await page.waitForSelector('.current.'+name)
    }
    page.setDefaultTimeout(2000)
    await open('leadership')
    const [pel,ppo,ptl]=await Promise.all(['pel','ppo','ptl'].map(k=>page.locator('.current .'+k).boundingBox()))
    assert.ok(pel.y+pel.height<ppo.y)
    assert.equal(ppo.y,ptl.y)
    assert.ok(ppo.x+ppo.width<ptl.x)
    const domains=async()=>Promise.all(['pagos','cobros'].map(k=>page.locator('.current .'+k).boundingBox()))
    const original=await domains()
    await open('topology')
    assert.deepEqual(await domains(),original)
    assert.equal(await page.locator('.current .dependency').count(),8)
    await open('moves')
    const staff=page.locator('.moves .specialist')
    const before=await staff.first().boundingBox()
    assert.equal(await staff.count(),4)
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    const pool=await page.locator('.moves .pool').boundingBox()
    for (const member of await staff.all()){
      const r=await member.boundingBox()
      assert.ok(r.x>pool.x && r.x+r.width<pool.x+pool.width && r.y>pool.y && r.y+r.height<pool.y+pool.height)
    }
    await page.keyboard.press('ArrowLeft')
    assert.deepEqual(await staff.first().boundingBox(),before)
    await open('leadership')
    assert.deepEqual(await domains(),original)
    for(const [key,visible] of [[null,1],['ArrowRight',2],['ArrowRight',3],['ArrowLeft',2],['ArrowLeft',1]]){
      if(key) await page.keyboard.press(key)
      assert.equal(await page.locator('.leadership [data-contact]:visible').count(),visible)
      assert.equal(await page.locator('.leadership .prompt:visible').count(),3-visible)
      assert.deepEqual(await page.locator('.current .ptl').boundingBox(),ptl)
    }
  }finally{await browser.close()}
})

test('core contains all five planes and names the three internal specialties',()=>{
 const map=scene('planes')
 assert.equal(map.match(/data-plane=/g)?.length,5)
 for(const pair of ['Infra · Recursos','Sec · Seguridad','SRE · Observabilidad'])assert.ok(map.includes(pair),pair)
 assert.match(map,/AKS Internal Developer Platform/)
 assert.doesNotMatch(html, /href="#(lucia|pel|ppo|ptl)"/)
})

test('the change stays below the self-service headline at every step',async()=>{
 const {chromium}=await import('playwright-chromium')
 const browser=await chromium.launch()
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  const number=scenes.findIndex(m=>m[1].includes('selfserve'))+1
  await page.goto(new URL('../index.html#'+number,import.meta.url).href)
  await page.evaluate(()=>document.fonts.ready)
  const title=await page.locator('.selfserve h2').boundingBox()
  for(let step=0;step<3;step++){
   if(step)await page.keyboard.press('ArrowRight')
   const block=await page.locator('.selfserve .drop').boundingBox()
   assert.ok(block.y>title.y+title.height)
  }
 }finally{await browser.close()}
})

test('the five blocks assemble into the AKS map in reference order',async()=>{
 const {chromium}=await import('playwright-chromium')
 const b=await chromium.launch()
 try{
  const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  const number=scenes.findIndex(m=>m[1].includes('planes'))+1
  await p.goto(new URL('../index.html#'+number,import.meta.url).href)
  assert.equal(await p.locator('.planes [data-plane] use').count(),5)
  const [control,delivery,resource,monitoring,security]=await Promise.all(['dev','ci','infra','sre','sec'].map(key=>p.locator('[data-plane="'+key+'"]').boundingBox()))
  assert.ok(control.y+control.height<delivery.y && control.width>delivery.width)
  assert.ok(resource.x>delivery.x+delivery.width && resource.height===delivery.height && resource.y===delivery.y)
  assert.ok(resource.y+resource.height<monitoring.y && monitoring.y+monitoring.height<security.y)
  for(const band of [monitoring,security]) assert.ok(band.x===control.x && band.width===control.width)
  for(const key of ['dev','ci','infra','sre','sec'])assert.ok(await p.locator('.front use[href="#unit-'+key+'"]').count())
 }finally{await b.close()}
})

test('five blocks follow the deployment, reduced motion skips the transfer',async()=>{
  const {chromium}=await import('playwright-chromium')
  const b=await chromium.launch()
  try{
    const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'})
    const map=scenes.findIndex(m=>m[1].includes('planes'))+1
    await p.goto(new URL('../index.html#'+map,import.meta.url).href)
    const count=()=>p.evaluate(()=>{
      const transfers=document.getAnimations().filter(a=>a.effect.target.matches('.flight'))
      transfers.forEach(a=>a.finish())
      return transfers.length
    })
    await p.keyboard.press('Shift+ArrowRight')
    assert.equal(await count(),5)
    await p.keyboard.press('m')
    await p.keyboard.press('Shift+ArrowLeft')
    assert.equal(await count(),0)
    assert.equal(await p.locator('.planes.current').count(),1)
  }finally{await b.close()}
})

test('closing assembly adds to the same five planes and separates product ownership',()=>{
  const pieces=[]
  for(const [name,keys] of [['step4',['infra','sec','sre','ci','dev']],['step5',['pagos','cobros']]]){
    pieces.push(...keys)
    assert.deepEqual([...scene(name).matchAll(/data-brick="(\w+)"/g)].map(m=>m[1]),pieces)
  }
})

test('the leader can trace one launch from the opportunity to a test of adoption',()=>{
  assert.equal(scenes.length,26)
  assert.match(scenes[1][1],/bio/)
  assert.match(scene('launch'),/enlace/i)
  assert.match(scene('minimum'),/Thinnest Viable Platform/)
  assert.match(scene('measure'),/autonomía/i)
  assert.match(scene('decision'),/Cobros/)
  assert.doesNotMatch(html,/72 horas|tres días|jefatura|24 horas/i)
  assert.match(scene('decision'),/github.com\/0vas\/slAIdes/)
})

test('the two books explain how interactions and product ownership change',()=>{
  const story=scenes.map(m=>m[2]).join(' ')
  assert.doesNotMatch(story,/piloto|dos semanas|semana [12]/i)
  for (const term of ['carga cognitiva','Colaboración','Facilitación','Como servicio'])assert.ok(scene('interactions').includes(term),term)
  for (const term of ['Platform Engineering','usuarios','Pagos','Cobros'])assert.ok(scene('vision').includes(term),term)
  assert.match(scene('leadership'),/modelo propuesto/i)
  assert.match(scene('backlogs'),/compartido/i)
  assert.match(scene('step5'),/producto/i)
})

test('one platform roadmap groups work by outcome while preserving each specialty',async()=>{
  for(const term of ['Pagos','Cobros','PPO','PEL','PTL'])assert.ok(scene('backlogs').includes(term),term)
  assert.match(scene('backlogs'),/Después/)
  for(const term of ['QA prepara','Cobros restaura','SRE comprueba','Infra','Sec'])assert.ok(scene('plans').includes(term),term)
  const {chromium}=await import('playwright-chromium')
  const browser=await chromium.launch()
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
    const number=scenes.findIndex(m=>m[1].includes('backlogs'))+1
    await page.goto(new URL('../index.html#'+number,import.meta.url).href)
    const tiles=page.locator('.current [data-result]')
    assert.equal(await tiles.count(),6)
    const positions=()=>tiles.evaluateAll(list=>list.map(el=>el.getBoundingClientRect().y))
    const start=await positions()
    assert.notEqual(start[0],start[1])
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    const end=await positions()
    assert.deepEqual(end.slice(0,3),[end[0],end[0],end[0]])
    assert.deepEqual(end.slice(3),[end[3],end[3],end[3]])
    assert.ok(end[0]<end[3])
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    assert.deepEqual(await positions(),start)
  }finally{await browser.close()}
})

test('vision, technical feasibility and orchestration stay distinct through the final landscape',()=>{
  assert.match(scene('leadership'),/PPO.*visión/is)
  assert.match(scene('leadership'),/PEL.*orquesta/is)
  assert.match(scene('backlogs'),/PTL.*permiso/is)
  const map=scene('planes')
  const control=map.slice(map.indexOf('data-plane="dev"'),map.indexOf('data-plane="ci"'))
  assert.match(control,/Internal Developer Portal/)
  assert.doesNotMatch(control,/GitHub/)
  assert.match(map.slice(map.indexOf('data-plane="ci"'),map.indexOf('data-plane="infra"')),/GitHub Actions/)
  assert.match(scenes.at(-2)[1],/landscape/)
  const end=scene('landscape')
  for(const word of ['PEL','PPO','PTL','Pagos','Cobros','Roadmap','Infra','Sec','SRE']) assert.ok(end.includes(word),word)
  assert.equal(end.match(/href="#unit-/g)?.length,5)
})

test('executive map connects users to the core and both safeguards span the journey',()=>{
  const map=scene('landscape')
  for(const term of ['FinOps','Soporte','IDP','GitHub Actions','AKS','Zero Trust','trazas','042']) assert.ok(map.includes(term),term)
  assert.equal(map.match(/class="cross-plane"/g)?.length,2)
  assert.match(map,/class="feedback"/)
})

test('one Platform Engineer role spans five specializations and the executive map',()=>{
  const role=scene('lanes')
  assert.match(role,/Platform Engineer/)
  assert.match(role,/Diseñan, construyen y operan/)
  for(const plane of ['dev','ci','infra','sre','sec']) assert.ok(role.includes('href="#unit-'+plane+'"'))
  assert.match(scene('landscape'),/Platform Engineers/)
})

test('the shared outcome clears the role caption at presentation size',async()=>{
  const {chromium}=await import('playwright-chromium')
  const browser=await chromium.launch()
  try {
    const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
    const number=scenes.findIndex(m=>m[1].split(' ').includes('lanes'))+1
    await page.goto(new URL('../index.html#'+number,import.meta.url).href)
    await page.evaluate(()=>document.fonts.ready)
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    const diagram=await page.locator('.lanes .cutaway').boundingBox()
    const caption=await page.locator('.lanes .bottom').boundingBox()
    assert.ok(diagram.y+diagram.height+8<caption.y)
  } finally {await browser.close()}
})

test('speaker carousel loops locally, pauses and respects motion and print',async()=>{
  const {chromium}=await import('playwright-chromium')
  const browser=await chromium.launch()
  try{
    const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'})
    await p.clock.install()
    await p.goto(new URL('../index.html#2',import.meta.url).href)
    const current=()=>p.locator('.bio .event.active b').allTextContents()
    const events=await p.locator('.bio .event b').allTextContents()
    assert.ok(events.length>=3)
    const first=await current()
    await p.clock.fastForward(3000)
    assert.deepEqual(await current(),[events[1]])
    await p.locator('#holdTalks').click()
    await p.clock.fastForward(6000)
    assert.deepEqual(await current(),[events[1]])
    await p.keyboard.press('m')
    for(let i=2;i<=events.length;i++){
      await p.locator('#nextTalk').click()
      assert.deepEqual(await current(),[events[i%events.length]])
    }
    await p.locator('#prevTalk').click()
    await p.clock.fastForward(5000)
    assert.deepEqual(await current(),[events.at(-1)])
    assert.equal(await p.locator('.current.bio').count(),1)
    await p.emulateMedia({media:'print'})
    assert.equal(await p.locator('.event:visible').count(),1)
    await p.emulateMedia({media:'screen'})
    await p.keyboard.press('ArrowRight')
    assert.equal(await p.locator('.current.launch').count(),1)
  }finally{await browser.close()}
})

test('the company decides what to share, fund and revisit in that order',()=>{
  const order=['capabilities','moves','vision','leadership','capacity','backlogs','plans','planes','selfserve','measure']
  const positions=order.map(name=>scenes.findIndex(m=>m[1].split(' ').includes(name)))
  assert.ok(positions.every((n,i)=>n>=0 && (!i || n>positions[i-1])))
  assert.match(scene('capabilities'),/mantenimiento/i)
  assert.match(scene('measure'),/3 de 8.*6 de 8.*README/is)
  assert.match(scene('landscape'),/comando.*opcional/is)
})

test('one leadership scene resolves both requests before committing capacity',()=>{
  const sequence=['capabilities','minimum','moves','mindset','vision','leadership','capacity','lanes','backlogs']
  const positions=sequence.map(key=>scenes.findIndex(s=>s[1].split(' ').includes(key)))
  assert.deepEqual(positions,[8,9,10,11,12,13,14,15,16])
  assert.equal(scenes.filter(s=>/\b(leadership|dual|dialogue)\b/.test(s[1])).length,1)
  for(const term of ['Pagos','Cobros','PPO + PTL','comando','portal','orquesta'])assert.ok(scene('leadership').includes(term),term)
  const notes=JSON.parse(readFileSync(new URL('./notes.json',import.meta.url),'utf8'))
  assert.equal(notes.length,scenes.length)
  assert.match(notes[13],/modelo propuesto/i)
  assert.match(notes[7],/TT 5.*7/)
  assert.match(notes[12],/Platform Engineering · caps. 5.*10/)
})

test('the product decision leads to a blocked recovery, a shared roadmap and evidence',()=>{
  assert.match(scene('vision'),/visión del PPO/i)
  assert.match(scene('leadership'),/implementa/i)
  for(const duty of ['Consultoría','Asesoría','Auditoría'])assert.ok(scene('capacity').includes(duty))
  assert.match(scene('backlogs'),/Pagos.*sin permiso/is)
  assert.match(scene('plans'),/Cobros.*v2.*v1.*traza/is)
  assert.doesNotMatch(scene('plans'),/crossplan/)
  assert.match(scene("measure"),/PPO aplaza el portal.*PEL reserva tiempo/)
})

test('infrastructure can assign the shared work without losing operational coverage',()=>{
  for(const name of ['topology','moves','lanes','landscape']){
    for(const skill of ['DevOps','Portal','SRE','QA'])assert.ok(scene(name).includes(skill),name+' '+skill)
  }
  assert.match(scene('moves'),/guardia/i)
  assert.match(scene('plans'),/QA.*Cobros/is)
  assert.match(scene('step4'),/compatibilidad/i)
  assert.match(scene('step5'),/Pagos verifica.*no duplique el cobro/i)
})

test('book synthesis distinguishes source chapters from the local leadership model',()=>{
  assert.match(scene('books'),/carga cognitiva/i)
  assert.match(scene('books'),/producto interno/i)
  const notes=JSON.parse(readFileSync(new URL('./notes.json',import.meta.url),'utf8'))
  assert.match(notes[5],/Team Topologies.*cap[í.]?[^0-9]*3/i)
  assert.match(notes[12],/Platform Engineering.*5.*10/)
  assert.match(notes[13],/modelo propuesto/i)
  assert.match(notes[25],/Team Topologies.*Platform Engineering/s)
})

test('IT owns the IDP and the portal is only one access channel',()=>{
  for(const key of ['front','launch','vision','backlogs','planes','measure','landscape','decision'])
    assert.match(scene(key),/\bIDP\b/,key)
  assert.match(scene('launch'),/Taller Luna.*Enlace de pago.*Pagos.*IDP/is)
  assert.match(scene('front'),/Internal Developer Platform/)
  assert.doesNotMatch(html,/Portal \(IDP\)/i)
})
