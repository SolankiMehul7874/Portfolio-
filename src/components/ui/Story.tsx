'use client'

import Image from 'next/image'
import { useWorldStore } from '@/store/worldStore'
import { openChannel, phase } from '../world/broadcast'
import { navigate } from './LoadingScreen'

const biography =
  'I build mobile apps in Flutter and Android, design backend APIs, and work with machine learning.'

function FlyTitle({ t, text }: { t: number; text: string }) {
  if (t <= 0 || t >= 1) return null
  return (
    <div
      aria-hidden="true"
      className="fly-title"
      style={{
        opacity: phase(t, 0, 0.3) * (1 - phase(t, 0.69, 1)),
        transform: `translateY(${18 - t * t * 54}%) scale(${0.48 / (1 - t * 0.94)})`,
      }}
    >
      {text}
    </div>
  )
}

export function Story() {
  const p = useWorldStore((s) =>
    s.progress < 0.26 ||
    (s.progress > 0.535 && s.progress < 0.615) ||
    (s.progress > 0.857 && s.progress < 0.94)
      ? s.progress
      : -1,
  )
  const walk = useWorldStore((s) => s.characterView)
  const loaded = useWorldStore((s) => s.isAppLoaded)
  if (p < 0) return null
  const leave = phase(p, 0.006, 0.056)
  const enter = phase(p, 0.09, 0.134)
  const out = phase(p, 0.184, 0.233)
  return (
    <div className="story">
      {p < 0.056 && !walk && (
        <div
          className={loaded ? 'opening on-air' : 'opening'}
          inert={leave > 0.75}
          style={{
            opacity: 1 - leave,
            filter: leave ? `blur(${leave * 9}px)` : 'none',
            transform: `translateY(${-leave * 9}%) scale(${1 + leave * 0.15})`,
          }}
        >
          <div className="identity">
            <div className="role">
              <i /> Software Engineer <i />
            </div>
            <h1>
              <span>Mehul</span>
              <span>Solanki</span>
            </h1>
          </div>
          <div className="opening-copy">
            <p>
              Building mobile apps, backend systems
              <br />
              and machine learning tools.
            </p>
            <div>
              <button className="cinema-button light" onClick={() => navigate(0.62)}>
                View projects <span>↗</span>
              </button>
              <button className="cinema-button" onClick={() => navigate(0.155)}>
                About me <span>↓</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {!walk && <FlyTitle t={(p - 0.038) / 0.076} text="Behind the code" />}
      {p > 0.09 && p < 0.233 && !walk && (
        <section
          className="bio"
          inert={enter < 0.5 || out > 0.55}
          style={{
            opacity: enter * (1 - out),
            transform: `scale(${0.73 + enter * 0.27 + out * 0.32}) translateY(${-out * 24}%)`,
          }}
        >
          <div className="portrait">
            <Image
              src="/avatar.jpg"
              alt="Mehul Solanki"
              fill
              loading="eager"
              sizes="(max-width: 760px) 200px, (max-width: 1300px) 29vw, 420px"
              style={{ objectFit: 'cover' }}
            />
          </div>
          <div>
            <small>Ahmedabad, India</small>
            <h2>About me</h2>
            <p>
              {biography.split(' ').map((word, i) => (
                <span
                  key={i}
                  style={{
                    opacity: 0.36 + 0.64 * phase(p, 0.102 + i * 0.0026, 0.113 + i * 0.0026),
                  }}
                >
                  {word}{' '}
                </span>
              ))}
            </p>
            <button className="cinema-button" onClick={() => openChannel(-1)}>
              Full profile <span>↗</span>
            </button>
          </div>
        </section>
      )}
      <FlyTitle t={(p - 0.19) / 0.07} text="My journey" />
      <FlyTitle t={(p - 0.536) / 0.073} text="Selected work" />
      <FlyTitle t={(p - 0.86) / 0.077} text="Let's talk" />
    </div>
  )
}
