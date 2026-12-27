'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { useWorldStore } from '@/store/worldStore'
import { projectIndex } from '@/data/projects'
import { inspectProject } from '../world/broadcast'
import { disciplines } from './toolkit'
import { SkillOrbit } from './SkillOrbit'

export function SkillsSection() {
  const band = useWorldStore((s) =>
    Math.min(
      disciplines.length - 1,
      Math.max(0, Math.floor(((s.progress - 0.36) / 0.09) * disciplines.length)),
    ),
  )
  const [choice, choose] = useState({ band, group: band, index: 0 })
  const { group, index } = choice.band === band ? choice : { group: band, index: 0 }
  const { tools, tint } = disciplines[group]
  const [name, icon, id, description] = tools[index]
  const example = projectIndex.find((p) => p.id === id)!
  const open = useWorldStore((s) => s.isCaseStudyOpen)
  useEffect(() => {
    if (open) return
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        choose({
          band,
          group,
          index: (index + (e.key === 'ArrowRight' ? 1 : -1) + tools.length) % tools.length,
        })
      }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [band, group, index, tools.length, open])
  return (
    <section
      aria-label="Technical skills"
      className="studio-skills"
      style={{ '--accent': tint } as CSSProperties}
    >
      <div className="skills-nav">
        <h2 className="studio-title">Skills</h2>
        <div className="skill-areas" aria-label="Skill categories">
          {disciplines.map((d, i) => (
            <button
              key={d.label}
              aria-pressed={group === i}
              onClick={() => choose({ band, group: i, index: 0 })}
            >
              <small>0{i + 1}</small>
              {d.label}
              <span>↗</span>
            </button>
          ))}
        </div>
      </div>
      <div className="skill-dial">
        <div className="orbital-track" />
        <div className="orbital-core" key={group}>
          <SkillOrbit group={group} />
        </div>
        {tools.map(([label, glyph], i) => {
          const a = (i * Math.PI * 2) / tools.length
          return (
            <button
              key={label}
              className="tool-node"
              aria-pressed={index === i}
              style={{ left: 50 + Math.sin(a) * 41 + '%', top: 50 - Math.cos(a) * 41 + '%' }}
              onClick={() => choose({ band, group, index: i })}
            >
              <span>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d={glyph.path} />
                </svg>
              </span>
              <b>{label}</b>
            </button>
          )
        })}
      </div>
      <div className="skill-info" aria-live="polite">
        <div key={name}>
          <div className="tool-heading">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d={icon.path} />
            </svg>
            <h3>{name}</h3>
          </div>
          <p>{description}</p>
          <button className="example-link" onClick={() => inspectProject(id)}>
            {example.images[0] && (
              <span
                className="example-image"
                style={{ backgroundImage: 'url(' + example.images[0].src + ')' }}
              />
            )}
            <span>
              <small>View project</small>
              <strong>{example.title}</strong>
            </span>
            <b>↗</b>
          </button>
        </div>
      </div>
    </section>
  )
}
