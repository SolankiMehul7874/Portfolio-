'use client'

import { navigate } from '../ui/LoadingScreen'
import { useWorldStore } from '@/store/worldStore'
import { AcademicJourney } from '@/components/academic/AcademicJourney'
import { SkillsSection } from '@/components/skills/SkillsSection'
import { ExperienceSection } from '@/components/experience/ExperienceSection'
import { phase } from '../world/broadcast'

const stops = [
  ['Academics', 0.28],
  ['Skills', 0.369],
  ['Experience', 0.46],
] as const

export function ProfessionalSection() {
  // Each inner chapter subscribes to its own selection. Only scrub the wrapper on entry/exit.
  const progress = useWorldStore(({ progress: p }) => {
    if (p <= 0.22 || p >= 0.58) return 0
    if (p < 0.26 || p >= 0.54) return p
    return p < 0.36 ? 0.28 : p < 0.45 ? 0.369 : 0.46
  })
  if (!progress) return null
  const stage = progress < 0.36 ? 0 : progress < 0.45 ? 1 : 2
  const opacity = phase(progress, 0.22, 0.26) * (1 - phase(progress, 0.54, 0.58))
  return (
    <section
      className="chapter-stage studio-stage fixed inset-0 z-20 flex flex-col overflow-hidden"
      aria-label="Professional portfolio"
      inert={opacity < 0.35}
      style={{ opacity }}
    >
      <div className="studio-tabs">
        {stops.map(([label, p], i) => (
          <button key={label} aria-pressed={stage === i} onClick={() => navigate(p)}>
            {label}
          </button>
        ))}
      </div>
      <div className="stage-enter stage-content" key={stage}>
        {stage === 0 && <AcademicJourney onTransitionToSkills={() => navigate(0.369)} />}
        {stage === 1 && <SkillsSection />}
        {stage === 2 && <ExperienceSection onTransitionToProjects={() => navigate(0.62)} />}
      </div>
    </section>
  )
}
