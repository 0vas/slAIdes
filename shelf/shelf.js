const $ = (selector) => document.querySelector(selector)
const catalog = [...document.querySelectorAll('.entry')]
let entries = catalog
const shelf = $('#shelf')
const stage = $('#stage')
const dialog = $('dialog')
const caption = $('#caption')
const play = $('#play')
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)')
const motionButton = $('#motion')
let motionOff = false
try {
  motionOff = localStorage.getItem('slides-reduce-motion') === 'true'
} catch {
  // The toggle still works for this page when storage is blocked.
}
let reduced = systemMotion.matches || motionOff
const fine = matchMedia('(pointer:fine)')
let count = entries.length
let language = 'es'
const local = (es, en) => (language === 'en' ? en : es)
const languageButton = $('#language')
// Preserve the server-rendered Spanish text. Only translate leaf nodes and declared attributes.
const translations = []
for (const attr of ['', 'aria-label', 'title', 'content', 'placeholder']) {
  const key = attr ? 'data-en-' + attr : 'data-en'
  for (const node of document.querySelectorAll('[' + key + ']')) {
    const es = attr ? node.getAttribute(attr) : node.textContent
    const en = node.getAttribute(key)
    translations.push(() => {
      if (attr) node.setAttribute(attr, local(es, en))
      else node.textContent = local(es, en)
    })
  }
}

function preferredLanguage() {
  const requested = new URLSearchParams(location.search).get('lang')
  if (requested === 'es' || requested === 'en') return requested
  try {
    return localStorage.getItem('slides-language') === 'en' ? 'en' : 'es'
  } catch {
    return 'es'
  }
}

function syncMotion() {
  reduced = systemMotion.matches || motionOff
  document.documentElement.toggleAttribute('data-reduce-motion', reduced)
  motionButton.hidden = false
  motionButton.setAttribute('aria-pressed', reduced)
  motionButton.setAttribute('aria-disabled', systemMotion.matches)
  motionButton.title = systemMotion.matches
    ? local('Movimiento reducido por el sistema', 'Motion reduced by your system')
    : motionButton.getAttribute('aria-label')
  if (reduced) {
    finishExtraction?.()
    clearHover()
  }
}
motionButton.onclick = () => {
  if (systemMotion.matches) return
  motionOff = !motionOff
  try {
    localStorage.setItem('slides-reduce-motion', String(motionOff))
  } catch {
    // Keep the in-memory preference.
  }
  syncMotion()
}
systemMotion.addEventListener('change', syncMotion)

function applyLanguage(next) {
  language = next
  document.documentElement.lang = language
  translations.forEach((translate) => translate())
  languageButton.title = local('Español (ES). Cambiar a inglés', 'English (EN). Switch to Spanish')
  languageButton.setAttribute('aria-label', languageButton.title)
  languageButton.querySelector('span').textContent = language.toUpperCase()
  languageButton.hidden = false
  syncMotion()
  searchLabel()
  updateForkGuide()
  showPrompt()
  if (!titleEdited) titleField.value = local('Mi primer deck', 'My first deck')
  updateDemo()
}

languageButton.onclick = () => {
  applyLanguage(local('en', 'es'))
  try {
    localStorage.setItem('slides-language', language)
  } catch {
    // The query parameter also works when browser storage is unavailable.
  }
  const url = new URL(location.href)
  url.searchParams.set('lang', language)
  history.replaceState(history.state, '', url)
  renderCatalog()
  markSection()
}

const mod = (x, n) => ((x % n) + n) % n
const smooth = (x) => x * x * (3 - 2 * x)
const number = (i) => String(i + 1).padStart(2, '0')
const ease = 'cubic-bezier(.2,.8,.2,1)'

function make(tag, className, text = '') {
  const el = document.createElement(tag)
  el.className = className
  el.textContent = text
  return el
}

function createTape(entry, i) {
  const { logo, stock, format, label: original, labelEn } = entry.dataset
  const label = local(original, labelEn)
  const box = make('div', 'tape')
  box.dataset.stock = stock
  box.dataset.index = i
  const path = logo === 'slides' ? 'logo.svg' : `marks/${logo}.svg`
  box.style.setProperty('--mark', `url("${new URL('./_shelf/' + path, document.baseURI)}")`)
  const spine = make('div', 'face spine')
  const name = make('div', 'label', label)
  name.style.fontSize = `calc(var(--h) * ${Math.min(0.063, 1.16 / label.length)})`
  const badge = make('span', 'format', format)
  spine.append(make('div', 'art'), name, make('span', 'serial', number(i)), badge)
  const front = make('div', 'face front')
  const title = make('div', 'label', label)
  const longest = Math.max(...label.split(' ').map((word) => word.length))
  title.style.fontSize = Math.min(label.length < 9 ? 25 : 18, 420 / label.length, 170 / longest) + 'cqw'
  const top = make('div', 'topline', '0vas / slAIdes')
  top.append(make('span', '', local('Nº ', 'No. ') + number(i)))
  const bottom = make('div', 'bottomline')
  bottom.append(make('span', 'barcode'), badge.cloneNode(true))
  front.append(top, make('div', 'diagram'), title, bottom)
  front.querySelector('.diagram').append(make('div', 'art'))
  box.append(spine, front)
  stage.append(box)
  return { box, front, spine, lift: 0 }
}

let position = Math.floor(count / 2)
let target = position
let shelfWidth, current, height, depth, pitch, width, active, drag, hover, frame, previous
let tapes = []
let tiltX = 0,
  tiltY = 0,
  aimX = 0,
  aimY = 0
let velocity = 0
let playScale = 1,
  preloadTimer
function resize() {
  if (shelf.hidden) return
  shelfWidth = shelf.offsetWidth
  height = shelf.offsetHeight
  if (!height || !shelfWidth) return
  width = height * 0.169
  depth = height * 0.55
  pitch = width + height * 0.03
  shelf.style.setProperty('--w', width + 'px')
  shelf.style.setProperty('--d', depth + 'px')
  draw(0)
}

function select(index, direction) {
  const next = make('span', '', entries[index].querySelector('strong').textContent)
  const old = caption.lastElementChild
  caption.append(next)
  if (old && !reduced) {
    const timing = { duration: 320, easing: ease }
    next.animate([{ transform: `translateY(${105 * direction}%)` }, { transform: 'none' }], timing)
    for (const animation of old.getAnimations()) {
      animation.commitStyles()
      animation.cancel()
    }
    old.setAttribute('aria-hidden', 'true')
    old.animate([{ transform: `translateY(${-105 * direction}%)` }], timing).onfinish = () => old.remove()
  } else old?.remove()
  $('#number').textContent = number(index)
  for (const [i, tick] of [...$('#ticks').children].entries()) tick.classList.toggle('active', i === index)
  current = index
  clearTimeout(preloadTimer)
  preloadTimer = setTimeout(() => preload(entries[index]), 180)
}

function draw(dt) {
  if (shelf.hidden) return
  // Exact critically damped spring. Retarget without losing momentum.
  const before = position
  if (reduced || drag?.moved) {
    position = target
    velocity = 0
  } else {
    const omega = 13
    const offset = position - target
    const force = velocity + omega * offset
    const decay = Math.exp(-omega * dt)
    position = target + (offset + force * dt) * decay
    velocity = (velocity - omega * force * dt) * decay
    if (Math.abs(position - target) < 0.0005 && Math.abs(velocity) < 0.008) {
      position = target
      velocity = 0
    }
  }
  // Keep the spring continuous across the seam. Rebase only at rest.
  const direction = Math.sign(position - before) || 1
  if (!drag && position === target && Number.isInteger(position)) position = target = mod(position, count)
  const center = Math.round(position)
  const index = mod(center, count)
  active = tapes[index]
  if (current !== index) select(index, direction)

  const follow = reduced ? 1 : 1 - Math.exp(-dt * 16)
  tiltX += (aimX - tiltX) * follow
  tiltY += (aimY - tiltY) * follow
  let moving = Math.abs(aimX - tiltX) + Math.abs(aimY - tiltY) > 0.04
  const limit = shelfWidth / 2 + depth
  // The two rotating cases need extra clearance halfway through the swap.
  const clearance = height * 0.041 * Math.sin(position * Math.PI) ** 2
  // Each deck owns one case. Only the farthest spine changes sides, fading
  // through zero at the half step, even when both ends fit on a wide screen.
  const firstSlot = center - Math.floor((count - 1) / 2)
  const progress = position - center
  for (const [i, tape] of tapes.entries()) {
    const { box, front, spine } = tape
    const slot = firstSlot + mod(i - firstSlot, count)
    tape.slot = slot
    let r = slot - position
    if (count === 2) {
      // A pair trades places directly, keeping both cases visible.
      r = i - (1 - Math.abs(1 - mod(position, 2)))
    } else if (count > 2) {
      const edge = slot === firstSlot ? progress : slot === firstSlot + count - 1 ? -progress : 0
      spine.style.opacity = smooth(1 - 2 * Math.max(0, edge))
    }
    const distance = Math.abs(r)
    const phase = smooth(Math.min(1, distance))
    const spread = (depth - width + height * 0.068) / 2
    const x =
      r * pitch +
      Math.sign(r) * (spread * phase + clearance * smooth(Math.max(0, Math.min(1, 2 * distance - 1))))
    const outside = Math.abs(x) > limit
    if (box.hidden !== outside) box.hidden = outside
    if (box.hidden) continue
    const open = (1 - phase) ** 2
    const lift = hover === box && distance > 0.5 ? 1 : 0
    tape.lift += (lift - tape.lift) * follow
    if (Math.abs(lift - tape.lift) > 0.001) moving = true
    const y = -height * (0.038 * open + 0.028 * tape.lift)
    // Keep the two faces composited. Avoid layout and repaint while turning.
    box.style.transform = `translate3d(${x}px,${y}px,0) perspective(1800px) translateZ(${open * 0.13 * height}px) rotateZ(${-3 * open}deg) rotateX(${tiltX * open}deg) rotateY(${(-90 + tiltY) * open}deg)`
    front.style.visibility = open ? 'visible' : 'hidden'
  }
  const ready = !drag?.moved && Math.abs(position - Math.round(target)) < 0.07 && Math.abs(velocity) < 0.9
  playScale += (Number(ready) - playScale) * follow
  play.style.transform = `translate(-50%, -50%) scale(${playScale})`
  if (Math.abs(Number(ready) - playScale) > 0.005) moving = true
  if (moving || position !== target) schedule()
  else previous = null
}

function schedule() {
  if (frame) return
  previous ??= performance.now()
  frame = requestAnimationFrame((now) => {
    frame = null
    const dt = Math.max(0, Math.min(0.05, (now - previous) / 1000))
    previous = now
    draw(dt)
  })
}

function clearHover() {
  hover = null
  aimX = aimY = 0
  shelf.classList.remove('pointing')
  schedule()
}

let wheelTimer
function step(amount) {
  if (count === 1) return
  clearTimeout(wheelTimer)
  target = Math.round(target) + amount
  clearHover()
}

const screenBox = $('#screen')
new ResizeObserver(([entry]) => {
  screenBox.style.setProperty('--preview-scale', entry.contentRect.width / 1280)
}).observe(screenBox)
let pageIndex, closing, swipeStart, selected
const previewImages = new Map()
function preload(entry) {
  const urls = entry.dataset.previews.split(' ').filter(Boolean)
  for (const src of urls) {
    if (previewImages.has(src)) continue
    const image = new Image()
    image.src = src
    image.decode().catch(() => {})
    previewImages.set(src, image)
  }
}

function showPage(index) {
  const entry = selected
  const urls = entry.dataset.previews.split(' ').filter(Boolean)
  const total = urls.length
  const direction = index - pageIndex
  pageIndex = mod(index, total || 1)
  $('#page').textContent = total ? number(pageIndex) + ' / ' + String(total).padStart(2, '0') : ''
  $('#back').hidden = $('#forward').hidden = total < 2
  function livePreview() {
    // A new talk without stored images loads only after opening its details.
    const frame = make('iframe', '')
    frame.title = local('Vista previa de ', 'Preview of ') + $('#title').textContent
    frame.inert = true
    frame.src = entry.href
    screenBox.replaceChildren(frame)
  }
  if (!total) return livePreview()
  const img = previewImages.get(urls[pageIndex])
  img.alt = $('#title').textContent + local(' · Diapositiva ', ' · Slide ') + (pageIndex + 1)
  if (img.complete && !img.naturalWidth) return livePreview()
  img.onerror = () => {
    if (img.isConnected) livePreview()
  }
  screenBox.replaceChildren(img)
  if (direction && total > 1 && !reduced)
    img.animate(
      [
        { transform: 'translateX(' + Math.sign(direction) * 4 + '%)', opacity: 0.65 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 240, easing: ease },
    )
}

$('#back').onclick = () => showPage(pageIndex - 1)
$('#forward').onclick = () => showPage(pageIndex + 1)
screenBox.onpointerdown = (event) => {
  swipeStart = event.clientX
  screenBox.setPointerCapture(event.pointerId)
}
screenBox.onpointerup = (event) => {
  const delta = swipeStart - event.clientX
  if (Math.abs(delta) > 32) showPage(pageIndex + Math.sign(delta))
}

const copyButton = $('#copy-link')
const copyStatus = $('#copy-link span')
const manualLink = $('#manual-link')
let copyTimer
copyButton.onclick = async () => {
  const entry = selected
  try {
    await navigator.clipboard.writeText(entry.href)
    if (!dialog.open || entry !== selected) return
    manualLink.hidden = true
    copyStatus.textContent = local('Enlace copiado', 'Link copied')
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => (copyStatus.textContent = local('Copiar enlace', 'Copy link')), 2400)
  } catch {
    // Some browsers restrict clipboard access, especially on HTTP.
    if (!dialog.open || entry !== selected) return
    manualLink.value = entry.href
    manualLink.hidden = false
    manualLink.focus()
    manualLink.select()
  }
}

// Keep the jacket in front of the cassette until the two edges clear.
// Only animate transforms and opacity, with geometry measured once per opening.
let finishExtraction
function extractTape() {
  const origin = active.front.getBoundingClientRect()
  const destination = screenBox.getBoundingClientRect()
  const x = origin.left + origin.width / 2
  const y = origin.top + origin.height / 2
  // The projected bounds include the 3° lean of the active sleeve.
  const length = origin.height / 1.028
  const size = Math.min(length * 1.12, innerHeight * 0.445, innerWidth * 0.78)
  const center = innerHeight / 2
  const endX = destination.left + destination.width / 2
  const endY = destination.top + destination.height / 2
  const slot = active.box
  const layer = make('div', 'extraction')
  layer.setAttribute('aria-hidden', 'true')
  const cassette = make('div', 'cassette')
  const jacket = active.front.cloneNode(true)
  layer.dataset.stock = slot.dataset.stock
  layer.style.setProperty('--mark', slot.style.getPropertyValue('--mark'))
  layer.style.setProperty('--length', size + 'px')
  cassette.append(make('span', 'art'), make('span', 'tape-number', number(current)))
  layer.append(cassette, jacket)
  const article = dialog.querySelector('article')
  dialog.append(layer)
  dialog.classList.add('extracting')
  slot.classList.add('empty-slot')

  const animations = []
  function run(element, frames) {
    const animation = element.animate(frames, { duration: 980, fill: 'both' })
    animations.push(animation)
    return animation
  }
  const pose = (left, top, angle, scale = 1) =>
    `translate3d(${left}px,${top}px,0) translate(-50%,-50%) rotate(${angle}deg) scale(${scale})`
  const lift = 'cubic-bezier(.25,.65,.32,1)'
  const pull = 'cubic-bezier(.55,0,.25,1)'
  const start = length / size
  const landing = pose(endX, endY, 0, destination.width / size)
  run(jacket, [
    { transform: pose(x, y, -3, start), easing: lift },
    { offset: 0.2, transform: pose(x, center, -5), easing: pull },
    { offset: 0.56, transform: pose(x + size * 0.045, center + size * 0.53, -5), opacity: 1, easing: 'ease-in' },
    { offset: 0.82, transform: pose(x + size * 0.18, innerHeight + size * 0.5, -12), opacity: 0 },
    { opacity: 0 },
  ])
  run(cassette, [
    { transform: pose(x, y, -93, start * 0.94), easing: lift },
    { offset: 0.2, transform: pose(x, center, -95, 0.94), easing: pull },
    {
      offset: 0.56,
      transform: pose(x - size * 0.045, center - size * 0.51, -95, 0.94),
      easing: 'cubic-bezier(.44,0,.16,1)',
    },
    { offset: 0.86, transform: landing, opacity: 1 },
    { transform: landing, opacity: 0 },
  ])
  run(layer, [{ opacity: 1, offset: 0.84 }, { opacity: 0 }])
  run($('#close'), [{ opacity: 0 }, { opacity: 1, offset: 0.24 }])
  const reveal = run(article, [{ opacity: 0, offset: 0.74, easing: ease }, { opacity: 1 }])
  finishExtraction = () => {
    reveal.onfinish = null
    for (const animation of animations) animation.cancel()
    slot.classList.remove('empty-slot')
    layer.remove()
    dialog.classList.remove('extracting')
    window.removeEventListener('resize', finishExtraction)
    finishExtraction = null
  }
  window.addEventListener('resize', finishExtraction)
  reveal.onfinish = finishExtraction
}
dialog.addEventListener('pointerdown', () => finishExtraction?.())
dialog.addEventListener('keydown', () => finishExtraction?.())

function openDetail(entry) {
  if (dialog.open) return
  const fromShelf = !entry
  entry ??= entries[current]
  selected = entry
  clearTimeout(copyTimer)
  copyStatus.textContent = local('Copiar enlace', 'Copy link')
  manualLink.hidden = true
  preload(entry)
  clearTimeout(wheelTimer)
  clearHover()
  position = target = Math.round(position)
  velocity = 0
  draw(0)
  $('#title').textContent = entry.querySelector('strong').textContent
  const deckLanguage = { es: local('Español', 'Spanish'), en: local('Inglés', 'English') }[
    entry.dataset.language
  ]
  $('.details small').textContent = [
    local('Nº ', 'No. ') + number(catalog.indexOf(entry)),
    entry.dataset.format,
    deckLanguage,
  ]
    .filter(Boolean)
    .join(' / ')
  $('.details p').textContent = entry.querySelector('span').textContent
  $('.details a').href = entry.href
  pageIndex = 0
  showPage(0)
  dialog.showModal()
  dialog.scrollTop = 0
  if (reduced) return
  if (fromShelf) return extractTape()
  dialog.animate(
    [
      { opacity: 0, transform: 'scale(.965)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 340, easing: ease },
  )
  $('#preview').animate([{ transform: 'translateY(18px)' }, { transform: 'none' }], {
    duration: 450,
    easing: ease,
  })
}

function closeDetail() {
  if (closing) return
  closing = true
  finishExtraction?.()
  dialog.getAnimations({ subtree: true }).forEach((animation) => animation.cancel())
  const finish = () => {
    dialog.close()
    screenBox.replaceChildren()
    closing = false
  }
  if (reduced) return finish()
  dialog.animate(
    [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: 'scale(.98)' },
    ],
    { duration: 190, easing: 'ease-in' },
  ).onfinish = finish
}

dialog.oncancel = (event) => {
  event.preventDefault()
  closeDetail()
}
$('#close').onclick = closeDetail
play.onclick = caption.onclick = () => openDetail()
document.querySelectorAll('.entry,.example').forEach((link) => {
  const entry = catalog.find((item) => item.href === link.href)
  if (!entry) return
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return
    event.preventDefault()
    openDetail(entry)
  })
})
$('#prev').onclick = () => step(-1)
$('#next').onclick = () => step(1)
document.addEventListener('keydown', (event) => {
  if (event.altKey || event.metaKey || event.ctrlKey) return
  if (dialog.open) {
    if (event.key === 'ArrowLeft') showPage(pageIndex - 1)
    if (event.key === 'ArrowRight') showPage(pageIndex + 1)
    return
  }
  if (shelf.hidden || event.target.closest('input, textarea, .filters') || shelf.getBoundingClientRect().bottom < 0)
    return
  if (event.key === 'ArrowLeft') step(-1)
  if (event.key === 'ArrowRight') step(1)
  if (event.key === 'Enter' && event.target === document.body) openDetail()
})

shelf.addEventListener(
  'wheel',
  (event) => {
    if (count === 1 || event.ctrlKey) return
    const delta = event.shiftKey ? event.deltaX || event.deltaY : event.deltaX
    if (!delta || (!event.shiftKey && Math.abs(delta) < Math.abs(event.deltaY))) return
    event.preventDefault()
    clearHover()
    const offset = (delta * (event.deltaMode ? 16 : 1)) / Math.max(156, pitch * 2)
    target += Math.max(-1.4, Math.min(1.4, offset))
    clearTimeout(wheelTimer)
    wheelTimer = setTimeout(() => step(0), 105)
  },
  { passive: false },
)

// Browsers can miss the side face of a cuboid turned exactly 90 degrees.
function hitTape(event) {
  const { left, right, top, bottom } = active.front.getBoundingClientRect()
  if (event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom)
    return active.box
  return event.target.closest('.tape')
}

shelf.onpointerdown = (event) => {
  if (event.button || drag || play.contains(event.target)) return
  const box = hitTape(event)
  clearTimeout(wheelTimer)
  shelf.setPointerCapture(event.pointerId)
  drag = {
    id: event.pointerId,
    x: event.clientX,
    start: position,
    box,
    time: event.timeStamp,
    lastX: event.clientX,
    speed: 0,
  }
}
shelf.onpointermove = (event) => {
  if (drag) {
    if (drag.id !== event.pointerId || count === 1) return
    const dx = event.clientX - drag.x
    if (Math.abs(dx) > 5) drag.moved = true
    if (drag.moved) {
      const dt = Math.max(8, event.timeStamp - drag.time)
      drag.speed = 0.55 * drag.speed + (0.45 * (drag.lastX - event.clientX) * 1000) / (dt * pitch)
      drag.time = event.timeStamp
      drag.lastX = event.clientX
      target = drag.start - dx / pitch
      clearHover()
    }
    return
  }
  if (!fine.matches || reduced) return
  if (play.contains(event.target)) return clearHover()
  hover = hitTape(event)
  shelf.classList.toggle('pointing', !!hover)
  const rect = shelf.getBoundingClientRect()
  aimX = hover === active.box ? 6 * (0.5 - (event.clientY - rect.top) / height) : 0
  aimY = hover === active.box ? (6 * (event.clientX - innerWidth / 2)) / depth : 0
  schedule()
}
shelf.onpointerleave = clearHover
shelf.onpointercancel = () => {
  drag = null
  step(0)
}
shelf.onpointerup = (event) => {
  if (!drag || drag.id !== event.pointerId) return
  const { box, moved, time, speed } = drag
  drag = null
  if (moved) {
    position = target
    velocity = reduced || event.timeStamp - time > 80 ? 0 : Math.max(-10, Math.min(10, speed))
    target = Math.round(position + velocity * 0.095)
    return clearHover()
  }
  if (!box) return step(0)
  if (box === active.box) return openDetail()
  target = tapes[Number(box.dataset.index)].slot
  clearHover()
}

// The same ordered set feeds both views. Keep the deck identity across view changes.
const query = $('#query')
const options = $('#options')
// Keep All as the fallback for empty or outdated links, even with only one choice.
function filterGroup(selector) {
  const radios = [...$(selector).elements]
  return {
    get value() {
      return radios.find((radio) => radio.checked).value
    },
    set value(value) {
      ;(radios.find((radio) => radio.value === value) || radios[0]).checked = true
    },
  }
}
const topic = filterGroup('#topic')
const format = filterGroup('#format')
const cards = $('#cards')
let cardMode = false
let focusedEntry = entries[position]
const normalize = (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const searchable = catalog.map((el) =>
  normalize(
    [
      el.textContent,
      ...Array.from(el.querySelectorAll('[data-en]'), (node) => node.dataset.en),
      el.dataset.topic,
      el.dataset.format,
      el.dataset.logo,
      el.getAttribute('href'),
    ].join(' '),
  ),
)

function renderCatalog() {
  if (current != null && !shelf.hidden) focusedEntry = entries[current]
  const words = normalize(query.value.trim()).split(/\s+/)
  const selectedTopic = topic.value
  const selectedFormat = format.value
  entries = catalog.filter((el, i) => {
    el.hidden =
      !words.every((word) => searchable[i].includes(word)) ||
      !!(selectedTopic && selectedTopic !== el.dataset.topic) ||
      !!(selectedFormat && selectedFormat !== el.dataset.format)
    return !el.hidden
  })
  count = entries.length
  const filters = Number(!!selectedFormat) + Number(!!selectedTopic)
  $('#filter b').hidden = !filters
  $('#filter b').textContent = filters
  $('#results').textContent =
    count + (count === 1 ? local(' presentación', ' deck') : local(' presentaciones', ' decks'))
  $('#done').textContent = count
    ? local('Ver ', 'Show ') + count + (count === 1 ? ' deck' : ' decks')
    : local('Sin resultados', 'No results')
  $('#reset').disabled = !filters
  $('#vhs').setAttribute('aria-pressed', !cardMode)
  $('#grid').setAttribute('aria-pressed', cardMode)
  $('#empty').hidden = !!count
  $('.library-heading').hidden = !cardMode
  cards.hidden = !cardMode || !count
  $('#catalogo').classList.toggle('grid-mode', cardMode)
  clearTimeout(wheelTimer)
  clearTimeout(preloadTimer)
  cancelAnimationFrame(frame)
  frame = previous = drag = hover = null
  velocity = aimX = aimY = tiltX = tiltY = 0
  shelf.classList.remove('pointing')
  shelf.hidden = $('.controls').hidden = $('h1').hidden = $('#tagline').hidden = !count || cardMode
  stage.replaceChildren()
  tapes = shelf.hidden ? [] : entries.map(createTape)
  if (shelf.hidden) return
  const focusedIndex = entries.indexOf(focusedEntry)
  position = target = focusedIndex < 0 ? Math.floor(count / 2) : focusedIndex
  current = null
  caption.replaceChildren()
  $('#total').textContent = String(count).padStart(2, '0')
  $('.arrows').hidden = count === 1
  $('#ticks').replaceChildren()
  if (count <= 22) entries.forEach(() => $('#ticks').append(make('i', '')))
  resize()
}

// A library URL can be reopened on another device, including a subpath deployment.
const libraryFields = { q: query, tema: topic, formato: format }
function restoreLibrary() {
  const preferred = preferredLanguage()
  if (language !== preferred) applyLanguage(preferred)
  const params = new URLSearchParams(location.search)
  for (const [key, field] of Object.entries(libraryFields)) {
    field.value = params.get(key) || ''
  }
  cardMode = params.get('vista') === 'tarjetas'
  renderCatalog()
}
function rememberLibrary() {
  const url = new URL(location.href)
  if (language === 'en') url.searchParams.set('lang', 'en')
  for (const [key, field] of Object.entries(libraryFields)) {
    if (field.value) url.searchParams.set(key, field.value)
    else url.searchParams.delete(key)
  }
  if (cardMode) url.searchParams.set('vista', 'tarjetas')
  else url.searchParams.delete('vista')
  if (url.hash && url.hash !== '#catalogo') url.hash = '#catalogo'
  history.replaceState(history.state, '', url)
}
window.addEventListener('popstate', restoreLibrary)

function switchMode(grid) {
  if (cardMode === grid) return
  if (grid === false && scrollY > 1) window.scrollTo({ top: 0, behavior: 'instant' })
  cardMode = grid
  rememberLibrary()
  renderCatalog()
  if (!reduced && count) {
    const view = grid ? cards : shelf
    view.animate(
      [
        { transform: 'translateY(12px)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 300, easing: ease },
    )
  }
}
$('#open-library').onclick = () => switchMode(true)
$('#grid').onclick = () => switchMode(true)
$('#vhs').onclick = () => switchMode(false)
function updateFilters() {
  if (cardMode && scrollY > 1) window.scrollTo({ top: 0, behavior: 'instant' })
  rememberLibrary()
  renderCatalog()
}
query.oninput = options.onchange = updateFilters
function toggleFilters(open) {
  options.hidden = !open
  $('#filter').setAttribute('aria-expanded', open)
  if (open) {
    const body = $('.filter-body')
    const selectedTopic = $('#topic :checked')
    body.scrollTop = 0
    selectedTopic.focus({ preventScroll: true })
    if (selectedTopic.getBoundingClientRect().bottom > body.getBoundingClientRect().bottom) {
      body.scrollTop = selectedTopic.getBoundingClientRect().top - body.getBoundingClientRect().top - 8
    }
  }
}
function closeFilters() {
  toggleFilters(false)
  $('#filter').focus({ preventScroll: true })
}
$('#filter').onclick = () => toggleFilters(options.hidden)
$('#done').onclick = closeFilters
$('#reset').onclick = () => {
  topic.value = format.value = ''
  updateFilters()
  closeFilters()
}
$('#clear').onclick = () => {
  query.value = topic.value = format.value = ''
  updateFilters()
  toggleFilters(false)
  query.focus()
}
options.onkeydown = (event) => {
  if (event.key === 'Enter' && event.target.matches('input')) closeFilters()
}
document.addEventListener('focusin', (event) => {
  if (!options.hidden && !event.target.closest('.filters')) toggleFilters(false)
})

function toggleMenu(open) {
  $('#menu').setAttribute('aria-expanded', open)
  $('header').classList.toggle('expanded', open)
}
$('#menu').onclick = () => toggleMenu(!$('header').classList.contains('expanded'))
document.addEventListener('click', (event) => {
  if (!event.target.closest('.filters')) toggleFilters(false)
  if (!event.target.closest('#menu')) toggleMenu(false)
})
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || dialog.open) return
  if (!options.hidden) closeFilters()
  if ($('header').classList.contains('expanded')) {
    toggleMenu(false)
    $('#menu').focus()
  }
})
const links = [...document.querySelectorAll('#nav a')]
function markSection() {
  const visible = links.filter((link) => $(link.hash).getBoundingClientRect().top <= innerHeight * 0.35)
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  const activeLink = bottom ? links.at(-1) : visible.at(-1) || links[0]
  for (const link of links) {
    if (link === activeLink) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll', markSection, { passive: true })
window.addEventListener('resize', markSection)
const compact = matchMedia('(max-width:760px)')
function searchLabel() {
  query.placeholder = compact.matches
    ? local('Buscar…', 'Search…')
    : local('Buscar presentaciones', 'Search decks')
}
compact.addEventListener('change', searchLabel)
$('#toolbar').hidden = $('#menu').hidden = false
$('header').classList.add('interactive')

// Personalize the guide locally. Only a GitHub owner/repo pair can enter the commands.
const forkPath = $('#fork-path')
function updateForkGuide() {
  const path = forkPath.value.trim()
  const valid = /^[a-z0-9][a-z0-9-]*\/[a-z0-9_][a-z0-9_.-]*$/i.test(path) && !path.endsWith('.git')
  const base = 'https://github.com/' + path
  for (const [selector, suffix] of [
    ['#fork-actions', '/actions'],
    ['#fork-pages', '/settings/pages'],
    ['#fork-deploy', '/actions/workflows/deploy.yml'],
  ]) {
    if (valid) $(selector).href = base + suffix
    else $(selector).removeAttribute('href')
  }
  $('#demo-repo').textContent = valid ? path : '0vas/slAIdes'
  $('.repo-name').textContent = valid ? path : forkPath.placeholder
  $('#fork-repo').textContent = valid ? path : forkPath.placeholder
  forkPath.setAttribute('aria-invalid', !!path && !valid)
  $('#fork-hint').textContent = !path ? '' : valid
    ? local('Listo. Sigue con el paso 02.', 'All set. Continue to step 02.')
    : local('Usa el formato usuario/repositorio.', 'Enter owner/repository.')
}
$('#fork-personalize').hidden = false
forkPath.addEventListener('input', updateForkGuide)

// Keep the reading order intact. Wide screens share one pinned illustration.
const forkSteps = [...document.querySelectorAll('#guia li')]
const forkDemo = $('#guia .story > div > .fork-demo')
const scenes = [...document.querySelectorAll('.fork-scene')]
const inlineGuide = matchMedia('(max-width: 850px), (max-height: 599px), (max-width: 1023px) and (max-height: 710px)')
let guideFrame
function trackGuide() {
  guideFrame = null
  const index = trackSteps(forkSteps)
  scenes.forEach((scene, i) => { scene.hidden = !inlineGuide.matches && i !== index })
  syncAgentGuide()
}
function trackSteps(items) {
  const line = Math.min(innerHeight * 0.32, 310)
  const tops = items.map(step => step.getBoundingClientRect().top)
  const active = Math.max(0, tops.findLastIndex(top => top <= line))
  items.forEach((step, i) => {
    if (i === active) step.setAttribute('aria-current', 'step')
    else step.removeAttribute('aria-current')
    if (i + 1 < tops.length) {
      const fraction = (line - tops[i]) / (tops[i + 1] - tops[i])
      step.style.setProperty('--fill', Math.round(100 * Math.max(0, Math.min(1, fraction))) + '%')
    }
  })
  return active
}
function scheduleGuide() {
  guideFrame ??= requestAnimationFrame(trackGuide)
}
function layoutGuide() {
  forkDemo.hidden = inlineGuide.matches
  scenes.forEach((scene, i) => {
    const frame = forkSteps[i].querySelector('.fork-demo')
    frame.hidden = !inlineGuide.matches
    const host = inlineGuide.matches ? frame : forkDemo
    if (scene.parentNode !== host) host.append(scene)
  })
  scheduleGuide()
}
inlineGuide.addEventListener('change', layoutGuide)
window.addEventListener('scroll', scheduleGuide, { passive: true })
window.addEventListener('resize', scheduleGuide)
new ResizeObserver(scheduleGuide).observe($('.guide-steps'))
layoutGuide()

// A short example for each scenario, independent of the visitor's prompt edits.
const examplesByKind = {
  talk: {
    es: ['DevOps · 20 min', '¿Qué automatizar primero?', 'Busca la tarea más repetida', 'Medir', 'Comparar', 'Elegir', 'Empieza con un flujo pequeño.'],
    en: ['DevOps · 20 min', 'What to automate first?', 'Find the most repeated task', 'Measure', 'Compare', 'Choose', 'Start with one small workflow.'],
  },
  workshop: {
    es: ['Observabilidad · 45 min', 'El servicio se cayó', '¿Qué cambió antes del fallo?', 'Despliegue', 'Errores', 'Alerta', 'Reconstruye la secuencia.'],
    en: ['Observability · 45 min', 'The service is down', 'What changed before the outage?', 'Deploy', 'Errors', 'Alert', 'Reconstruct the timeline.'],
  },
  proposal: {
    es: ['Propuesta · 10 min', 'IA para soporte', '¿Cómo evaluamos el piloto?', 'Coste', 'Calidad', 'Decisión', 'Prueba con una cola de soporte.'],
    en: ['Proposal · 10 min', 'AI for support', 'How will we evaluate the pilot?', 'Cost', 'Quality', 'Decision', 'Pilot one support queue.'],
  },
}
let sampleIndex = 0
const samplePages = [...document.querySelectorAll('.sample-page')]
function showSample(index) {
  sampleIndex = mod(index, samplePages.length)
  const kind = kinds[kindIndex].dataset.kind
  $('#agentes').dataset.example = kind
  $('#sample-player').dataset.example = kind
  const artKey = ['prepare', kind, 'review'][sampleIndex]
  for (const art of document.querySelectorAll('.slide-art')) {
    art.classList.toggle('selected', art.dataset.art === artKey)
  }
  const [tag, title, question, ...points] = examplesByKind[kind][language]
  document.querySelectorAll('.sample-tag').forEach(el => (el.textContent = tag))
  $('.sample-title').textContent = title
  $('.sample-question').textContent = question
  $('.sample-takeaway').textContent = points.pop()
  document.querySelectorAll('.sample-process b').forEach((el, i) => (el.textContent = points[i]))
  samplePages.forEach((page, i) => (page.hidden = !inlineGuide.matches && i !== sampleIndex))
  $('#sample-count').textContent = number(sampleIndex) + ' / 03'
}
$('#sample-prev').onclick = () => showSample(sampleIndex - 1)
$('#sample-next').onclick = () => showSample(sampleIndex + 1)

// Keep scroll state separate from the editors. Scrolling never replaces a draft.
const steps = [...document.querySelectorAll('.agent-steps button')]
const agentSteps = [...document.querySelectorAll('.agent-notes li')]
const kinds = [...document.querySelectorAll('.prompt-kinds button')]
let kindIndex = 0
let activeStep = -1

function syncAgentGuide() {
  const index = trackSteps(agentSteps)
  if (index === activeStep) return
  activeStep = index
  steps.forEach((button, i) => button.setAttribute('aria-pressed', i === index))
  showSample(index)
}

function layoutSamples() {
  $('#sample-player').hidden = inlineGuide.matches
  samplePages.forEach((page, i) => {
    const frame = agentSteps[i].querySelector('.sample-frame')
    frame.hidden = !inlineGuide.matches
    const host = inlineGuide.matches ? frame : $('#sample-player .sample-frame')
    if (page.parentNode !== host) host.append(page)
  })
  showSample(sampleIndex)
  scheduleGuide()
}
inlineGuide.addEventListener('change', layoutSamples)
new ResizeObserver(scheduleGuide).observe($('.agent-notes'))

function goToStep(i) {
  agentSteps[i].focus({ preventScroll: true })
  agentSteps[i].scrollIntoView({ block: 'start' })
}

function bindChoices(buttons, change) {
  buttons.forEach((button, i) => {
    button.onclick = () => change(i)
    button.onkeydown = (event) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
      event.preventDefault()
      event.stopPropagation()
      const next = buttons[mod(i + (event.key === 'ArrowRight' ? 1 : -1), buttons.length)]
      next.focus()
      next.click()
    }
  })
}
bindChoices(steps, goToStep)
bindChoices(kinds, i => {
  kindIndex = i
  showPrompt()
})
$('.agent-steps').hidden = $('.prompt-kinds').hidden = false

function createPromptEditor(step, index) {
  const fields = [...step.querySelectorAll('[data-prompt]')]
  const copy = step.querySelector('.copy-prompt')
  const reset = step.querySelector('.prompt-reset')
  const next = step.querySelector('[data-next]')
  const help = step.querySelector('.copy-help')
  let field, timer

  function clearFeedback() {
    clearTimeout(timer)
    help.hidden = true
    copy.querySelector('span').textContent = local('Copiar prompt', 'Copy prompt')
    copy.disabled = !field.value.trim()
    reset.disabled = field.value === field.defaultValue
  }
  step.tabIndex = -1
  step.querySelector('.prompt-actions').hidden = reset.hidden = false
  next.onclick = () => goToStep((index + 1) % agentSteps.length)
  for (const input of fields) input.addEventListener('input', clearFeedback)
  reset.onclick = () => {
    field.value = field.defaultValue
    field.scrollTop = 0
    field.focus({ preventScroll: true })
    clearFeedback()
  }
  copy.onclick = async () => {
    const input = field
    const text = input.value
    try {
      await navigator.clipboard.writeText(text)
      if (input !== field || input.value !== text) return
      copy.querySelector('span').textContent = local('Copiado', 'Copied')
      clearTimeout(timer)
      timer = setTimeout(clearFeedback, 2200)
    } catch {
      if (input !== field || input.value !== text) return
      input.focus({ preventScroll: true })
      input.select()
      help.hidden = false
    }
  }
  return () => {
    const key = step.id === 'create' ? kinds[kindIndex].dataset.kind : step.id
    for (const input of fields) {
      input.hidden = input.dataset.prompt !== key || input.lang !== language
      if (!input.hidden) field = input
    }
    next.textContent = step.id === 'review'
      ? local('Volver al inicio ↑', 'Start over ↑')
      : local('Siguiente →', 'Next →')
    clearFeedback()
  }
}

const editors = agentSteps.map(createPromptEditor)
function showPrompt() {
  kinds.forEach((button, i) => button.setAttribute('aria-pressed', i === kindIndex))
  editors.forEach(update => update())
  showSample(sampleIndex)
}
layoutSamples()

// The editor reflects plain text only. No user-authored HTML is evaluated.
let titleEdited = false
const titleField = $('#demo-title')
const output = $('#demo-output')
$('.source').hidden = false
function updateDemo() {
  const text = titleField.value.trim()
  output.textContent = text || local('Tu título', 'Your title')
  output.classList.toggle('placeholder', !text)
  output.style.fontSize = (text.length > 28 ? 5.1 : text.length > 18 ? 6.4 : 7.5) + 'cqw'
}
titleField.addEventListener('input', () => {
  titleEdited = true
  updateDemo()
})
titleField.addEventListener('focus', () => titleField.select())
applyLanguage(preferredLanguage())
restoreLibrary()
markSection()
new ResizeObserver(resize).observe(shelf)

const tones = [...document.querySelectorAll('.tones button')]
for (const tone of tones) {
  tone.onclick = () => {
    if (tone.getAttribute('aria-pressed') === 'true') return
    for (const item of tones) item.setAttribute('aria-pressed', item === tone)
    $('.sample-slide').dataset.tone = tone.dataset.tone
    if (!reduced) {
      $('.layers').animate([{ transform: 'translateY(6%) scale(.95)' }, { transform: 'none' }], {
        duration: 520,
        easing: ease,
      })
    }
  }
}

const tabs = [...document.querySelectorAll('.case-tabs button')]
function selectCase(tab) {
  tabs.forEach((button) => {
    button.setAttribute('aria-pressed', button === tab)
    document.getElementById(button.getAttribute('aria-controls')).hidden = button !== tab
  })
}
tabs.forEach((tab, i) => {
  tab.onclick = () => selectCase(tab)
  tab.onkeydown = (event) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return
    event.preventDefault()
    event.stopPropagation()
    const next = tabs[mod(i + (event.key === 'ArrowRight' ? 1 : -1), tabs.length)]
    selectCase(next)
    next.focus()
  }
})
selectCase(tabs[0])
$('.case-tabs').hidden = false

// Reveal once, without hiding content when scripts or motion are disabled.
const reveal = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      reveal.unobserve(target)
      target.classList.add('arrived')
    }
  },
  { threshold: 0.12 },
)
document.querySelectorAll('.story, .casebook, .entry, .agent-layout').forEach((item) => reveal.observe(item))
