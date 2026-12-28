// One fitted model for the closing sequence. A stud is one unit on the oblique grid.
const parts = [
  ['infra', 1, 0, 0, 8, '#78caff', 'Recursos', 'INFRA'],
  ['sec', 2, 0.5, 0, 8, '#ffcf60', 'Seguridad', 'SEC'],
  ['sre', 2, 1, 0, 8, '#6ae3bc', 'Observabilidad', 'SRE'],
  ['ci', 3, 2, 0, 8, '#ff956b', 'Integración y entrega', 'CI/CD'],
  ['dev', 4, 3, 0, 8, '#b69aff', 'Control del desarrollador', 'CLI + API'],
  ['pagos', 5, 4, 0, 4, '#f5ede6', 'Pagos', ''],
  ['cobros', 5, 4, 4, 4, '#ffa4c7', 'Cobros', '']
]

function studs(columns) {
  const pins = []
  for (let j=0; j<4; j++) {
    for (let i=0; i<columns; i++) {
      const x=(i+.5)*80-(j+.5)*48
      const y=(i+.5)*24+(j+.5)*29
      pins.push(`<g transform="translate(${x} ${y})">
        <ellipse cx="3" cy="4" rx="24" ry="13" fill="#180c32" opacity=".23"/>
        <path d="M-21 -14v14a21 11 0 0 0 42 0v-14Z" fill="currentColor"/>
        <path d="M-21 -14v14a21 11 0 0 0 42 0v-14Z" fill="url(#pinShade)"/>
        <ellipse cy="-14" rx="21" ry="11" fill="currentColor" stroke="white" stroke-opacity=".36" stroke-width="1.5"/>
        <path d="M-18 -17Q-11 -25 5 -24" fill="none" stroke="white" opacity=".6" stroke-width="2"/>
      </g>`)
    }
  }
  return pins.join('')
}

function brick([key,stage,level,offset,cols,color,title,short]) {
  const thickness=stage===2?46:92
  const w=80*cols, h=24*cols
  return `<g id="brick-${key}" transform="translate(${211+offset*80} ${438-level*92+offset*24})" color="${color}">
    <path d="M0 0L${w} ${h}l-192 116l-${w} -${h}Z" fill="currentColor" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linejoin="round"/>
    ${studs(cols)}
    <g transform="translate(-192 116) skewY(16.699)">
      <rect width="${w}" height="${thickness}" rx="4" fill="currentColor"/>
      <rect width="${w}" height="${thickness}" rx="4" fill="url(#brickShade)" stroke="#241626" stroke-opacity=".4" stroke-width="2"/>
      <path d="M4 3H${w-4}" stroke="white" stroke-width="3" opacity=".55"/>
      <text x="${w/2}" y="${thickness/2+14}" text-anchor="middle" fill="#20152c" style="font:830 ${stage===2?34:43}px Inter">${title}</text>
    </g>
    <g transform="translate(${w-192} ${h+116}) skewY(-31.14)">
      <rect width="192" height="${thickness}" rx="4" fill="currentColor"/>
      <rect width="192" height="${thickness}" rx="4" fill="#1c103a" fill-opacity=".51" stroke="#231532" stroke-width="2"/>
      <text x="96" y="${thickness/2+11}" text-anchor="middle" fill="white" style="font:800 29px Menlo,monospace">${short}</text>
    </g>
  </g>`
}

export const assemblyArt = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="pinShade"><stop stop-color="#fff" stop-opacity=".2"/><stop offset=".27" stop-color="#2d193a" stop-opacity=".15"/><stop offset="1" stop-color="#1a082a" stop-opacity=".52"/></linearGradient>
  <linearGradient id="brickShade" x2=".05" y2="1"><stop stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#411234" stop-opacity=".19"/></linearGradient>
  ${parts.map(brick).join('')}
</defs></svg>`

export function assembly(stage) {
  const active = parts.filter(part=>part[1]<=stage)
  const layers = active.map(([key,at])=>`<g data-brick="${key}" class="${at===stage?'snap':'fixed'}"><use href="#brick-${key}"/></g>`)
  return `<svg class="assembly" viewBox="0 0 875 870" role="img" aria-label="${active.map(p=>p[6]).join(', ')}">
    <path d="M2 664L211 537L866 734L659 862Z" fill="#080410" opacity=".65"/>
    ${layers.join('')}
  </svg>`
}
