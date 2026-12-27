'use client'

import Image from 'next/image'
import { useState, useEffect, useRef } from 'react'
import { projectIndex, projects, type Project } from '@/data/projects'
import { inspectProject } from '../world/broadcast'

export function WorkViewer({ project, close }: { project?: Project; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [image, setImage] = useState(0)
  const [zoom, setZoom] = useState(false)
  const frames = project?.images ?? []
  const current = frames[image]
  useEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    return () => panel.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      data-lenis-prevent
      className="work-viewer"
      aria-labelledby="case-study-title"
      onCancel={(e) => {
        e.preventDefault()
        if (zoom) setZoom(false)
        else close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      onKeyDown={(e) => {
        if (frames.length > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault()
          setImage((image + (e.key === 'ArrowLeft' ? -1 : 1) + frames.length) % frames.length)
        }
      }}
    >
      <div className="work-panel">
        <header>
          {project ? (
            <button onClick={() => inspectProject('index')}>← All projects</button>
          ) : (
            <span>Selected &amp; earlier work</span>
          )}
          <button onClick={close} aria-label="Close case study">
            Close <b>×</b>
          </button>
        </header>
        {!project ? (
          <div className="project-index">
            <h2 id="case-study-title" className="studio-title">
              Project index
            </h2>
            {projectIndex.map((item, i) => (
              <button key={item.id} onClick={() => inspectProject(item.id)}>
                <small>{String(i + 1).padStart(2, '0')}</small>
                <strong>{item.title}</strong>
                <span>{item.category}</span>
                <small>{item.year}</small>
                <b>↗</b>
              </button>
            ))}
          </div>
        ) : (
          <article className="work-detail">
            <div className="work-intro">
              <small>
                {project.category} &nbsp; / &nbsp; {project.year}
              </small>
              <h2 id="case-study-title" className="studio-title">
                {project.title}
              </h2>
              <p>{project.shortDescription}</p>
              <div className="tool-tags">
                {project.technologies.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              {project.repository && (
                <a
                  className="cinema-button light"
                  href={project.repository}
                  target="_blank"
                  rel="noreferrer"
                >
                  {projects.includes(project) ? 'View repository' : 'GitHub profile'} ↗
                </a>
              )}
            </div>
            {current && (
              <figure>
                <button
                  className="work-shot"
                  onClick={() => setZoom(true)}
                  aria-label="Enlarge screenshot"
                >
                  <Image
                    unoptimized
                    priority
                    width={1440}
                    height={900}
                    src={current.src}
                    alt={current.alt}
                  />
                  <span>⤢</span>
                </button>
                <figcaption>{current.alt}</figcaption>
                {frames.length > 1 && (
                  <div className="frame-picker">
                    {frames.map((shot, i) => (
                      <button
                        key={shot.src}
                        aria-label={shot.alt}
                        aria-pressed={i === image}
                        onClick={() => setImage(i)}
                      >
                        <Image unoptimized width={96} height={60} src={shot.src} alt="" />
                      </button>
                    ))}
                  </div>
                )}
              </figure>
            )}
            <div className="work-story">
              <section>
                <h3>The problem</h3>
                <p>{project.problem}</p>
              </section>
              <section>
                <h3>How it works</h3>
                <p>{project.solution}</p>
              </section>
              {project.contribution && (
                <section>
                  <h3>My contribution</h3>
                  <p>{project.contribution}</p>
                </section>
              )}
              {project.features && (
                <section>
                  <h3>Features</h3>
                  <ul>
                    {project.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </section>
              )}
              {project.architecture && (
                <section>
                  <h3>Architecture</h3>
                  <p>{project.architecture.join(' → ')}</p>
                </section>
              )}
              {project.results && (
                <section>
                  <h3>Results</h3>
                  <ul>
                    {project.results.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
            {zoom && current && (
              <button
                className="work-zoom"
                onClick={() => setZoom(false)}
                aria-label="Close enlarged image"
              >
                <Image unoptimized width={1600} height={1000} src={current.src} alt={current.alt} />
                <span>Close ×</span>
              </button>
            )}
          </article>
        )}
      </div>
    </dialog>
  )
}
