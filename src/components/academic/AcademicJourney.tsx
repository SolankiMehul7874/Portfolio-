'use client'

import { useState, useEffect } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useWorldStore } from '@/store/worldStore'
import { academicMilestones } from './academicData'
import { JourneyContent } from './JourneyContent'
import { JourneyProgress } from './JourneyProgress'
import dynamic from 'next/dynamic'

const JourneyScene = dynamic(() => import('./JourneyScene').then((m) => m.JourneyScene), {
  ssr: false,
})

export function AcademicJourney({ onTransitionToSkills }: { onTransitionToSkills: () => void }) {
  const progress = useWorldStore(({ progress, quality }) => {
    const p = Math.max(0, Math.min(1, (progress - 0.26) / 0.1))
    const count = academicMilestones.length
    return quality === 'low' ? Math.floor(p * count) / count : p
  })
  const quality = useWorldStore((s) => s.quality)
  const reduced = useReducedMotion()
  const total = academicMilestones.length
  const band = Math.min(total - 1, Math.floor(progress * total))
  const [choice, choose] = useState({ band: -1, index: 0 })
  const activeIndex = choice.band === band ? choice.index : band
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(min-width: 941px)')
    const resize = () => setWide(query.matches)
    resize()
    query.addEventListener('change', resize)
    return () => query.removeEventListener('change', resize)
  }, [])
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        choose({
          band,
          index: Math.min(total - 1, Math.max(0, activeIndex + (e.key === 'ArrowLeft' ? -1 : 1))),
        })
      }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [activeIndex, band, total])
  const select = (index: number) => choose({ band, index })
  const scene = wide && !reduced && quality !== 'low'
  return (
    <section className="school" aria-label="Education">
      <div>
        <JourneyProgress activeIndex={activeIndex} onSelectMilestone={select} />
        <JourneyContent
          milestone={academicMilestones[activeIndex]}
          onTransitionToSkills={onTransitionToSkills}
        />
      </div>
      {scene ? (
        <div className="school-scene">
          <JourneyScene
            activeIndex={activeIndex}
            journeyProgress={choice.band === band ? activeIndex / (total - 1) : progress}
            onSelectMilestone={select}
          />
        </div>
      ) : (
        <div className="school-list">
          {academicMilestones.map((m, i) => (
            <button key={m.id} onClick={() => select(i)} aria-pressed={activeIndex === i}>
              {m.year}
              <span>{m.title}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
