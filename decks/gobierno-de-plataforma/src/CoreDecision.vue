<script setup>
const requests = [
  { team: 'Pagos', ask: '«Un comando»', color: '#f6dfc5', y: 139 },
  { team: 'Cobros', ask: '«Un portal»', color: '#ffabc8', y: 332 }
]
const roles = [
  { id: 'PPO', name: 'Platform Product Owner', action: 'Define la visión de la IDP', result: 'Autonomía al publicar', x: 790, y: 302, color: '#ffabc8' },
  { id: 'PTL', name: 'Platform Tech Lead', ask: '¿Cómo lo hacemos?', action: 'Diseña e implementa', result: 'Reversión compatible', x: 1212, y: 302, color: '#89e5c8' },
  { id: 'PEL', name: 'Platform Engineering Lead', ask: '¿Quién lo sostiene?', action: 'Orquesta el core', result: 'Personas y proceso', x: 1001, y: 78, color: '#d4b8ff' }
]
</script>

<template>
  <div class="orgkey"><span>Peticiones de usuarios de la IDP</span><span>Modelo propuesto</span></div>
  <svg class="orgchart" viewBox="0 0 1428 510" text-anchor="middle" fill="#fff" role="img"
    aria-label="Pagos y Cobros aportan evidencia. El PEL dirige al PPO y al PTL, pares que pueden compartir una misma persona.">
    <path class="reports" d="M164 73V98H15V389H48M15 196H48"/>
    <rect width="328" y="7" height="66" rx="33" fill="#f6dfc5"/>
    <text x="164" y="49" fill="#28162f" font-size="26">Usuarios</text>
    <g v-for="r in requests" :key="r.team" :class="r.team.toLowerCase()" :transform="'translate(48 '+r.y+')'">
      <rect width="280" height="114" rx="19" :fill="r.color"/>
      <text x="140" y="46" fill="#28162f">{{ r.team }}</text>
      <text x="140" y="86" class="detail" fill="#381e33">{{ r.ask }}</text>
    </g>
    <path class="dependency" d="M328 196H370Q408 196 408 234V350Q408 389 370 389H328M408 292H588l-18 -15m18 15 -18 15"/>
    <use href="#unit-dev" transform="translate(423 149) scale(.49)"/>
    <path class="reports" d="M976 302h50m-14 -12 14 12 -14 12M990 290l-14 12 14 12"/>
    <path class="reports" d="M1001 162V192M790 217V192H1212V217"/>
    <g v-for="(r,i) in roles" :key="r.id"
       :class="r.id.toLowerCase()" :transform="'translate('+r.x+' '+r.y+')'">
      <rect x="-182" y="-76" width="364" height="156" rx="22" :fill="r.color" fill-opacity=".1" :stroke="r.color" stroke-width="2"/>
      <text y="-33" :fill="r.color" font-size="34">{{ r.id }}</text>
      <text y="-3" font-size="22" font-weight="540">{{ r.name }}</text>
      <text v-if="r.ask" class="prompt" y="48" font-size="26" :fill="r.color">{{ r.ask }}</text>
      <g :data-contact="r.id" :data-show="i || null">
        <text y="36" font-size="27">{{ r.action }}</text>
        <text y="67" class="detail" :fill="r.color">{{ r.result }}</text>
      </g>
    </g>
    <g data-show="2">
      <path d="M790 401v16h422v-16" class="reports"/>
      <text x="1001" y="465" font-size="27" fill="#f8d3ad">PPO + PTL pueden ser la misma persona</text>
    </g>
  </svg>
  <div class="bottom">
    <span>El PPO prioriza recuperar el servicio. El portal puede esperar.</span>
    <span>El PTL diseña el comando y comprueba con el equipo si la versión anterior admite los datos actuales.</span>
    <span>El PEL orquesta a los especialistas y acuerda con ambos equipos cómo probar la ruta.</span>
  </div>
</template>
