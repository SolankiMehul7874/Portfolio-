'use client'

import { useState } from 'react'
import { navigate } from '../ui/LoadingScreen'
import { inspectProject, phase } from '../world/broadcast'
import { useWorldStore } from '@/store/worldStore'
import { siteConfig } from '@/data/site'
import { projects } from '@/data/projects'

export function ConnectionSection() {
  const opacity = useWorldStore((s) => phase(s.progress, 0.88, 0.93))
  const [copy, setCopy] = useState('Copy')
  const [message, setMessage] = useState('')
  if (!opacity) return null

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(siteConfig.email)
      setCopy('Copied')
    } catch {
      setCopy('Select email to copy')
    }
    setTimeout(() => setCopy('Copy'), 2600)
  }

  return (
    <section
      className="chapter-stage contact-stage fixed inset-0 z-20"
      aria-label="Contact"
      style={{ opacity }}
    >
      <div className="contact-body stage-enter">
        <div className="contact-main">
          <small className="contact-overline">{siteConfig.location}</small>
          <h2 className="studio-title">
            Let’s talk<span>.</span>
          </h2>
          <p>{siteConfig.availability}</p>
          <div className="address-line">
            <a href={'mailto:' + siteConfig.email}>{siteConfig.email}</a>
            <button type="button" aria-live="polite" onClick={copyAddress}>
              {copy}
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const subject = encodeURIComponent('Portfolio inquiry for ' + siteConfig.name)
              window.location.href =
                'mailto:' +
                siteConfig.email +
                '?subject=' +
                subject +
                '&body=' +
                encodeURIComponent(message.trim())
            }}
          >
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-label="Message"
              placeholder="Tell me about your project or opportunity…"
            />
            <div>
              <button type="submit" className="cinema-button light">
                Open email app <span>↗</span>
              </button>
              <a href={siteConfig.github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
              <a href={siteConfig.linkedin} target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
            </div>
          </form>
        </div>
        <div className="contact-projects">
          <div className="contact-overline">
            Featured work <button onClick={() => inspectProject('index')}>All projects ↗</button>
          </div>
          {projects.map((project) => (
            <button key={project.id} onClick={() => inspectProject(project.id)}>
              <span style={{ backgroundImage: 'url(' + project.images[0].src + ')' }} />
              <strong>
                {project.title}
                <small>{project.category}</small>
              </strong>
              <b>↗</b>
            </button>
          ))}
        </div>
      </div>
      <footer className="contact-overline">
        <span>
          © {new Date().getFullYear()} {siteConfig.name}
        </span>
        <button onClick={() => navigate(0)}>RETURN TO TOP ↑</button>
      </footer>
    </section>
  )
}
