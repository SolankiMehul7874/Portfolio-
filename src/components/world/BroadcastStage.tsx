'use client'

import dynamic from 'next/dynamic'
import { getImageProps } from 'next/image'
import { useEffect, type CSSProperties } from 'react'
import { useWorldStore } from '@/store/worldStore'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { projects } from '@/data/projects'
import { phase, offsetFrom, receivers, openChannel } from './broadcast'

const Scene = dynamic(() => import('./BroadcastScene').then((m) => m.BroadcastScene), {
  ssr: false,
})
const Walk = dynamic(() => import('./ExperienceCanvas').then((m) => m.ExperienceCanvas), {
  ssr: false,
})

// The opening uses one small atlas shared by all four TV feeds.
const atlas = getImageProps({ src: '/broadcast.webp', width: 384, height: 288, alt: '' }).props.src

function FlatScreens({ gallery, p }: { gallery: boolean; p: number }) {
  const active = useWorldStore((s) => s.projectIndex)
  const entry = phase(p, 0.555, 0.612)
  return (
    <div
      className={gallery ? 'flat-screens flat-gallery' : 'flat-screens'}
      inert={gallery || p > 0.062}
      style={{
        ...(!gallery && { '--atlas': 'url(' + atlas + ')' }),
        opacity: gallery ? 1 : 1 - phase(p, 0.032, 0.08),
        transform: gallery
          ? `scale(${0.33 + 0.67 * entry}) translateY(${-phase(p, 0.725, 0.753) * 75}%)`
          : `scale(${1 + phase(p, 0, 0.088) * 1.35})`,
      }}
    >
      {(gallery ? projects : receivers).map((_, i) => {
        const [feed, x, y, w, , angle] = receivers[i]
        const channel = gallery ? i : feed < 4 ? feed : -1
        const d = offsetFrom(i, active)
        if (gallery && Math.abs(d) > 1) return null
        const style = gallery
          ? {
              left: 50 + d * 69 + '%',
              top: '46%',
              width: 'min(68vw,52svh)',
              transform: `translate(-50%,-50%) rotateY(${d * -34}deg) scale(${d === 0 ? 1 : 0.83})`,
              opacity: Math.abs(d) > 1 ? 0 : d === 0 ? 1 : 0.58,
            }
          : {
              left: x * 100 + '%',
              top: y * 100 + '%',
              width: w * 100 + '%',
              transform: `translate(-50%,-50%) rotateZ(${angle}rad) rotateY(${(0.5 - x) * 53}deg)`,
            }
        return (
          <button
            key={i}
            tabIndex={gallery ? -1 : 0}
            aria-label={projects[channel]?.title ?? 'About Mehul'}
            onClick={() => openChannel(channel)}
            style={
              { ...style, '--delay': -i * 1.45 + 's' } as CSSProperties & { '--delay': string }
            }
          >
            {gallery ? (
              <span
                className="feed project-feed"
                style={{ backgroundImage: 'url(' + projects[i].images[0].src + ')' }}
              />
            ) : (
              <span className={`feed feed-${feed}`} />
            )}
          </button>
        )
      })}
    </div>
  )
}

export function Broadcast() {
  const ready = useWorldStore((s) => s.qualityReady)
  const quality = useWorldStore((s) => s.quality)
  const walk = useWorldStore((s) => s.characterView)
  const reduced = useReducedMotion()
  const fallback = () => useWorldStore.getState().setQuality('low')
  const p = useWorldStore((s) =>
    s.progress >= 0.612 && s.progress <= 0.725
      ? 0.62
      : s.progress < 0.259 || (s.progress > 0.544 && s.progress < 0.758)
        ? s.progress
        : -1,
  )
  const flat = quality === 'low' || reduced

  useEffect(() => {
    const store = useWorldStore.getState()
    if ((flat || p < 0) && !store.canvasReady) store.setCanvasReady(true)
  }, [flat, p])

  if (!ready || p < 0) return null
  const gallery = p > 0.54
  const fade = gallery
    ? phase(p, 0.544, 0.574) * (1 - phase(p, 0.735, 0.758))
    : 1 - phase(p, 0.213, 0.259)
  const red = gallery ? 1 : phase(p, 0.04, 0.1)
  return (
    <div className="broadcast" style={{ opacity: fade }}>
      <div className="broadcast-light" style={{ opacity: 1 - red }} />
      <div className="broadcast-light ember" style={{ opacity: red }} />
      {walk && !flat && !gallery ? (
        <Walk onWebGLError={fallback} />
      ) : flat ? (
        (gallery || p < 0.08) && <FlatScreens gallery={gallery} p={p} />
      ) : (
        <Scene gallery={gallery} onFailure={fallback} />
      )}
      <div className="broadcast-grain" />
      {!gallery && !flat && !walk && <div className="channel-hint" aria-hidden="true" />}
    </div>
  )
}
