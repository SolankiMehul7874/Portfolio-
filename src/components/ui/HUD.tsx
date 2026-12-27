'use client'

import { useState, useEffect, useRef } from 'react'
import { useWorldStore } from '@/store/worldStore'
import { navigate } from './LoadingScreen'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const chapters = [
  ['Overview', 0],
  ['About', 0.155],
  ['Academics', 0.28],
  ['Skills', 0.369],
  ['Experience', 0.46],
  ['Projects', 0.62],
  ['Certificates', 0.81],
  ['Contact', 0.97],
] as const
const starts = [0, 10, 24, 36, 45, 57, 75, 90]

function Timecode() {
  const output = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const start = performance.now()
    const timer = setInterval(() => {
      const time = (performance.now() - start) / 1000
      if (output.current)
        output.current.textContent = [time / 60, time % 60, (time % 1) * 24]
          .map((n) => String(Math.floor(n)).padStart(2, '0'))
          .join(':')
    }, 1000 / 12)
    return () => clearInterval(timer)
  }, [])
  return (
    <span className="record">
      <i /> REC <span ref={output}>00:00:00</span>
    </span>
  )
}

export function HUD() {
  const percent = useWorldStore((s) => s.progressPercent)
  const [menu, setMenu] = useState(false)
  const low = useWorldStore((s) => s.quality === 'low')
  const reduced = useReducedMotion()
  const chapter = starts.filter((n) => percent >= n).length - 1
  const jump = (p: number) => {
    setMenu(false)
    navigate(p)
  }
  useEffect(() => {
    if (!menu) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(false)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [menu])

  return (
    <aside className="viewfinder" aria-label="Portfolio navigation">
      <div className="corners" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <header>
        <button className="monogram" aria-label="Mehul Solanki home" onClick={() => jump(0)}>
          MS
        </button>
        <nav aria-label="Chapters">
          <button
            aria-label="Previous chapter"
            disabled={!chapter}
            onClick={() => jump(chapters[chapter - 1][1])}
          >
            ‹
          </button>
          <button
            aria-label="Next chapter"
            disabled={chapter === chapters.length - 1}
            onClick={() => jump(chapters[chapter + 1][1])}
          >
            ›
          </button>
          <button className="menu-button" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            {menu ? 'Close' : 'Menu'} <i />
          </button>
          <button onClick={() => jump(0.97)}>Contact ↗</button>
        </nav>
        {low || reduced ? (
          <span className="record">
            <i /> REC
          </span>
        ) : (
          <Timecode />
        )}
      </header>
      {menu && (
        <>
          <button
            className="menu-backdrop"
            aria-label="Dismiss menu"
            onClick={() => setMenu(false)}
          />
          <div className="chapter-menu">
            {chapters.map(([name, pos], i) => (
              <button
                key={name}
                aria-current={i === chapter ? 'location' : undefined}
                onClick={() => jump(pos)}
              >
                <small>0{i + 1}</small>
                {name}
                <span>↗</span>
              </button>
            ))}
          </div>
        </>
      )}
      <footer>
        <span>
          [ 0{chapter + 1} / 08 ] <b>{chapters[chapter][0]}</b>
        </span>
        {percent < 6 ? (
          <button className="scroll-cue" onClick={() => jump(0.155)}>
            Scroll to explore <span>↓</span>
          </button>
        ) : (
          <div className="timeline">
            <i style={{ width: percent + '%' }} />
          </div>
        )}
        <span>{percent}%</span>
      </footer>
    </aside>
  )
}
