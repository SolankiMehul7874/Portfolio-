'use client'

import { useSyncExternalStore } from 'react'

const preference = '(prefers-reduced-motion: reduce)'
function subscribe(notify: () => void) {
  const query = window.matchMedia(preference)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(preference).matches, () => false)
}
