import { useWorldStore } from '@/store/worldStore'
import { projects } from '@/data/projects'

// Positions in the opening shot, measured at the glass of each tube.
// The last two channels carry test bars and snow.
export const receivers = [
  // channel, horizontal and vertical center, width, depth, roll
  [0, 0.112, 0.32, 0.212, 3.6, 0.065],
  [4, 0.221, 0.657, 0.171, 4.7, -0.08],
  [5, 0.004, 0.735, 0.182, 2.95, 0.12],
  [5, 0.285, 0.181, 0.091, 7.2, -0.09],
  [1, 0.272, 0.426, 0.09, 8.3, 0.04],
  [3, 0.845, 0.585, 0.211, 3.5, -0.105],
  [5, 0.966, 0.244, 0.176, 4.25, -0.08],
  [2, 0.737, 0.264, 0.139, 5.6, 0.095],
  [4, 1.02, 0.709, 0.183, 2.75, -0.14],
  [5, 0.707, 0.458, 0.082, 8.25, 0.02],
] as const

export const phase = (p: number, start: number, end: number) => {
  const t = Math.max(0, Math.min(1, (p - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

export function openChannel(channel: number) {
  const store = useWorldStore.getState()
  if (channel >= 0 && channel < projects.length) store.setProjectIndex(channel)
  store.setFocusedProjectId(projects[channel]?.id ?? 'about')
  store.setCaseStudyOpen(true)
}

export function inspectProject(id: string) {
  const store = useWorldStore.getState()
  store.setFocusedProjectId(id)
  store.setCaseStudyOpen(true)
}

export function offsetFrom(index: number, position: number) {
  const count = projects.length
  return index - position - count * Math.round((index - position) / count)
}

export const drag = { offset: 0 }
