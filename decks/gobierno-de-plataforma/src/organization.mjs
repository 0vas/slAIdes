// The product branch stays anchored while the technology branch is reorganized.
const domains = `
  <path class="reports" d="M164 73V98H15V389H48M15 196H48"/>
  <rect x="0" y="7" width="328" height="66" rx="33" fill="#f6dfc5"/>
  <text x="164" y="49" fill="#28162f" font-size="26">Dir. de Producto</text>
  <g class="pagos">
    <rect x="48" y="139" width="280" height="114" rx="19" fill="#f6dfc5"/>
    <text x="188" y="207" fill="#28162f">Pagos</text>

  </g>
  <g class="cobros">
    <rect x="48" y="332" width="280" height="114" rx="19" fill="#ffabc8"/>
    <text x="188" y="400" fill="#28162f">Cobros</text>

  </g>`

const specialties = [
  ['infra','Infra','Prepara el entorno','#80caff'],
  ['sec','Sec','Revisa los permisos','#ffd46d'],
  ['sre','SRE','Configura las alertas','#74dfbf']
]

function areas(transfer) {
  return `
    <rect x="875" y="7" width="474" height="66" rx="33" fill="#d6beff"/>
    <text x="1112" y="49" fill="#251535" font-size="27">Dirección de Tecnología</text>
    <path class="reports" d="M1349 40H1400V421H1337M1400 160H1337M1400 290H1337"/>
    ${transfer ? `<g data-show="1">
      <path class="reports" d="M875 40H603V95"/>
      <rect class="pool" x="394" y="95" width="418" height="401" rx="32" fill="#31234d" stroke="#c7acff" stroke-width="3"/>
      <text x="603" y="146" fill="#d9c4ff">PEL · Plataforma</text>
      <text x="603" y="182" class="detail">Un equipo estable</text>
      <path class="reports" d="M603 201V243"/>
      <text x="603" y="433" font-size="26">Ruta de entrega</text>
      <text x="603" y="468" class="detail">compartida</text>
    </g>` : [196,389].map((y,i)=>`<g data-show="${i+1}">${specialties.map((_,j)=>`<path class="dependency" d="M330 ${y} C510 ${y} 590 ${160+j*130} 825 ${160+j*130}"/>`).join('')}</g>`).join('')}
    ${specialties.map(([key,name,task,color],i)=>{
      const y=160+i*130
      return `<rect x="970" y="${y-54}" width="367" height="108" rx="18" fill="#352844"/>
        <text x="1154" y="${y-5}" fill="${color}">Jefatura de ${name}</text>
        <text x="1154" y="${y+31}" class="detail ${transfer?'oldtask':''}">${task}</text>
        ${transfer?`<text x="1154" y="${y+31}" class="detail" data-show="2">Otros servicios</text>`:''}
        <g class="specialist" style="--dx:${426+i*122-833}px;--dy:${252-y+57}px">
          <g class="flight"><use href="#unit-${key}" transform="translate(833 ${y-57}) scale(.41)"/></g>
          ${transfer?`<text data-show="2" x="888" y="${y+83}" font-size="24" fill="${color}">${name}</text>`:''}
        </g>`
    }).join('')}`
}

const leadership = `
  <rect x="793" y="7" width="454" height="60" rx="30" fill="#d6beff"/>
  <text x="1020" y="46" fill="#251535" font-size="26">Dirección de Tecnología</text>
  <path class="reports" d="M1020 67V95M1020 207V236M814 265V236H1226V265"/>
  <g class="pel">
    <rect x="800" y="95" width="440" height="112" rx="17" fill="#533579"/>
    <text x="1020" y="142">PEL</text>
    <text x="1020" y="180" class="detail">Platform Engineering Lead</text>
  </g>
  <g class="ppo">
    <rect x="616" y="265" width="396" height="112" rx="17" fill="#64304e"/>
    <text x="814" y="312">PPO</text>
    <text x="814" y="350" class="detail">Platform Product Owner</text>
  </g>
  <g class="ptl">
    <rect x="1028" y="265" width="396" height="112" rx="17" fill="#255453"/>
    <text x="1226" y="312">PTL</text>
    <text x="1226" y="350" class="detail">Platform Tech Lead</text>
  </g>
  <rect x="616" y="409" width="808" height="80" rx="16" fill="#392a50"/>
  <text x="1020" y="458" font-size="27">Core · Entrega + Infra + Sec + SRE</text>
  <g data-show="1">
    <path class="dependency" d="M328 196Q452 196 452 347V449H614M328 389H452"/>
    <text x="468" y="492" font-size="23" fill="#ffd2a5">Autoservicio</text>
  </g>`

const conversations = [
 ['PPO','#ffabc8','Visión de producto','Que cada equipo pueda recuperarse','sin depender de un operador.'],
 ['PTL','#74dfbf','Diseño técnico','Conservar la versión anterior','y probar la vuelta atrás.'],
 ['PEL','#d6beff','Orquestación','Coordinar especialistas y guardia','para ensayar con ambos equipos.']
].map(([role,color,title,a,b],i)=>{
 const y=86+i*166
 return `<g data-contact="${role}" ${i?'data-show="'+i+'"':''}>
   ${i===2?'<path class="dependency" d="M448 389V418"/>':''}
   <path d="M448 ${y}H552M535 ${y-10}L553 ${y}L535 ${y+10}M465 ${y-10}L448 ${y}L465 ${y+10}" fill="none" stroke="${color}" stroke-width="4"/>
   <circle cx="622" cy="${y}" r="60" fill="${color}"/>
   <text x="622" y="${y+11}" fill="#23142e">${role}</text>
   <g text-anchor="start">
    <text x="725" y="${y-34}" fill="${color}">${title}</text>
    <text x="725" y="${y+8}" class="detail">${a}</text>
    <text x="725" y="${y+43}" class="detail">${b}</text>
   </g>
 </g>`
}).join('')

export function organization(stage) {
 const right = {
   before:()=>areas(false),
   transfer:()=>areas(true),
   core:()=>leadership,
   contacts:()=>`<path class="dependency" d="M328 196H448V86M328 389H448V196"/>${conversations}`
 }
 const left=stage==='contacts' ? domains
   .replace('y="207"','y="184"').replace('>Pagos</text>','>Pagos</text><text x="188" y="224" fill="#381e33" class="detail">«Un botón»</text>')
   .replace('y="400"','y="377"').replace('>Cobros</text>','>Cobros</text><text x="188" y="417" fill="#381e33" class="detail">«Soporte 24/7»</text>') : domains
 return `<svg class="orgchart" viewBox="0 0 1428 510" text-anchor="middle" fill="#fff">${left}${right[stage]()}</svg>`
}
