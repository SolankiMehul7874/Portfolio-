'use client'

import { useEffect } from 'react'
import { useWorldStore } from '@/store/worldStore'
import type { PortfolioPartId, TransitionState } from '@/types/world'
import { projects } from '@/data/projects'
import type Lenis from 'lenis'

/** Shared timeline for the camera, DOM chapters and project carousel. */
export function useWorldProgress() {
  const setProgress = useWorldStore((s) => s.setProgress)
  const setSectionId = useWorldStore((s) => s.setSectionId)
  const setPortfolioPart = useWorldStore((s) => s.setPortfolioPart)
  const setTransitionState = useWorldStore((s) => s.setTransitionState)

  useEffect(() => {
    let lenisInstance: Lenis | null = null
    let rafId: number | null = null

    let cancelled = false
    async function init() {
      const { default: LenisClass } = await import('lenis')

      if (cancelled) return
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const lenis = new LenisClass({
        lerp: 0.08, // Slightly tighter for snappier feel
        wheelMultiplier: 1.0, // Default wheel sensitivity
        touchMultiplier: 1.5, // Faster touch response on mobile
        smoothWheel: !reduced,
        syncTouch: false, // Leave vertical inertia to the device
        syncTouchLerp: 0.06, // Smooth out touch momentum
        allowNestedScroll: true,
        infinite: false,
      })

      // @ts-expect-error Global window instance for cross-component navigation
      window.__lenis = lenis
      lenisInstance = lenis

      let lastSlide = -1
      let lastPart: PortfolioPartId = 'world'
      let lastSection = 'hero'
      let lastTransState: TransitionState = 'idle'

      function syncProgress(e: Lenis) {
        const rawProgress = e.progress

        const store = useWorldStore.getState()
        if (store.progress !== rawProgress) setProgress(rawProgress)
        // Update only when entering a different band. Manual slide changes persist
        // until the visitor scrolls to the next one, even during inertial scrolling.
        const slide =
          rawProgress >= 0.58 && rawProgress < 0.75
            ? Math.max(0, Math.min(projects.length-1, Math.floor((rawProgress - 0.61) / 0.125 * projects.length)))
            : -1
        if (slide !== lastSlide && slide >= 0 && !store.isCaseStudyOpen) {
          store.setProjectIndex(slide)
        }
        lastSlide = slide

        // Determine discrete parts and section transitions
        let part: PortfolioPartId = 'world'
        let transState: TransitionState = 'idle'
        let section = 'hero'

        if (rawProgress < 0.18) {
          part = 'world'
          transState = 'idle'
          section = 'hero'
        } else if (rawProgress < 0.26) {
          part = 'world'
          transState = 'exiting' // Entering mist transition to Part 2
          section = 'mist-transition'
        } else if (rawProgress < 0.54) {
          part = 'professional'
          transState = 'active'
          if (rawProgress < 0.36) section = 'academics'
          else if (rawProgress < 0.45) section = 'skills'
          else section = 'experience'
        } else if (rawProgress < 0.6) {
          part = 'professional'
          transState = 'exiting' // Liquid transition to Part 3
          section = 'liquid-transition'
        } else if (rawProgress < 0.88) {
          part = 'showcase'
          transState = 'active'
          if (rawProgress < 0.75) {
            section = 'projects'
          } else {
            section = 'certifications'
          }
        } else if (rawProgress < 0.92) {
          part = 'showcase'
          transState = 'exiting' // Dissolve transition to Part 4
          section = 'dissolve-transition'
        } else {
          part = 'connection'
          transState = 'active'
          if (rawProgress < 0.96) section = 'github'
          else section = 'contact'
        }

        // Only notify chapter subscribers at boundaries.
        if (part !== lastPart) {
          lastPart = part
          setPortfolioPart(part)
        }
        if (transState !== lastTransState) {
          lastTransState = transState
          setTransitionState(transState)
        }
        if (section !== lastSection) {
          lastSection = section
          setSectionId(section)
        }
      }
      lenis.on('scroll', syncProgress)
      syncProgress(lenis)

      function raf(time: number) {
        lenis.raf(time)
        rafId = requestAnimationFrame(raf)
      }

      rafId = requestAnimationFrame(raf)
    }

    init()

    return () => {
      cancelled = true
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
      }
      lenisInstance?.destroy()
      // @ts-expect-error cleanup global lenis
      delete window.__lenis
    }
  }, [setProgress, setSectionId, setPortfolioPart, setTransitionState])
}
