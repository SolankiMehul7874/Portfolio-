'use client'

import { useEffect, useRef } from 'react'
import { projects } from '@/data/projects'
import { useWorldStore } from '@/store/worldStore'
import { drag, openChannel, phase, inspectProject } from '../world/broadcast'

function moveGallery(offset: number) {
  drag.offset = offset
  const strip = document.querySelector<HTMLElement>('.flat-gallery')
  if (strip) {
    strip.style.transition = offset ? 'none' : 'translate .5s ease-out'
    strip.style.translate = `${-offset * 42}%`
  }
}

export function ProjectsShowcase() {
  const p = useWorldStore((s) =>
    s.progress >= 0.612 && s.progress <= 0.726
      ? 0.62
      : s.progress > 0.55 && s.progress < 0.755
        ? s.progress
        : 0,
  )
  const index = useWorldStore((s) => s.projectIndex)
  const open = useWorldStore((s) => s.isCaseStudyOpen)
  const active = projects[index]
  const start = useRef<number | null>(null)
  const interactive = p >= 0.594 && p < 0.746 && !open
  const next = useWorldStore((s) => s.nextProject)
  const prev = useWorldStore((s) => s.prevProject)

  useEffect(() => {
    if (!interactive) return
    function keys(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'Enter' && e.target === document.body) openChannel(index)
    }
    window.addEventListener('keydown', keys)
    return () => {
      window.removeEventListener('keydown', keys)
      start.current = null
      moveGallery(0)
    }
  }, [interactive, index, prev, next])

  if (!p) return null
  const entrance = phase(p, 0.572, 0.612)
  const exit = phase(p, 0.726, 0.753)
  return (
    <section
      className="cases"
      aria-label="Selected projects"
      inert={!interactive}
      style={{
        opacity: entrance * (1 - exit),
        transform: `translateY(${(1 - entrance) * 13 - exit * 35}%)`,
      }}
    >
      <h2>Selected work</h2>
      <div
        className="drag-strip"
        aria-hidden="true"
        onPointerDown={(e) => {
          if (e.button !== 0) return
          start.current = e.clientX
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (start.current === null) return
          moveGallery(
            Math.max(-1, Math.min(1, (start.current - e.clientX) / (window.innerWidth * 0.42))),
          )
        }}
        onLostPointerCapture={() => {
          start.current = null
          moveGallery(0)
        }}
        onPointerUp={(e) => {
          if (start.current === null) return
          const distance = e.clientX - start.current
          if (Math.abs(distance) > 35) (distance < 0 ? next : prev)()
          else if (Math.abs(distance) < 8) {
            const x = e.clientX / window.innerWidth
            if (x < 0.19) prev()
            else if (x > 0.81) next()
            else openChannel(index)
          }
        }}
      />
      <button className="case-prev cinema-button" onClick={prev} aria-label="Previous project">
        ← <span>Previous</span>
      </button>
      <button className="case-next cinema-button" onClick={next} aria-label="Next project">
        <span>Next</span> →
      </button>
      <div className="case-notes" aria-live="polite">
        <div key={index} className="case-label">
          <small>
            0{index + 1} / 0{projects.length} &nbsp; · &nbsp; {active.category}
          </small>
          <h3>{active.title}</h3>
          <p>{active.shortDescription}</p>
        </div>
        <div className="work-actions">
          <button className="cinema-button light" onClick={() => openChannel(index)}>
            View case study <span>↗</span>
          </button>
          <button className="cinema-button" onClick={() => inspectProject('index')}>
            All projects
          </button>
        </div>
      </div>
    </section>
  )
}
