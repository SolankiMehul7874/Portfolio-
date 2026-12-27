'use client'

import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useWorldStore } from '@/store/worldStore'
import { academicMilestones } from './academicData'
import { JourneyPath } from './JourneyPath'
import { JourneyMilestone } from './JourneyMilestone'

interface JourneySceneProps {
  journeyProgress: number // 0.0 to 1.0
  activeIndex: number
  onSelectMilestone: (index: number) => void
  isActive?: boolean
}

// Frame the full path and orbit gently toward the selected year.
function SplineCameraController({ journeyProgress }: { journeyProgress: number }) {
  const { camera, size } = useThree()
  const target = useMemo(() => new THREE.Vector3(1.9, 0, -1.5), [])
  const position = useMemo(() => new THREE.Vector3(), [])
  const angle = useRef(0.72 + journeyProgress * 0.36)
  useFrame((_, delta) => {
    angle.current = THREE.MathUtils.damp(angle.current, 0.72 + journeyProgress * 0.36, 4, delta)
    const radius = Math.max(9.8, (12.5 * size.height) / size.width)
    position.set(radius * Math.sin(angle.current), radius * 0.37, radius * Math.cos(angle.current))
    camera.position.copy(position).add(target)
    camera.lookAt(target)
  })
  return null
}

/**
 * Evolving Cosmic Particles that shift in density and brightness
 * representing educational growth from 2023 (sparse) to 2026 (developed)
 */
function EvolvingCosmos({ journeyProgress }: { journeyProgress: number }) {
  const pointsRef = useRef<THREE.Points>(null)

  const particleCount = 280
  const positions = useMemo(() => {
    const pos = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = Math.cos(i * 45.11) * 10
      pos[i * 3 + 1] = Math.sin(i * 94.41) * 8
      pos[i * 3 + 2] = Math.sin(i * 58.47) * 10 - 2
    }
    return pos
  }, [particleCount])

  useFrame((state) => {
    if (pointsRef.current) {
      // Very slow cosmic drift
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.02
      // Glow and intensity grow as timeline progresses towards 2026
      const mat = pointsRef.current.material as THREE.PointsMaterial
      mat.opacity = 0.35 + journeyProgress * 0.45
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        color="#38bdf8"
        transparent
        opacity={0.5}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export function JourneyScene({
  journeyProgress,
  activeIndex,
  onSelectMilestone,
  isActive = true,
}: JourneySceneProps) {
  const quality = useWorldStore((s) => s.quality)
  const dpr: [number, number] =
    quality === 'low' ? [1, 1] : quality === 'medium' ? [1, 1.25] : [1, 1.5]

  return (
    <div className="absolute inset-0 pointer-events-auto">
      <Canvas
        frameloop={isActive ? 'always' : 'never'}
        dpr={dpr}
        camera={{ position: [0, 1.5, 6], fov: 48, near: 0.1, far: 80 }}
        gl={{
          antialias: quality === 'high',
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[4, 8, 5]} intensity={1.2} color="#cffafe" />
        <directionalLight position={[-4, -4, -2]} intensity={0.4} color="#38bdf8" />

        {/* 3D Spline Path */}
        <JourneyPath journeyProgress={journeyProgress} />

        {/* 3D Milestone Nodes */}
        {academicMilestones.map((milestone, idx) => (
          <JourneyMilestone
            key={milestone.id}
            milestone={milestone}
            index={idx}
            activeIndex={activeIndex}
            onSelect={onSelectMilestone}
          />
        ))}

        {/* Evolving Background Particle Cosmos (skip on low quality) */}
        {quality !== 'low' && <EvolvingCosmos journeyProgress={journeyProgress} />}

        {/* Camera Spline Travel Rig */}
        <SplineCameraController journeyProgress={journeyProgress} />
      </Canvas>
    </div>
  )
}
