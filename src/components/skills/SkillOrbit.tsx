'use client'

import { useEffect, useRef } from 'react'
import { useWorldStore } from '@/store/worldStore'
import { useReducedMotion } from '@/hooks/useReducedMotion'

// Project a twisted torus onto the screen. Depth changes both the point size
// and the brightness of each thread as it passes the viewer.
export function SkillOrbit({ group }: { group: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const low = useWorldStore((s) => s.quality === 'low')
  const open = useWorldStore((s) => s.isCaseStudyOpen)
  const reduced = useReducedMotion()
  useEffect(() => {
    const surface = canvas.current!
    const ctx = surface.getContext('2d')
    if (!ctx) return
    if (open) return
    const compact = low || surface.clientWidth < 420
    const rings = low ? 72 : compact ? 100 : 164
    const points = low ? 24 : compact ? 32 : 58
    const scale = surface.width / 800
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    const tau = Math.PI * 2
    const waves = [3, 4, 5, 2, 6][group]
    const accent = getComputedStyle(surface).getPropertyValue('--accent').trim()
    const light = ctx.createLinearGradient(90, 120, 680, 650)
    light.addColorStop(0, '#70a4ff')
    light.addColorStop(0.45, accent)
    light.addColorStop(1, '#faffef')
    const start = performance.now()
    let frame = 0
    let last = -100
    let tilt = 0,
      target = 0
    function move(e: PointerEvent) {
      target = (e.clientX / innerWidth - 0.5) * 0.76
    }
    const draw = (now: number) => {
      if (!reduced) frame = requestAnimationFrame(draw)
      if (now - last < (low ? 40 : compact ? 32 : 22)) return
      last = now
      const t = (now - start) * 0.001
      tilt += (target - tilt) * 0.08
      const a = 0.63 + tilt + Math.sin(t * 0.55) * 0.2
      const ca = Math.cos(a),
        sa = Math.sin(a)
      const turn = t * 0.28 + group * 0.5
      const ct = Math.cos(turn),
        st = Math.sin(turn)
      ctx.clearRect(0, 0, 800, 800)
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = light
      for (let i = 0; i < rings; i++) {
        const u = (i / rings) * tau
        const sin = Math.sin(u),
          cos = Math.cos(u)
        const bend = u * waves + t * 0.81
        const z0 = 89 * Math.cos(bend)
        const r0 = 218 + 38 * Math.sin(bend)
        for (let k = 0; k < points; k++) {
          const v = (k / points) * tau + u * 1.5 + t * 0.6
          const r = r0 + 68 * Math.cos(v)
          const z = z0 + 68 * Math.sin(v)
          const x = r * cos
          const y = r * sin * ca - z * sa
          const depth = r * sin * sa + z * ca
          const projection = 930 / (1060 - depth)
          const size = Math.pow(projection, 1.8) * (low ? 6.8 : compact ? 5.2 : 3.8)
          ctx.globalAlpha = Math.min(1, 0.19 + size * 0.13 + 0.18 * Math.sin(3 * v + bend))
          ctx.fillRect(
            400 + (x * ct - y * st) * projection,
            400 + (x * st + y * ct) * projection,
            size,
            size,
          )
        }
      }
    }
    draw(start)
    if (!reduced && !low) window.addEventListener('pointermove', move)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
    }
  }, [group, reduced, low, open])
  return (
    <canvas
      className="skill-points"
      ref={canvas}
      width={low ? 432 : 800}
      height={low ? 432 : 800}
      aria-hidden="true"
    />
  )
}
