import { readFileSync } from 'node:fs'
import { agentPrompts } from './agent-prompts.mjs'
import { deckCopy, topicNames } from './gallery-locales.mjs'

function translation(value) {
  return value ? ` data-en="${escapeHtml(value)}"` : ''
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// Technology mark, paper stock, short print title and catalog topic. New decks also work without art direction.
const sleeves = {
  'devex-metricas-era-ia': ['githubcopilot', 'indigo', 'DevEx en la era de la IA', 'IA'],
  'abstraccion-o-friccion-f13': ['backstage', 'ink', 'Abstracción o fricción', 'Plataformas'],
  'asesoria-ia-devops-plataforma': ['githubactions', 'blue', 'IA en DevOps', 'IA'],
  'component-showcase': ['vuedotjs', 'jade', 'Component Showcase', 'Herramientas'],
  'github-enterprise-platform': ['github', 'ink', 'GitHub Enterprise', 'Herramientas'],
  'gobierno-de-plataforma': ['platform-blocks', 'violet', 'Una plataforma, bloque a bloque', 'Plataformas'],
  'innersource-summit-2026': ['argo', 'ember', 'GitOps in InnerSource', 'DevOps'],
  'intro-devops-es': ['docker', 'blue', 'Introducción a DevOps', 'DevOps'],
  'knowledge-management-docs-as-code': ['markdown', 'cream', 'Docs as Code', 'Documentación'],
  'mas-alla-del-titulo': ['ieee', 'ink', 'Empleabilidad en tecnología', 'Carrera'],
  'muchas-empresas-una-forma-de-operar': [
    'terraform',
    'violet',
    'Muchas empresas, una forma de operar',
    'Plataformas',
  ],
  'platform-engineering-strategic-vision': ['git', 'cream', 'Platform Engineering', 'Plataformas'],
  'platform-engineering-that-teams-actually-adopt': [
    'kubernetes',
    'blue',
    'Platform Adoption',
    'Plataformas',
  ],
  'ssdlc-seguridad-end-to-end': ['snyk', 'ink', 'SSDLC', 'Seguridad'],
}

const examples = [
  [
    'devex-metricas-era-ia',
    'Eventos',
    'Presenta desde el equipo de la sala.',
    '¿Te toca hablar sobre IA y productividad? Abre el enlace del deck en el navegador de la sala y empieza la presentación sin instalar nada.',
    {
      label: 'Events',
      title: 'Present from the venue’s computer.',
      description:
        'Giving a talk about AI and productivity? Open the deck link in the venue’s browser and start presenting without installing anything.',
    },
  ],
  [
    'intro-devops-es',
    'Formación',
    'Comparte el material del taller.',
    'Al terminar una sesión de DevOps, envía el enlace al grupo. Cada participante puede repasar las diapositivas a su ritmo desde el móvil o el portátil.',
    {
      label: 'Training',
      title: 'Share workshop materials.',
      description:
        'After a DevOps workshop, send the link to everyone. They can review the slides at their own pace on a phone or laptop.',
    },
  ],
  [
    'platform-engineering-strategic-vision',
    'Equipos',
    'Mantén al equipo al día.',
    'Guarda el enlace del deck de estrategia en la wiki del equipo. Cuando cambie el plan, publica la nueva versión en la misma dirección.',
    {
      label: 'Teams',
      title: 'Keep your team up to date.',
      description:
        'Add the strategy deck to your team wiki. When plans change, publish the new version at the same address.',
    },
  ],
]

function options(name, values) {
  const choices = [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'))
  return ['', ...choices]
    .map((value) => {
      const en = value ? topicNames.get(value) : 'All'
      return `<label><input type="radio" name="${name}" value="${escapeHtml(value)}"${value ? '' : ' checked'}><span${translation(en)}>${escapeHtml(value || 'Todos')}</span></label>`
    })
    .join('')
}

function renderEditor(keys) {
  const fields = keys.flatMap(key =>
    Object.entries(agentPrompts[key]).map(([lang, prompt]) => {
      const label = lang === 'es' ? 'Prompt editable' : 'Editable prompt'
      return `<textarea data-prompt="${key}" lang="${lang}" aria-label="${label}" rows="9" spellcheck="false">${escapeHtml(prompt)}</textarea>`
    }),
  ).join('\n')
  return `<div class="prompt-body">
            <div class="prompt-label">
              <strong data-en="Editable prompt">Prompt editable</strong>
              <button class="prompt-reset" data-en="Reset" hidden>Restaurar</button>
            </div>
            ${fields}
            <div class="prompt-actions" hidden>
              <button class="star copy-prompt">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2"/></svg>
                <span aria-live="polite" data-en="Copy prompt">Copiar prompt</span>
              </button>
              <button data-next class="text-link"></button>
            </div>
            <p class="copy-help" role="status" hidden data-en="Text selected. Use your device’s Copy command.">Texto seleccionado. Usa la opción Copiar de tu dispositivo.</p>
          </div>`
}

function renderOwner(owner) {
  if (!owner) return ''
  const { login, name, avatar } = owner
  const portrait = avatar
    ? `<img src="./_shelf/${avatar.file}" width="36" height="36" alt="">`
    : `<b aria-hidden="true">${escapeHtml(login[0].toUpperCase())}</b>`
  const label = escapeHtml(name ? name + ' · @' + login : '@' + login)
  return `<a class="owner" href="https://github.com/${encodeURIComponent(login)}" target="_blank" rel="noopener noreferrer" data-login="${escapeHtml(login)}" aria-label="${label} · GitHub" title="${label} · GitHub">
    ${portrait}<span>${name ? '<strong>' + escapeHtml(name) + '</strong>' : ''}<span>@${escapeHtml(login)}</span></span>
  </a>`
}

export function renderGallery(entries, owner = null) {
  const template = readFileSync(new URL('./gallery.html', import.meta.url), 'utf8')
  const topics = []
  const links = entries.map(({ slug, title, description, format, topic, previews = [] }, index) => {
    const [logo, stock, label, category] = sleeves[slug] ?? ['slides', 'cream', title, 'Otros']
    const group = (typeof topic === 'string' && topic.trim()) || category
    const copy = Object.hasOwn(deckCopy, slug) ? deckCopy[slug] : {}
    const englishLabel = copy.label || copy.title || label
    topics.push(group)
    const image = previews[0] || './_shelf/logo.svg'
    return `<a class="entry" href="./${escapeHtml(slug)}/" data-logo="${logo}" data-previews="${escapeHtml(previews.join(' '))}" data-stock="${stock}" data-label="${escapeHtml(label)}" data-label-en="${escapeHtml(englishLabel)}" data-language="${copy.language || ''}" data-format="${escapeHtml(format)}" data-topic="${escapeHtml(group)}">
      <img loading="lazy" src="${escapeHtml(image)}" alt="">
      <small>${String(index + 1).padStart(2, '0')} / <b${translation(topicNames.get(group))}>${escapeHtml(group)}</b><i>${escapeHtml(format)}</i></small>
      <strong${translation(copy.title)}>${escapeHtml(title)}</strong><span${translation(copy.descriptionES ? description : copy.description)}>${escapeHtml(copy.descriptionES || description)}</span>
    </a>`
  })
  const tabs = examples.map(
    ([, label, , , en], i) =>
      `<button${translation(en.label)} aria-controls="case-${i}" aria-pressed="${i === 0}">${label}</button>`,
  )
  const cases = examples.map(([slug, , title, description, en], i) => {
    const deck = entries.find((item) => item.slug === slug)
    const link = deck ? `./${slug}/` : `https://github.com/0vas/slAIdes/tree/main/decks/${slug}`
    const images = deck?.previews?.length ? deck.previews : [`./_shelf/marks/${sleeves[slug][0]}.svg`]
    const frames = images.map((src) => `<img loading="lazy" src="${escapeHtml(src)}" alt="">`).join('')
    return `<a class="example" href="${link}" id="case-${i}">
      <div class="folio${deck?.previews?.length ? '' : ' fallback'}">${frames}</div>
      <div class="case-copy"><h3${translation(en.title)}>${title}</h3><p${translation(en.description)}>${description}</p><span${translation(deck ? 'Preview deck ↗' : 'View source ↗')}>${deck ? 'Ver presentación' : 'Ver código'} ↗</span></div>
    </a>`
  })
  const sections = {
    owner: renderOwner(owner),
    wordmark: '<b class="wordmark">sl<i>AI</i>des</b>',
    prepareEditor: renderEditor(['prepare']),
    createEditor: renderEditor(['talk', 'workshop', 'proposal']),
    reviewEditor: renderEditor(['review']),
    links: links.join('\n'),
    tabs: tabs.join(''),
    examples: cases.join('\n'),
    topics: options('tema', topics),
    formats: options(
      'formato',
      entries.map((e) => e.format),
    ),
    count: entries.length,
  }
  return template.replace(/{{(\w+)}}/g, (_, key) => sections[key])
}
