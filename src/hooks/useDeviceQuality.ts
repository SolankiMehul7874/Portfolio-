'use client'

import { useEffect } from 'react'
import { useWorldStore } from '@/store/worldStore'
import type { WorldState } from '@/types/world'

// Keep this check independent of Three.js. Devices that use the CSS layout
// should never have to fetch or parse the WebGL renderer.
function detectQuality(): WorldState['quality'] {
  const { deviceMemory, connection } = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean }
  }
  const cores = navigator.hardwareConcurrency
  if (
    window.matchMedia('(pointer: coarse), (max-width: 768px)').matches ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    connection?.saveData ||
    (deviceMemory && deviceMemory <= 4) ||
    (cores && cores <= 4)
  )
    return 'low'

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'low'
  const gl = document.createElement('canvas').getContext('webgl2')
  if (!gl) return 'low'
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return cores && cores <= 6 ? 'medium' : 'high'
}

export function useDeviceQuality(): WorldState['quality'] {
  const quality = useWorldStore((s) => s.quality)
  const setQuality = useWorldStore((s) => s.setQuality)
  const setCanvasReady = useWorldStore((s) => s.setCanvasReady)
  const setIsAppLoaded = useWorldStore((s) => s.setIsAppLoaded)

  useEffect(() => {
    const detected = detectQuality()
    setQuality(detected)

    // On mobile (low quality) we skip the WebGL canvas entirely.
    // The LoadingScreen waits for canvasReady — signal it immediately so there
    // is no 4-second wait on mobile devices.
    if (detected === 'low') {
      setCanvasReady(true)
      setIsAppLoaded(true)
    }
  }, [setQuality, setCanvasReady, setIsAppLoaded])

  return quality
}
