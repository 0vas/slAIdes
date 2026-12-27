import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const scenes=[...html.matchAll(/<section class="scene ([^"]+)"[^>]*>(.*?)<\/section>/gs)]
const scene=name=>scenes.find(m=>m[1].split(' ').includes(name))?.[2]?.split('<aside')[0] || ''
test('organizational change follows the same product team',()=>{
 for(const frame of ['silos','selfserve']) assert.match(scene(frame),/Pagos/)
 assert.match(scene('selfserve'),/autoservicio/i)
})
test('leadership has a hierarchy and supports a dual role',()=>{
 for(const name of ['Platform Product Owner','Platform Tech Lead','Platform Engineering Lead'])assert.ok(scene('leadership').includes(name),name)
 assert.match(scene('dual'),/PPO \+ PTL/)
})
test('one user journey crosses five planes and leads to a shared decision',()=>{
 for(const plane of ['Developer Control Plane','Integration and Delivery Plane','Dev Team Workload / Resource Plane','Monitoring and Logging Plane','Security Plane'])assert.ok(scene('planes').includes(plane),plane)
 for(const role of ['PPO','PEL','PTL','Pagos'])assert.ok(scene('dialogue').includes(role),role)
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
    assert.equal(await page.locator('.current .dependency').count(),6)
    await open('moves')
    const staff=page.locator('.moves .specialist')
    const before=await staff.first().boundingBox()
    assert.equal(await staff.count(),3)
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    const pool=await page.locator('.moves .pool').boundingBox()
    for (const member of await staff.all()){
      const r=await member.boundingBox()
      assert.ok(r.x>pool.x && r.x+r.width<pool.x+pool.width && r.y>pool.y && r.y+r.height<pool.y+pool.height)
    }
    await page.keyboard.press('ArrowLeft')
    assert.deepEqual(await staff.first().boundingBox(),before)
    await open('dialogue')
    assert.deepEqual(await domains(),original)
    for(const role of ["PPO","PTL","PEL"]){
      assert.ok(await page.locator('.dialogue [data-contact="'+role+'"]').isVisible())
      if(role!=="PEL")await page.keyboard.press('ArrowRight')
    }
    await open('release')
    const result=page.locator('.console b')
    assert.ok(!await result.isVisible())
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    assert.ok(await result.isVisible())
    await page.keyboard.press('ArrowLeft')
    assert.ok(!await result.isVisible())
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
  const steps=[['infra'],['sec','sre'],['ci'],['dev'],['pagos','cobros']]
  for(const [i,step] of steps.entries()){
    pieces.push(...step)
    const frame=scene("step"+(i+1))
    assert.deepEqual([...frame.matchAll(/data-brick="(\w+)"/g)].map(m=>m[1]),pieces)
    assert.doesNotMatch(frame,/90 días|80 %|12 casos/)
  }
})

test('the two books explain how interactions and product ownership change',()=>{
  const story=scenes.map(m=>m[2]).join(' ')
  assert.doesNotMatch(story,/piloto|dos semanas|semana [12]/i)
  for (const term of ['carga cognitiva','Colaboración','Facilitación','Como servicio'])assert.ok(scene('interactions').includes(term),term)
  for (const term of ['Platform Engineering','usuarios','Pagos','Cobros'])assert.ok(scene('vision').includes(term),term)
  assert.match(scene('leadership'),/modelo propuesto/i)
  assert.match(scene('roadmap'),/retirar/i)
  assert.match(scene('step5'),/producto/i)
})

test('one platform roadmap groups work by outcome while preserving each specialty',async()=>{
  for(const term of ['Pagos','Cobros','PPO','PEL','PTL'])assert.ok(scene('priorities').includes(term),term)
  for(const term of ['Ahora','Después','Al migrar'])assert.ok(scene('roadmap').includes(term),term)
  for(const term of ['Producto','Ingeniería','Operación','Infra','Sec','SRE'])assert.ok(scene('plans').includes(term),term)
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
  assert.match(scene('dialogue'),/PPO.*visión/is)
  assert.match(scene('dialogue'),/PEL.*orquesta/is)
  assert.match(scene('priorities'),/PTL.*v17/is)
  const map=scene('planes')
  const control=map.slice(map.indexOf('data-plane="dev"'),map.indexOf('data-plane="ci"'))
  assert.match(control,/Internal Developer Portal/)
  assert.doesNotMatch(control,/GitHub/)
  assert.match(map.slice(map.indexOf('data-plane="ci"'),map.indexOf('data-plane="infra"')),/GitHub Actions/)
  assert.match(scenes.at(-1)[1],/landscape/)
  const end=scene('landscape')
  for(const word of ['PEL','PPO','PTL','Pagos','Cobros','Roadmap','Infra','Sec','SRE','slAIdes']) assert.ok(end.includes(word),word)
  assert.equal(end.match(/href="#unit-/g)?.length,5)
})

test('executive map connects users to the core and both safeguards span the journey',()=>{
  const map=scene('landscape')
  for(const term of ['FinOps','Soporte','IDP','GitHub Actions','AKS','Zero Trust','trazas','v17','v18']) assert.ok(map.includes(term),term)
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
    assert.equal(await p.locator('.current.silos').count(),1)
  }finally{await browser.close()}
})
