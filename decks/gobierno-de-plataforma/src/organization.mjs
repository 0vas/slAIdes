// The product branch stays anchored while the technology branch is reorganized.
const domains = `
  <path class="reports" d="M164 73V98H15V389H48M15 196H48"/>
  <rect x="0" y="7" width="328" height="66" rx="33" fill="#f6dfc5"/>
  <text x="164" y="49" fill="#28162f" font-size="26">Equipos de negocio</text>
  <g class="pagos">
    <rect x="48" y="139" width="280" height="114" rx="19" fill="#f6dfc5"/>
    <text x="188" y="207" fill="#28162f">Pagos</text>

  </g>
  <g class="cobros">
    <rect x="48" y="332" width="280" height="114" rx="19" fill="#ffabc8"/>
    <text x="188" y="400" fill="#28162f">Cobros</text>

  </g>`

const specialties = [
  ['ci','DevOps','Prepara el despliegue','Mantiene el entorno','#ffa67f'],
  ['dev','Portal','Explica cómo publicar','Mantiene el catálogo','#d6beff'],
  ['sre','SRE','Busca la señal de fallo','Cubre la guardia','#74dfbf'],
  ['qa','QA','Ensaya la recuperación','Prueba casos de riesgo','#ffd46d']
]

function areas(transfer) {
  return `
    <rect x="875" y="7" width="474" height="66" rx="33" fill="#d6beff"/>
    <text x="1112" y="49" fill="#251535" font-size="27">Infraestructura</text>
    <path class="reports" d="M1349 40H1400V456H1337M1400 126H1337M1400 236H1337M1400 346H1337"/>
    ${transfer ? `<g data-show="1">
      <path class="reports" d="M875 40H603V95"/>
      <rect class="pool" x="394" y="95" width="418" height="401" rx="32" fill="#31234d" stroke="#c7acff" stroke-width="3"/>
      <text x="603" y="146" fill="#d9c4ff">PEL · Plataforma</text>
      <text x="603" y="182" class="detail">Una prioridad común</text>
      <path class="reports" d="M603 201V243"/>
      <text x="603" y="433" font-size="26">Publicar y recuperar</text>
      <text x="603" y="468" class="detail">sin pedir ayuda</text>
    </g>` : [196,389].map((y,i)=>`<g data-show="${i+1}">${specialties.map((_,j)=>`<path class="dependency" d="M330 ${y} C510 ${y} 590 ${126+j*110} 825 ${126+j*110}"/>`).join('')}</g>`).join('')}
    ${specialties.map(([key,name,task,ongoing,color],i)=>{
      const y=126+i*110
      return `<rect x="970" y="${y-46}" width="367" height="92" rx="18" fill="#352844"/>
        <text x="1154" y="${y-5}" fill="${color}">${name}</text>
        <text x="1154" y="${y+31}" class="detail ${transfer?'oldtask':''}">${task}</text>
        ${transfer?`<text x="1154" y="${y+31}" class="detail" data-show="2">${ongoing}</text>`:''}
        <g class="specialist" style="--dx:${409+i*98-833}px;--dy:${250-y+48}px">
          <g class="flight"><use href="#unit-${key}" transform="translate(833 ${y-48}) scale(.35)"/></g>
          ${transfer?`<text data-show="2" x="880" y="${y+73}" font-size="21" fill="${color}">${name}</text>`:''}
        </g>`
    }).join('')}`
}

export function organization(stage) {
  return `<svg class="orgchart" viewBox="0 0 1428 510" text-anchor="middle" fill="#fff">${domains}${areas(stage === 'transfer')}</svg>`
}
