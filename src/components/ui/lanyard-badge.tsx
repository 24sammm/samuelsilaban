"use client"

import * as React from "react"

export interface LanyardBadgeProps {
  front?: React.ReactNode
  back?: React.ReactNode
  title?: string
  subtitle?: string
  name?: string
  role?: string
  strapText?: string
  strapLabel?: string
  strapColor?: string
  inkColor?: string
  cardColor?: string
  flipButton?: boolean
  cardWidth?: number
  height?: string
  anchorX?: number
  className?: string
}

type Pt = { x: number; y: number; px: number; py: number; w: number }
type Link = [number, number, number]
type Spin = { a: number; v: number }

function integrate(pts: Pt[], dt: number, gravity: number, damping: number) {
  for (const p of pts) {
    if (!p.w) continue
    const vx = (p.x - p.px) * damping
    const vy = (p.y - p.py) * damping
    p.px = p.x
    p.py = p.y
    p.x += vx
    p.y += vy + gravity * dt * dt
  }
}

function solve(pts: Pt[], links: Link[], iterations: number) {
  for (let k = 0; k < iterations; k += 1) {
    for (const [i, j, rest] of links) {
      const a = pts[i]
      const b = pts[j]
      const weights = a.w + b.w
      if (!weights) continue
      const dx = b.x - a.x
      const dy = b.y - a.y
      const distance = Math.hypot(dx, dy) || 1e-6
      const force = (distance - rest) / (distance * weights)
      a.x += dx * force * a.w
      a.y += dy * force * a.w
      b.x -= dx * force * b.w
      b.y -= dy * force * b.w
    }
  }
}

function spinStep(spin: Spin, target: number, dt: number, drive: number) {
  spin.v += (-(spin.a - target) * 18 - spin.v * 3.2 + drive) * dt
  spin.a += spin.v * dt
}

function swingAngle(top: Pt, bottom: Pt) {
  return Math.atan2(bottom.x - top.x, bottom.y - top.y)
}

function drawMandala(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.lineWidth = Math.max(0.8, radius * 0.018)
  for (const scale of [1, 0.9, 0.62, 0.26]) {
    ctx.beginPath()
    ctx.arc(0, 0, radius * scale, 0, Math.PI * 2)
    ctx.stroke()
  }
  for (let i = 0; i < 16; i += 1) {
    ctx.save()
    ctx.rotate((i / 16) * Math.PI * 2)
    ctx.beginPath()
    ctx.ellipse(0, -radius * 0.76, radius * 0.07, radius * 0.13, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.rotate(Math.PI / 16)
    ctx.beginPath()
    ctx.arc(0, -radius * 0.95, radius * 0.018, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  for (let i = 0; i < 8; i += 1) {
    ctx.save()
    ctx.rotate((i / 8) * Math.PI * 2)
    ctx.beginPath()
    ctx.moveTo(0, -radius * 0.26)
    ctx.bezierCurveTo(radius * 0.12, -radius * 0.4, radius * 0.1, -radius * 0.52, 0, -radius * 0.6)
    ctx.bezierCurveTo(-radius * 0.1, -radius * 0.52, -radius * 0.12, -radius * 0.4, 0, -radius * 0.26)
    ctx.stroke()
    ctx.restore()
  }
  ctx.beginPath()
  ctx.arc(0, 0, radius * 0.07, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function makeStrap(
  length: number,
  width: number,
  dpr: number,
  opts: { color: string; ink: string; text: string; label: string; plain?: boolean },
) {
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(width * dpr))
  canvas.height = Math.max(1, Math.round(length * dpr))
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Unable to create the lanyard strap texture.")

  ctx.setTransform(0, dpr, -dpr, 0, canvas.width, 0)
  const fabric = ctx.createLinearGradient(0, 0, 0, width)
  fabric.addColorStop(0, "rgba(0,0,0,0.24)")
  fabric.addColorStop(0.18, "rgba(255,255,255,0.04)")
  fabric.addColorStop(0.5, "rgba(255,255,255,0.2)")
  fabric.addColorStop(0.82, "rgba(255,255,255,0.04)")
  fabric.addColorStop(1, "rgba(0,0,0,0.28)")
  ctx.fillStyle = opts.color
  ctx.fillRect(0, 0, length, width)
  ctx.fillStyle = fabric
  ctx.globalAlpha = 0.8
  ctx.fillRect(0, 0, length, width)
  ctx.globalAlpha = 1
  ctx.strokeStyle = ctx.fillStyle = opts.ink

  if (!opts.plain) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, length, width)
    ctx.clip()
    ctx.textBaseline = "middle"
    const textFont = `700 ${Math.max(5, Math.round(width * 0.29))}px "JetBrains Mono", monospace`
    const labelFont = `500 ${Math.max(4, Math.round(width * 0.2))}px "JetBrains Mono", monospace`
    const displayText = opts.text.toUpperCase()
    ctx.font = textFont
    const textWidth = ctx.measureText(displayText).width
    ctx.font = labelFont
    const labelWidth = ctx.measureText(opts.label.toUpperCase()).width
    const gap = width * 0.85
    let x = width * 0.8
    while (x < length) {
      ctx.globalAlpha = 0.34
      ctx.beginPath()
      ctx.moveTo(x, width * 0.5)
      ctx.lineTo(x + width * 0.2, width * 0.3)
      ctx.lineTo(x + width * 0.4, width * 0.5)
      ctx.lineTo(x + width * 0.2, width * 0.7)
      ctx.closePath()
      ctx.fill()
      ctx.globalAlpha = 0.95
      ctx.font = textFont
      ctx.fillText(displayText, x + width * 0.65, width * 0.38)
      ctx.font = labelFont
      ctx.globalAlpha = 0.68
      ctx.fillText(opts.label.toUpperCase(), x + width * 0.65, width * 0.68)
      x += Math.max(textWidth, labelWidth) + gap
    }
    ctx.restore()
  }

  ctx.globalAlpha = 0.38
  ctx.lineWidth = Math.max(0.7, width * 0.035)
  ctx.setLineDash([width * 0.12, width * 0.15])
  ctx.beginPath()
  ctx.moveTo(0, 1.5)
  ctx.lineTo(length, 1.5)
  ctx.moveTo(0, width - 1.5)
  ctx.lineTo(length, width - 1.5)
  ctx.stroke()
  ctx.setLineDash([])
  return canvas
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = (event?: MediaQueryListEvent) => setReduced(event ? event.matches : media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])
  return reduced
}

function Ornament({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  const ring = Array.from({ length: 16 }, (_, i) => i * 22.5)
  return (
    <svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" strokeWidth={1.4} className={className} style={style} aria-hidden="true">
      <circle r={96} />
      <circle r={86} />
      <circle r={60} />
      <circle r={25} />
      {ring.map((angle) => (
        <ellipse key={angle} cx={0} cy={-73} rx={6.5} ry={12} transform={`rotate(${angle})`} />
      ))}
      {ring.map((angle) => (
        <circle key={`dot-${angle}`} cx={0} cy={-91} r={1.8} fill="currentColor" transform={`rotate(${angle + 11.25})`} />
      ))}
      {ring.slice(0, 8).map((_, i) => (
        <path key={`petal-${i}`} d="M0 -25 C 12 -38, 10 -50, 0 -58 C -10 -50, -12 -38, 0 -25" transform={`rotate(${i * 45})`} />
      ))}
      <circle r={6} fill="currentColor" />
    </svg>
  )
}

function Arrow({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 20 200" fill="none" stroke="currentColor" strokeWidth={1.4} className={className} style={style} aria-hidden="true">
      <path d="M10 4 L10 196 M3 18 L10 4 L17 18 M4 182 L10 170 L16 182 M4 194 L10 182 L16 194" />
    </svg>
  )
}

export default function LanyardBadge({
  front,
  back,
  title = "The Future Is Handmade",
  subtitle = "Design Week · Vol. 2 · 2026",
  name = "Alex Morgan",
  role = "Documentation",
  strapText = "the future is handmade",
  strapLabel = "DESIGN WEEK 2026",
  strapColor = "#141312",
  inkColor = "#b59a6c",
  cardColor = "#e8dfcc",
  flipButton = true,
  cardWidth = 240,
  height = "100svh",
  anchorX = 0.5,
  className = "",
}: LanyardBadgeProps) {
  const rootRef = React.useRef<HTMLElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const cardRef = React.useRef<HTMLDivElement | null>(null)
  const innerRef = React.useRef<HTMLDivElement | null>(null)
  const reduced = usePrefersReducedMotion()
  const flipRef = React.useRef<() => void>(() => {})
  const [showBack, setShowBack] = React.useState(false)
  const backRef = React.useRef(showBack)
  backRef.current = showBack

  const cw = cardWidth
  const ch = Math.round(cardWidth * 1.5)
  const ringR = Math.max(7, Math.round(cw * 0.036))
  const clipH = Math.round(cw * 0.1)
  const look = React.useRef({ strapText, strapLabel, strapColor, inkColor })
  look.current = { strapText, strapLabel, strapColor, inkColor }
  const lookKey = [strapText, strapLabel, strapColor, inkColor].join("|")

  React.useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const card = cardRef.current
    const inner = innerRef.current
    const ctx = canvas?.getContext("2d")
    if (!root || !canvas || !card || !inner || !ctx) return

    const sw = Math.max(14, Math.round(cw * 0.1))
    const lowLen = sw * 2.2
    const arm = ringR * 2 + clipH + ch * 0.55
    const segmentCount = 14
    const step = 1 / 120
    const gravity = 1200
    const iterations = 18
    let pts: Pt[] = []
    let links: Link[] = []
    let left: number[] = []
    let right: number[] = []
    let low: number[] = []
    let buckleIndex = 0
    let topIndex = 0
    let cardIndex = 0
    let strandRest = 1
    let lowerStrapRest = 1
    let dpr = 1
    let width = 1
    let height = 1
    let strapTexture: HTMLCanvasElement
    let plainTexture: HTMLCanvasElement
    const spin: Spin = { a: 0, v: 0 }
    let spinTarget = backRef.current ? Math.PI : 0
    spin.a = spinTarget

    const add = (x: number, y: number, w: number) => {
      pts.push({ x, y, px: x, py: y, w })
      return pts.length - 1
    }
    const strand = (from: number, to: number, count: number, slack: number) => {
      const a = pts[from]
      const b = pts[to]
      const rest = (Math.hypot(b.x - a.x, b.y - a.y) * slack) / count
      const ids = [from]
      for (let i = 1; i < count; i += 1) {
        ids.push(add(a.x + ((b.x - a.x) * i) / count, a.y + ((b.y - a.y) * i) / count, 1))
      }
      ids.push(to)
      for (let i = 0; i < count; i += 1) links.push([ids[i], ids[i + 1], rest])
      return { ids, rest }
    }

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, root.clientWidth)
      height = Math.max(1, root.clientHeight)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      pts = []
      links = []
      const centerRatio = window.matchMedia("(max-width: 760px)").matches ? 0.5 : anchorX
      const center = width * Math.max(0.1, Math.min(0.9, centerRatio))
      const spread = Math.min(width * 0.25, cw * 1.3)
      const top = -sw * 2
      const buckleY = Math.max(height * 0.16, Math.min(height * 0.42, height - (lowLen + ringR * 2 + clipH + ch) - 28))

      const leftAnchor = add(center - spread, top, 0)
      buckleIndex = add(center, buckleY, 1.4)
      const leftStrand = strand(leftAnchor, buckleIndex, segmentCount, 1.03)
      const rightAnchor = add(center + spread, top, 0)
      const rightStrand = strand(rightAnchor, buckleIndex, segmentCount, 1.03)
      topIndex = add(center, buckleY + lowLen, 0.8)
      const lowerStrap = strand(buckleIndex, topIndex, 3, 1)
      lowerStrapRest = lowerStrap.rest
      cardIndex = add(center, buckleY + lowLen + arm, 0.25)
      links.push([topIndex, cardIndex, arm])
      left = leftStrand.ids
      right = rightStrand.ids
      low = lowerStrap.ids
      strandRest = leftStrand.rest

      const options = look.current
      const textureOptions = {
        color: options.strapColor,
        ink: options.inkColor,
        text: options.strapText,
        label: options.strapLabel,
      }
      strapTexture = makeStrap(strandRest * segmentCount + 4, sw, dpr, textureOptions)
      plainTexture = makeStrap(lowLen + 4, sw * 0.8, dpr, { ...textureOptions, color: "#f4efe4", plain: true })

      if (reduced) {
        for (let i = 0; i < 900; i += 1) {
          integrate(pts, step, gravity, 0.98)
          solve(pts, links, iterations)
        }
      } else {
        pts[cardIndex].x += cw * 0.55
        pts[cardIndex].px = pts[cardIndex].x - 0.85
        spin.v = 2.5
      }
    }

    const ribbon = (ids: number[], texture: HTMLCanvasElement, light: number, rest = strandRest) => {
      const textureWidth = texture.width
      for (let i = 0; i < ids.length - 1; i += 1) {
        const a = pts[ids[i]]
        const b = pts[ids[i + 1]]
        const dx = (b.x - a.x) * dpr
        const dy = (b.y - a.y) * dpr
        const length = Math.hypot(dx, dy) || 1e-6
        const tx = dx / length
        const ty = dy / length
        const nx = ty
        const ny = -tx
        const v0 = i * rest * dpr
        const dv = rest * dpr
        const scale = length / dv
        ctx.setTransform(nx, ny, tx * scale, ty * scale, a.x * dpr - (nx * textureWidth) / 2 - tx * scale * v0, a.y * dpr - (ny * textureWidth) / 2 - ty * scale * v0)
        const sourceHeight = Math.min(dv + 1.5, texture.height - v0)
        if (sourceHeight > 0) ctx.drawImage(texture, 0, v0, textureWidth, sourceHeight, 0, v0, textureWidth, sourceHeight)
        const shade = 0.22 * (1 - Math.max(0, nx * light))
        ctx.fillStyle = `rgba(0,0,0,${shade.toFixed(3)})`
        ctx.fillRect(0, v0, textureWidth, dv + 1)
      }
    }

    const metal = (x0: number, y0: number, x1: number, y1: number) => {
      const gradient = ctx.createLinearGradient(x0, y0, x1, y1)
      gradient.addColorStop(0, "#f4efe4")
      gradient.addColorStop(0.45, "#b9b0a0")
      gradient.addColorStop(0.55, "#8f8778")
      gradient.addColorStop(1, "#ece6da")
      return gradient
    }

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (!strapTexture || !plainTexture) return
      ctx.imageSmoothingEnabled = true
      ribbon(left, strapTexture, -1)
      ribbon(right, strapTexture, 1)
      ribbon(low, plainTexture, 0, lowerStrapRest)

      const buckle = pts[buckleIndex]
      const topPoint = pts[topIndex]
      const angle = Math.atan2(topPoint.x - buckle.x, topPoint.y - buckle.y)
      const unit = sw / 20
      ctx.setTransform(dpr, 0, 0, dpr, buckle.x * dpr, buckle.y * dpr)
      ctx.rotate(-angle)
      ctx.shadowColor = "rgba(0,0,0,0.3)"
      ctx.shadowBlur = 6 * dpr
      ctx.shadowOffsetY = 2 * dpr
      ctx.fillStyle = metal(-16 * unit, 0, 16 * unit, 0)
      ctx.beginPath()
      ctx.roundRect(-15 * unit, -14 * unit, 30 * unit, 17 * unit, 3 * unit)
      ctx.fill()
      ctx.beginPath()
      ctx.roundRect(-11 * unit, unit, 22 * unit, 15 * unit, [2 * unit, 2 * unit, 6 * unit, 6 * unit])
      ctx.fill()
      ctx.shadowColor = "transparent"
      ctx.fillStyle = "rgba(40,36,30,0.55)"
      ctx.fillRect(-10 * unit, -9 * unit, 20 * unit, 2.2 * unit)
      ctx.fillRect(-5 * unit, 6 * unit, 10 * unit, 3 * unit)
      ctx.strokeStyle = "rgba(255,255,255,0.6)"
      ctx.lineWidth = 0.8 * unit
      ctx.beginPath()
      ctx.moveTo(-13 * unit, -12.5 * unit)
      ctx.lineTo(13 * unit, -12.5 * unit)
      ctx.stroke()

      ctx.setTransform(dpr, 0, 0, dpr, topPoint.x * dpr, (topPoint.y + ringR * 0.8) * dpr)
      ctx.lineWidth = Math.max(2.5, ringR * 0.38)
      ctx.strokeStyle = metal(-ringR, -ringR, ringR, ringR)
      ctx.beginPath()
      ctx.arc(0, 0, ringR, 0, Math.PI * 2)
      ctx.stroke()
    }

    const place = () => {
      const topPoint = pts[topIndex]
      const cardPoint = pts[cardIndex]
      const swing = swingAngle(topPoint, cardPoint)
      card.style.transform = `translate3d(${(topPoint.x - cw / 2).toFixed(2)}px,${(topPoint.y + ringR).toFixed(2)}px,0) rotate(${-swing.toFixed(4)}rad)`
      inner.style.transform = `perspective(1100px) rotateY(${spin.a.toFixed(4)}rad)`
      const edge = 1 - Math.abs(Math.cos(spin.a))
      inner.style.setProperty("--lyd-dim", (edge * 0.5).toFixed(3))
      inner.style.setProperty("--lyd-shine", `${(50 + Math.sin(spin.a) * 70 + swing * 90).toFixed(1)}%`)
    }

    type Drag = { id: number; ox: number; oy: number; tx: number; ty: number; sx: number; sy: number; moved: boolean }
    let drag: Drag | null = null
    const local = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect()
      return [event.clientX - rect.left, event.clientY - rect.top]
    }
    const flip = () => {
      spinTarget = spinTarget === 0 ? Math.PI : 0
      setShowBack(spinTarget !== 0)
    }
    flipRef.current = flip
    const onDown = (event: PointerEvent) => {
      if (event.button > 0) return
      const [x, y] = local(event)
      const point = pts[topIndex]
      drag = { id: event.pointerId, ox: point.x - x, oy: point.y - y, tx: point.x, ty: point.y, sx: x, sy: y, moved: false }
      point.w = 0
      card.setPointerCapture(event.pointerId)
      card.style.cursor = "grabbing"
    }
    const onMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return
      const [x, y] = local(event)
      drag.tx = x + drag.ox
      drag.ty = y + drag.oy
      if (Math.hypot(x - drag.sx, y - drag.sy) > 5) drag.moved = true
    }
    const onUp = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return
      if (!drag.moved) flip()
      drag = null
      pts[topIndex].w = 0.8
      card.style.cursor = "grab"
    }
    card.addEventListener("pointerdown", onDown)
    card.addEventListener("pointermove", onMove)
    card.addEventListener("pointerup", onUp)
    card.addEventListener("pointercancel", onUp)

    let frame = 0
    let accumulator = 0
    let last = performance.now()
    let time = 0
    const tick = (now: number) => {
      accumulator += Math.min(0.05, (now - last) / 1000)
      last = now
      let steps = 0
      while (accumulator >= step && steps < 8) {
        accumulator -= step
        steps += 1
        time += step
        if (drag) {
          const point = pts[topIndex]
          point.px = point.x
          point.py = point.y
          point.x += (drag.tx - point.x) * 0.35
          point.y += (drag.ty - point.y) * 0.35
        }
        const cardPoint = pts[cardIndex]
        if (!reduced && !drag) {
          cardPoint.x += (22 * Math.sin(time * 0.7) + 12 * Math.sin(time * 1.9)) * step * step
        }
        integrate(pts, step, gravity, 0.992)
        solve(pts, links, iterations)
        const velocity = (cardPoint.x - cardPoint.px) / step
        spinStep(spin, spinTarget, step, velocity * 0.03 + (reduced ? 0 : 0.6 * Math.sin(time * 0.5)))
      }
      draw()
      place()
      frame = requestAnimationFrame(tick)
    }

    build()
    draw()
    place()
    frame = requestAnimationFrame(tick)
    const observer = new ResizeObserver(() => {
      if (Math.abs(root.clientWidth - width) < 1 && Math.abs(root.clientHeight - height) < 1) return
      build()
      draw()
      place()
    })
    observer.observe(root)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      card.removeEventListener("pointerdown", onDown)
      card.removeEventListener("pointermove", onMove)
      card.removeEventListener("pointerup", onUp)
      card.removeEventListener("pointercancel", onUp)
    }
  }, [reduced, cw, ch, ringR, clipH, lookKey, anchorX])

  const face: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    borderRadius: cw * 0.06,
    overflow: "hidden",
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
    boxShadow: "0 18px 40px -12px rgba(0,0,0,0.45), 0 2px 6px rgba(0,0,0,0.2)",
  }
  const shade = (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: "linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.28) 50%, transparent 65%) var(--lyd-shine, 50%) 0 / 250% 100% no-repeat, rgba(0,0,0,var(--lyd-dim, 0))",
      }}
    />
  )
  const slot = (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        top: cw * 0.05,
        left: "50%",
        width: cw * 0.2,
        height: cw * 0.035,
        transform: "translateX(-50%)",
        borderRadius: 999,
        background: "rgba(0,0,0,0.28)",
        boxShadow: "inset 0 1px 2px rgba(0,0,0,0.5)",
      }}
    />
  )
  const scale = cw / 240

  const defaultFront = (
    <div className="relative h-full w-full" style={{ background: cardColor, color: inkColor }}>
      <Ornament className="absolute" style={{ width: 300 * scale, right: -130 * scale, top: 100 * scale, maxWidth: "none" }} />
      <Ornament className="absolute" style={{ width: 210 * scale, left: -40 * scale, bottom: -70 * scale, maxWidth: "none", opacity: 0.8 }} />
      <Arrow className="absolute" style={{ width: 14 * scale, height: 250 * scale, left: 26 * scale, top: 110 * scale, transform: "rotate(-14deg)", maxWidth: "none" }} />
      <div className="absolute" style={{ left: 22 * scale, top: 34 * scale, right: 22 * scale }}>
        <div style={{ fontFamily: '"Oswald", "Bebas Neue", "Arial Narrow", Impact, sans-serif', fontWeight: 700, fontSize: 25 * scale, lineHeight: 1, textTransform: "uppercase" }}>
          {title}
        </div>
        <div style={{ fontSize: 6.5 * scale, marginTop: 6 * scale, letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.85 }}>
          {subtitle}
        </div>
      </div>
    </div>
  )
  const defaultBack = (
    <div className="relative h-full w-full" style={{ background: cardColor }}>
      <Ornament className="absolute" style={{ width: 150 * scale, right: -30 * scale, top: 30 * scale, color: inkColor, opacity: 0.6, maxWidth: "none" }} />
      <div className="absolute" style={{ left: 22 * scale, top: 70 * scale, color: strapColor }}>
        <Ornament style={{ width: 26 * scale, color: inkColor }} />
        <div style={{ width: 16 * scale, height: 2 * scale, background: strapColor, margin: `${14 * scale}px 0 ${8 * scale}px` }} />
        <div style={{ fontFamily: '"Oswald", "Bebas Neue", "Arial Narrow", Impact, sans-serif', fontWeight: 700, fontSize: 17 * scale, lineHeight: 1.05, textTransform: "uppercase" }}>{name}</div>
        <div style={{ fontSize: 7 * scale, marginTop: 3 * scale, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.7 }}>{role}</div>
      </div>
      <div className="absolute overflow-hidden" style={{ left: 0, right: 0, bottom: 0, height: "44%", background: strapColor, borderTopLeftRadius: 40 * scale, color: cardColor }}>
        <Ornament className="absolute" style={{ width: 230 * scale, left: -20 * scale, top: -40 * scale, opacity: 0.85, maxWidth: "none" }} />
        <Arrow className="absolute" style={{ width: 12 * scale, height: 220 * scale, left: 150 * scale, top: -40 * scale, transform: "rotate(62deg)", maxWidth: "none" }} />
      </div>
    </div>
  )

  return (
    <section
      ref={rootRef}
      className={`relative w-full overflow-visible select-none ${className}`}
      style={{ height }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none", display: "block", pointerEvents: "none" }}
      />
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-label="Portfolio badge. Drag to swing, click or press Enter to flip."
        aria-pressed={showBack}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            flipRef.current()
          }
        }}
        className="absolute left-0 top-0 outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
        style={{ width: cw, height: ch + ringR + clipH, transformOrigin: "50% 0", cursor: "grab", touchAction: "none", willChange: "transform" }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 64 104"
          className="absolute"
          style={{
            left: "50%",
            top: -ringR * 0.25,
            width: cw * 0.14,
            height: clipH + cw * 0.12,
            transform: "translateX(-50%)",
            overflow: "visible",
            filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.38))",
            zIndex: 2,
          }}
        >
          <defs>
            <linearGradient id="lanyard-hook-metal" x1="0" x2="1">
              <stop offset="0" stopColor="#8f887e" />
              <stop offset="0.28" stopColor="#f4efe4" />
              <stop offset="0.52" stopColor="#aaa294" />
              <stop offset="0.78" stopColor="#faf7ef" />
              <stop offset="1" stopColor="#928a7e" />
            </linearGradient>
          </defs>
          <rect x="25" y="7" width="14" height="13" rx="4" fill="url(#lanyard-hook-metal)" stroke="#746d63" strokeWidth="2" />
          <path d="M26 11h12M26 15h12" stroke="rgba(255,255,255,0.72)" strokeWidth="1.2" />
          <circle cx="32" cy="23" r="4.3" fill="url(#lanyard-hook-metal)" stroke="#746d63" strokeWidth="1.8" />
          <path
            d="M31 26c-4.4.5-6.5 3.5-7.3 8.2l-5.2 35.9c-1.4 9.3 3.7 16 11.6 17.2 8.2 1.2 14.6-4.1 14.6-12.2 0-5.6-3.1-9.2-8.5-12.7"
            fill="none"
            stroke="#746d63"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M31 26c-4.4.5-6.5 3.5-7.3 8.2l-5.2 35.9c-1.4 9.3 3.7 16 11.6 17.2 8.2 1.2 14.6-4.1 14.6-12.2 0-5.6-3.1-9.2-8.5-12.7"
            fill="none"
            stroke="url(#lanyard-hook-metal)"
            strokeWidth="5.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="m34.5 39.5 10 28.1"
            fill="none"
            stroke="#746d63"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="m34.5 39.5 10 28.1"
            fill="none"
            stroke="url(#lanyard-hook-metal)"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <circle cx="34.5" cy="39.5" r="3.2" fill="url(#lanyard-hook-metal)" stroke="#746d63" strokeWidth="1.4" />
          <path d="M27 33 21.8 68.5" fill="none" stroke="rgba(255,255,255,0.82)" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
        <div ref={innerRef} style={{ position: "absolute", left: 0, right: 0, top: ringR + clipH * 0.6, height: ch, transformStyle: "preserve-3d" }}>
          <div style={face}>
            {front ?? defaultFront}
            {slot}
            {shade}
          </div>
          <div style={{ ...face, transform: "rotateY(180deg)" }}>
            {back ?? defaultBack}
            {slot}
            {shade}
          </div>
        </div>
      </div>
      {flipButton && (
        <button
          type="button"
          onClick={() => flipRef.current()}
          aria-pressed={showBack}
          className="absolute right-4 top-4 z-10 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/80 px-4 py-2 text-sm font-medium text-[var(--color-foreground)] shadow-sm backdrop-blur transition-colors hover:bg-[var(--color-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
        >
          <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform duration-500 motion-reduce:transition-none" style={{ transform: showBack ? "scaleX(-1)" : "none" }}>
            <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" />
            <path d="M3 21v-5h5" />
          </svg>
          {showBack ? "Show front" : "Show back"}
        </button>
      )}
    </section>
  )
}
