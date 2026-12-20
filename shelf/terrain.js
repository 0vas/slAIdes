// Two independently moving folds. Rasterize the fine ribs only on resize.
;(() => {
  const field = document.querySelector('#terrain')
  const sheets = field.querySelectorAll('canvas')
  const ridge = (t, center, width) => Math.exp(-(((t - center) / width) ** 2))
  function paint(canvas, front) {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    const scale = Math.min(2, devicePixelRatio, 2880 / w)
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    ctx.scale(canvas.width / 1440, canvas.height / 640)
    const tint = ctx.createLinearGradient(0, 0, 1440, 0)
    const colors = front
      ? ['#ba1554', '#ff96b8', '#bc215d', '#790333', '#bd1d56', '#ff8eb2', '#9b144a']
      : ['#ab1d57', '#e44978', '#9b144a', '#63072c', '#a62259', '#ed6297', '#b51d55']
    colors.forEach((color, i) => tint.addColorStop(i / (colors.length - 1), color))
    ctx.strokeStyle = tint
    ctx.globalCompositeOperation = 'lighter'
    const steps = 560
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      ctx.beginPath()
      if (front) {
        ctx.moveTo(-20, 95 + 485 * t)
        ctx.bezierCurveTo(230, 102 + t * 88, 260 + 240 * t, 560 - 246 * t, 715, 500 - 40 * t)
        ctx.bezierCurveTo(1070, 455 + 140 * t, 1160, 298 - t * 138, 1460, 305 + t * 275)
      } else {
        ctx.moveTo(-20, 457 - t * 164)
        ctx.bezierCurveTo(257, 132 + t * 320, 409, 421 + 185 * t, 695, 390 + 56 * t)
        ctx.bezierCurveTo(1098 - 400 * t, 360 - 190 * t, 1150 + t * 122, 28 + 416 * t, 1460, 64 + 370 * t)
      }
      const light =
        0.065 +
        0.44 * ridge(t, 0.28, 0.17) +
        0.72 * ridge(t, 0.042, 0.04) +
        0.32 * ridge(t, 0.68, 0.085) +
        0.22 * ridge(t, 0.97, 0.025)
      ctx.lineWidth = 1.4
      ctx.globalAlpha = light * (i % 7 === 0 ? 0.63 : 0.17)
      ctx.stroke()
    }
  }
  new ResizeObserver(() => sheets.forEach(paint)).observe(field)
})()
