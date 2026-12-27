import type { AcademicMilestone } from './academicData'

export function JourneyContent({
  milestone: m,
  onTransitionToSkills,
}: {
  milestone: AcademicMilestone
  onTransitionToSkills: () => void
}) {
  return (
    <article key={m.id} className="school-entry" aria-live="polite">
      <div>
        <strong className="studio-title" style={{ color: m.accentColor }}>
          {m.year}
        </strong>
        <small>
          {m.location}
          <br />
          {m.period}
        </small>
      </div>
      <h2>{m.title}</h2>
      <h3>{m.institution}</h3>
      <p>{m.description}</p>
      <div className="tool-tags">
        {m.skills.map((skill) => (
          <span key={skill}>{skill}</span>
        ))}
      </div>
      {m.branchingSkills && (
        <button className="cinema-button light" onClick={onTransitionToSkills}>
          Explore skills <span>→</span>
        </button>
      )}
    </article>
  )
}
