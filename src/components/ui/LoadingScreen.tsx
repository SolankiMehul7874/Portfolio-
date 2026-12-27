'use client'

import { useEffect, useRef } from 'react'
import type Lenis from 'lenis'
import { useWorldStore } from '@/store/worldStore'

function seek(position: number, immediate: boolean, duration = 0.92) {
  const lenis = (window as Window & { __lenis?: Lenis }).__lenis
  const target = position * (document.documentElement.scrollHeight - innerHeight)
  if (lenis) lenis.scrollTo(target, { immediate, duration, easing: (t) => t * t * (3 - 2 * t) })
  else window.scrollTo(0, target)
}

export function navigate(position: number) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) seek(position, true)
  else if (Math.abs(useWorldStore.getState().progress - position) < 0.19) seek(position, false)
  else window.dispatchEvent(new CustomEvent('channel-change', { detail: position }))
}

// A low-resolution canvas keeps the transition to a few thousand pixels,
// independent of screen density. Reuse the same noise field in both directions.
export function LoadingScreen() {
  const mask = useRef<HTMLCanvasElement>(null!)
  const ready = useWorldStore((s) => s.canvasReady)
  const loaded = useWorldStore((s) => s.isAppLoaded)
  useEffect(() => {
    const timer = setTimeout(() => useWorldStore.getState().setCanvasReady(true), 2600)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    if (!ready) return
    const canvas = mask.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const low = useWorldStore.getState().quality === 'low'
    const w = (canvas.width = low ? 44 : 84)
    const h = (canvas.height = Math.ceil((w * innerHeight) / innerWidth))
    const thresholds = Array.from(
      { length: w * h },
      (_, i) => (Math.floor(i / w) / h) * 0.72 + Math.random() * 0.28,
    )
    let frame = 0
    function animate(destination?: number) {
      if (!ctx) return
      cancelAnimationFrame(frame)
      const boot = destination === undefined
      const begin = performance.now()
      const throughScreens =
        !low && destination === 0.62 && useWorldStore.getState().progress < 0.03
      // Match the camera's departure and arrival under the opaque part of the wipe.
      const duration = low ? 420 : boot ? 630 : throughScreens ? 1160 : 780
      if (throughScreens) seek(0.071, false, 0.48)
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      canvas.style.display = 'block'
      let switched = boot
      function draw(now: number) {
        if (!ctx) return
        const t = reduced ? 1 : Math.min(1, (now - begin) / duration)
        if (!switched && t >= 0.4 && destination !== undefined) {
          switched = true
          if (throughScreens) {
            seek(0.56, true)
            seek(destination, false, 0.86)
          } else seek(destination, true)
        }
        const cover = throughScreens ? Math.max(0, (t - 0.22) / 0.18) : t / 0.4
        const fill = boot ? 1 - t : Math.min(1, cover, (1 - t) / 0.48)
        ctx.clearRect(0, 0, w, h)
        ctx.fillStyle = '#05090a'
        for (let i = 0; i < thresholds.length; i++) {
          if (thresholds[i] < fill) ctx.fillRect(i % w, Math.floor(i / w), 1, 1)
        }
        if (t < 1) frame = requestAnimationFrame(draw)
        else canvas.style.display = 'none'
      }
      draw(begin)
    }
    useWorldStore.getState().setIsAppLoaded(true)
    animate()
    const change = (e: Event) => animate((e as CustomEvent<number>).detail)
    window.addEventListener('channel-change', change)
    return () => {
      window.removeEventListener('channel-change', change)
      cancelAnimationFrame(frame)
    }
  }, [ready])

  return (
    <>
      {!loaded && <div className="signal-loader">MS</div>}
      <canvas aria-hidden="true" ref={mask} className="signal-mask" />
    </>
  )
}
