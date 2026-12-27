import { projects } from '@/data/projects'
import { create } from 'zustand'
import type { WorldState, PortfolioPartId, TransitionState } from '@/types/world'

type WorldStore = WorldState & {
  qualityReady: boolean
  rawProgress: number
  progressPercent: number
  projectIndex: number
  projectSlideDir: 'next' | 'prev' | 'none'
  projectSlideTimestamp: number
  isCaseStudyOpen: boolean
  isAppLoaded: boolean
  canvasReady: boolean
  setProgress: (progress: number) => void
  setRawProgress: (progress: number) => void
  setSectionId: (sectionId: string) => void
  setPortfolioPart: (part: PortfolioPartId) => void
  setTransitionState: (state: TransitionState) => void
  setActiveMonitorId: (id: string | null) => void
  setFocusedProjectId: (id: string | null) => void
  setQuality: (quality: WorldState['quality']) => void
  setProjectIndex: (index: number) => void
  nextProject: () => void
  prevProject: () => void
  setCaseStudyOpen: (open: boolean) => void
  setIsAppLoaded: (loaded: boolean) => void
  setCanvasReady: (ready: boolean) => void
}

export const useWorldStore = create<WorldStore>((set) => ({
  progress: 0,
  rawProgress: 0,
  progressPercent: 0,
  sectionId: 'hero',
  portfolioPart: 'world',
  transitionState: 'idle',
  activeMonitorId: null,
  focusedProjectId: null,
  qualityReady: false,
  quality: 'high',
  projectIndex: 0,
  projectSlideDir: 'none',
  projectSlideTimestamp: 0,
  isCaseStudyOpen: false,
  isAppLoaded: false,
  canvasReady: false,
  setProgress: (progress) =>
    set({
      progress,
      rawProgress: progress,
      progressPercent: Math.round(progress * 100),
    }),
  setRawProgress: (rawProgress) => set({ rawProgress }),
  setSectionId: (sectionId) => set({ sectionId }),
  setPortfolioPart: (portfolioPart) => set({ portfolioPart }),
  setTransitionState: (transitionState) => set({ transitionState }),
  setActiveMonitorId: (activeMonitorId) => set({ activeMonitorId }),
  setFocusedProjectId: (focusedProjectId) => set({ focusedProjectId }),
  setQuality: (quality) => set({ quality, qualityReady: true }),
  setProjectIndex: (projectIndex) =>
    set({
      projectIndex,
      projectSlideDir: 'next',
      projectSlideTimestamp: Date.now(),
    }),
  nextProject: () =>
    set((state) => {
      return {
        projectIndex: (state.projectIndex + 1) % projects.length,
        projectSlideDir: 'next',
        projectSlideTimestamp: Date.now(),
      }
    }),
  prevProject: () =>
    set((state) => {
      return {
        projectIndex: (state.projectIndex - 1 + projects.length) % projects.length,
        projectSlideDir: 'prev',
        projectSlideTimestamp: Date.now(),
      }
    }),
  setCaseStudyOpen: (isCaseStudyOpen) => set({ isCaseStudyOpen }),
  setIsAppLoaded: (isAppLoaded) => set({ isAppLoaded }),
  setCanvasReady: (canvasReady) => set({ canvasReady }),
}))
