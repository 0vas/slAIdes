// A short first-visit animation. No dependencies or network requests.
;(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  if (document.documentElement.hasAttribute('data-reduce-motion') || motion.matches || location.hash || location.search || scrollY) return
  try {
    if (sessionStorage.getItem('slides-intro')) return
    sessionStorage.setItem('slides-intro', 'seen')
  } catch {
    /* Private browsing may disable storage. */
  }

  const intro = document.createElement('div')
  intro.id = 'intro'
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const skip = document.createElement('button')
  skip.textContent = document.documentElement.lang === 'en' ? 'Skip intro →' : 'Saltar intro →'
  intro.append(canvas, skip)
  document.body.append(intro)
  const step = Math.max(7, Math.ceil(innerWidth / 140), Math.ceil(innerHeight / 110))
  const cols = Math.ceil(innerWidth / step)
  const rows = Math.ceil(innerHeight / step)
  const ratio = Math.min(1.5, devicePixelRatio)
  canvas.width = innerWidth * ratio
  canvas.height = innerHeight * ratio
  ctx.scale(ratio, ratio)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const sparks = Array.from({ length: Math.min(124, Math.ceil((innerWidth * innerHeight) / 11000)) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    size: 8 + 38 * Math.random() ** 3,
    delay: Math.random() * 0.55,
  }))
  const cells = []
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = (col + 0.5) * step,
        y = (row + 0.5) * step
      let distance = Math.hypot(x - innerWidth / 2, y - innerHeight / 2) * 0.3
      for (const spark of sparks) distance = Math.min(distance, Math.hypot(x - spark.x, y - spark.y))
      cells.push({ x, y, noise: Math.random(), delay: distance + Math.random() * 48 })
    }
  }
  const last = cells.reduce((max, c) => Math.max(c.delay, max), 0)
  const ramp = ' .:;+=x%#@'
  const dissolve = [...cells].sort((a, b) => a.delay - b.delay)
  let cleared = 0
  function curve(t) {
    const x = Math.max(0, Math.min(t, 1))
    return x * x * (3 - 2 * x)
  }

  function eye(t) {
    const blink = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 2.24) / 0.32)))
    const lid = 0.02 + 0.48 * curve((t - 0.32) / 0.94) * (1 - blink)
    const gaze =
      -0.2 * curve((t - 1.41) / 0.42) + 0.39 * curve((t - 2.14) / 0.5) - 0.19 * curve((t - 2.96) / 0.5)
    const zoom = 1 + 0.9 * curve((t - 3.5) / 1.3)
    const unit = Math.min(innerWidth * 0.37, innerHeight * 0.55) * zoom
    const morph = curve((t - 4.215) / 1.2)
    const exponent = 2 - 1.5 * morph
    ctx.fillStyle = '#0d0610'
    ctx.fillRect(0, 0, innerWidth, innerHeight)
    ctx.font = '600 ' + step * 1.42 + 'px Menlo,monospace'
    for (const cell of cells) {
      if (cell.noise > t * 2.8) continue
      const x = (cell.x - innerWidth / 2) / unit,
        y = (cell.y - innerHeight / 2) / unit
      const ax = Math.abs(x),
        ay = Math.abs(y)
      const shell = x ** 4 + (y / 0.74) ** 4
      const r = Math.hypot(x, y)
      const iris = Math.hypot(x - gaze, y) / 0.47
      let light = cell.noise * 0.1,
        color = '#fff3f7'
      if (shell < 1) {
        light = 0.91 - 0.3 * shell - 0.12 * y
        if (Math.abs(ax - 0.74) < 0.012 || shell > 0.92) light *= 0.45
        const bolt = Math.hypot(ax - 0.82, ay - 0.47)
        if (bolt < 0.055) light = bolt < 0.025 ? 0.98 : 0.22
        if (r < 0.67) light = 0.16
      }
      light *= 1 - morph
      if (Math.abs(x - gaze) ** exponent + ay ** exponent < 0.47 ** exponent && (ay < lid || morph > 0)) {
        const ring = Math.cos(iris * 28)
        light = 0.75 + 0.13 * ring + 0.11 * cell.noise
        color = ring > 0.68 ? '#ffb2ce' : '#b11c54'
        if (iris < 0.39) light = 0.025
        if (Math.abs(x - gaze + 0.16) < 0.068 && Math.abs(y + 0.16) < 0.068) {
          light = Math.abs(x - gaze + 0.16) < 0.009 || Math.abs(y + 0.16) < 0.009 ? 0.2 : 1
          color = 'white'
        }
        if (morph) {
          light += (1 - light) * morph
          color = t > 5.44 ? '#fff5f8' : '#ed6297'
        }
      } else if (ax < 0.64 && ay > lid && (ay < lid + 0.17 || r < 0.6)) {
        color = '#db3677'
        light = (ay - lid < 0.025 ? 1 : 0.68 + 0.14 * Math.cos(ay * 142)) * (1 - morph)
      }
      if (light < 0.055) continue
      ctx.fillStyle = color
      ctx.globalAlpha = light
      ctx.fillText(ramp[Math.ceil(light * 9)], cell.x, cell.y)
    }
    ctx.globalAlpha = 1
    for (const spark of sparks) {
      const age = t - 4.94 - spark.delay
      if (age <= 0) continue
      const size = spark.size * curve(age * 4) * (0.84 + 0.16 * Math.sin(age * 14))
      ctx.fillStyle = age > 0.55 ? '#fff3f7' : '#ed6297'
      // Avoid rasterizing a different font size for each twinkling star.
      const { x, y } = spark
      const r = size / 2
      ctx.beginPath()
      ctx.moveTo(x, y - r)
      ctx.quadraticCurveTo(x, y, x + r, y)
      ctx.quadraticCurveTo(x, y, x, y + r)
      ctx.quadraticCurveTo(x, y, x - r, y)
      ctx.quadraticCurveTo(x, y, x, y - r)
      ctx.fill()
    }
    ctx.fillStyle = '#ed6297'
    ctx.fillRect(20, innerHeight - 40, Math.min(240, innerWidth * 0.4) * curve(t / 6.2), 3)
  }

  let frame, revealed
  const start = performance.now()
  function update(now) {
    const t = (now - start) / 294
    if (t < 6.235) eye(t)
    else {
      if (!revealed) {
        revealed = true
        const word = document.querySelector('h1')
        const edges = [0, 19, 35, 46, 65, 82, 100]
        word.animate(
          edges.map((edge) => ({
            clipPath: 'inset(-5% ' + (100 - edge) + '% -5% 0)',
            easing: 'cubic-bezier(.65,0,.35,1)',
          })),
          600,
        )
        document
          .querySelector('#shelf')
          .animate([{ transform: 'translateY(14svh)' }, { transform: 'none' }], {
            duration: 720,
            delay: 120,
            easing: 'cubic-bezier(.16,1,.3,1)',
            fill: 'backwards',
          })
      }
      while (cleared < dissolve.length && dissolve[cleared].delay / last < (t - 6.235) / 1.3) {
        const c = dissolve[cleared++]
        ctx.clearRect(Math.floor(c.x - step / 2), Math.floor(c.y - step / 2), step + 1, step + 1)
      }
    }
    if (t < 7.55) frame = requestAnimationFrame(update)
    else finish()
  }

  function finish() {
    cancelAnimationFrame(frame)
    intro.remove()
    window.removeEventListener('keydown', finish)
    window.removeEventListener('resize', finish)
    motion.removeEventListener('change', finish)
  }
  skip.onclick = finish
  canvas.onclick = finish
  window.addEventListener('keydown', finish)
  window.addEventListener('resize', finish)
  motion.addEventListener('change', finish)
  frame = requestAnimationFrame(update)
})()
