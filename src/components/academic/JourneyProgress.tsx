import { academicMilestones } from './academicData'

export function JourneyProgress({
  activeIndex,
  onSelectMilestone,
}: {
  activeIndex: number
  onSelectMilestone: (index: number) => void
}) {
  return (
    <div className="school-years" aria-label="Academic year">
      {academicMilestones.map((m, i) => (
        <button
          key={m.id}
          onClick={() => onSelectMilestone(i)}
          aria-pressed={i === activeIndex}
          style={{ color: i === activeIndex ? m.accentColor : undefined }}
        >
          {m.year}
        </button>
      ))}
    </div>
  )
}
