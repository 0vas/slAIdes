import { createServer } from 'vite'
import vue from '@vitejs/plugin-vue'
import { renderToString } from 'vue/server-renderer'
import { createSSRApp } from 'vue'
import { fileURLToPath } from 'node:url'
import {organization} from './organization.mjs'
import {assembly, assemblyArt} from './assembly.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
const file = path => new URL(path,import.meta.url)
const read = path => readFileSync(file(path),'utf8')
const data = (path,type) => 'data:'+type+';base64,'+readFileSync(file(path)).toString('base64')
const who = JSON.parse(read('../../../data/speaker/speaker.json'))
const esc = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const {education,talks}=JSON.parse(read('../../../data/speaker/background.es.json'))
const media = '../public/media/'
const notes = JSON.parse(read('notes.json'))
const scenes = read('scenes.html').trim().split(/(?=<section class="scene)/)
if (notes.length !== scenes.length) throw Error('Each scene needs a speaker note')
const art = read('blueprint.svg')+assemblyArt
// Pre-render the Vue scene so the projector needs neither a server nor a CDN.
async function renderDecision() {
  const vite = await createServer({
    root: fileURLToPath(file('.')), configFile: false, plugins: [vue()],
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true }
  })
  try {
    const { default: Decision } = await vite.ssrLoadModule('/CoreDecision.vue')
    return await renderToString(createSSRApp(Decision))
  } finally {
    await vite.close()
  }
}
const values = {
  decisionMap: await renderDecision(),
  education:education.map(({school,detail})=>`<p><b>${esc(school)}</b>${esc(detail)}</p>`).join(''),
  talks:talks.map(({label,event,topic})=>`<article class="event"><small>${esc(label)}</small><b>${esc(event)}</b><p>${esc(topic)}</p></article>`).join(''),
  tagline:esc(who.roles[0]),
  community:esc(who.roles.slice(1,3).join(' · ').replace('Investigador colaborador en ','')),

  ...Object.fromEntries(['before','transfer'].map(stage=>[stage,organization(stage)])),
  ...Object.fromEntries([1,2,3,4,5].map(i=>['assembly'+i, assembly(i)])),
  inter:data('../../../shelf/fonts/inter.woff2','font/woff2'),
  anton:data('../../../shelf/fonts/anton.woff2','font/woff2'),
  portrait:data(media+'oscar.jpg','image/jpeg'), tt:data(media+'tt.webp','image/webp'), pe:data(media+'pe.jpg','image/jpeg'),
  qr:data('../../../data/speaker/linkedin-qr.svg','image/svg+xml'),
  name:esc(who.name), speakerTitle:esc(who.name).replace(' ', '<br>'), headline:esc(who.headline), company:esc(who.organization),
  linkedinHandle:esc(who.linkedin.handle.replace(/^in\//,'@')),
  handle:esc(who.profiles.find(p=>p.label==='GitHub').value), linkedin:esc(who.linkedin.url),
}
const content=scenes.map((s,i)=>s.replace('</section>', '<aside class="notes">'+esc(notes[i])+'</aside></section>')).join('\n')
const licenses=['anton','inter'].map(font=>read('../../../shelf/fonts/'+font+'-LICENSE.txt')).join('\n')
const html='<!doctype html><!--'+licenses+'--><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>La IDP es el producto de IT</title><style>'+read('poster.css')+'</style></head><body>'+art+'<main>'+content+'</main>'+read('controls.html')+'<script>'+read('show.js')+'</script></body></html>'
writeFileSync(file('../index.html'),html.replace(/{{(\w+)}}/g,(_,key)=>{
  if (!(key in values)) throw Error(key)
  return values[key].replace(/[ \t]+$/gm, "")
}))
