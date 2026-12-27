'use client'

import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { glassVertex, glassFragment, haloFragment } from '@/shaders/broadcast'
import { useWorldStore } from '@/store/worldStore'
import { projects } from '@/data/projects'
import { drag, offsetFrom, openChannel, phase, receivers } from './broadcast'

const colors = ['#a5d1ff', '#ff7642', '#d576ff', '#ffab90', '#adffb1', '#c9e1dc']
const chassis = new RoundedBoxGeometry(1, 0.87, 0.55, 2, 0.044)
const trim = new RoundedBoxGeometry(0.925, 0.704, 0.055, 2, 0.038)
const glass = new THREE.PlaneGeometry(0.9, 0.68, 24, 16)

function Receiver({ index, gallery }: { index: number; gallery: boolean }) {
  const root = useRef<THREE.Group>(null!)
  const atlas = useLoader(
    THREE.TextureLoader,
    gallery ? projects[index].images[0].src : '/broadcast.webp',
  )
  const [feed, x, y, width, depth, roll] = receivers[index]
  const channel = gallery ? index : feed
  const project = gallery || channel < 4 ? projects[channel] : null
  const hover = useRef(false)
  const hint = useRef<HTMLElement | null>(null)
  const focusAmount = useRef(0)
  const display = useRef<THREE.ShaderMaterial>(null!)
  const halo = useRef<THREE.ShaderMaterial>(null!)
  const uniforms = useMemo(
    () => ({
      atlas: { value: atlas },
      preview: { value: gallery },
      channel: { value: channel },
      time: { value: 0 },
      gain: { value: 1 },
      tune: { value: 0 },
      tint: { value: new THREE.Color(colors[channel]) },
      strength: { value: 0.6 },
    }),
    [atlas, channel, gallery],
  )
  const slide = useRef(useWorldStore.getState().projectIndex)

  useFrame(({ clock, size, pointer }, dt) => {
    const { progress: p, projectIndex } = useWorldStore.getState()
    const t = clock.elapsedTime
    const aspect = size.width / size.height
    const group = root.current
    const bob = Math.sin(t * 0.72 + index * 4.7)
    const sway = Math.sin(t * 0.54 + index * 2.8)
    const uniforms = display.current.uniforms
    // A stationary pointer gets no pointerout when the camera moves past a TV.
    if (hover.current && p > 0.014) {
      hover.current = false
      if (hint.current) hint.current.style.opacity = '0'
      document.body.style.cursor = ''
    }
    const focus = THREE.MathUtils.damp(focusAmount.current, hover.current ? 1 : 0, 10, dt)
    focusAmount.current = focus
    uniforms.time.value = t + index * 1.73
    if (gallery) {
      const goal = projectIndex + drag.offset
      const gap = offsetFrom(goal, slide.current)
      slide.current += gap * (1 - Math.exp(-dt * (drag.offset ? 21 : 8)))
      const d = offsetFrom(index, slide.current)
      const side = Math.abs(d)
      group.visible = side < 1.85
      const entrance = phase(p, 0.559, 0.615) * (1 - Math.pow(1 - phase(t, 0, 0.92), 2))
      const exit = phase(p, 0.724, 0.754)
      const z = 4 + side * 1.55 + (1 - entrance) * 9
      const w = Math.min(0.48, aspect * 0.39) * 4 * (1 + 0.12 * exit)
      group.position.set(
        d * aspect * 2.52,
        0.1 + bob * 0.035 + (1 - entrance) * 1.6 + exit * 3.6,
        -z,
      )
      group.rotation.set(
        -0.04 + pointer.y * 0.06,
        -0.48 * d + pointer.x * 0.12,
        sway * 0.018 + d * 0.04 + (1 - entrance) * d * 0.25,
      )
      group.scale.set(w * 1.21, w, w)
      uniforms.gain.value = Math.max(0.36, 1.12 - side * 0.53)
      uniforms.tune.value = Math.min(0.65, Math.abs(gap) * 0.75)
    } else {
      const accent = channel !== 5
      const w = width * Math.min(aspect, 1.92) * depth * 0.87
      const fly = phase(p, 0, 0.102)
      group.visible = depth > fly * 9 + 0.3
      group.position.set(
        (x - 0.5) * aspect * depth + sway * 0.022,
        (0.5 - y) * depth + bob * 0.043,
        -depth + focus * 0.18 - (1 - phase(t, 0, 1.3)) * 0.58,
      )
      group.rotation.set(
        (y - 0.5) * 0.35 + bob * 0.024,
        (0.5 - x) * 0.97 + sway * 0.043,
        roll + bob * 0.024,
      )
      group.scale.setScalar(w * (1 + focus * 0.075))
      uniforms.gain.value = (accent ? 1.08 : 0.72) * (depth > 7 ? 0.62 : 1) + focus * 0.16
      // A brief burst of static on focus, then a clean picture.
      uniforms.tune.value = focus * (1 - focus) * 1.45
    }
    halo.current.uniforms.strength.value =
      (gallery ? 0.18 : channel === 5 ? 0.42 : 0.84) * uniforms.gain.value
  })

  useEffect(
    () => () => {
      if (hover.current) document.body.style.cursor = ''
    },
    [],
  )

  return (
    <group
      ref={root}
      onPointerOver={(e) => {
        if (gallery || !root.current.visible || useWorldStore.getState().progress > 0.014) return
        e.stopPropagation()
        hover.current = true
        hint.current = document.querySelector('.channel-hint')
        if (hint.current) {
          hint.current.textContent = (project?.title ?? 'About me') + ' ↗'
          hint.current.style.opacity = '1'
        }
        document.body.style.cursor = 'pointer'
      }}
      onPointerMove={(e) => {
        if (!hint.current || !hover.current) return
        const x = Math.min(e.clientX + 18, innerWidth - hint.current.offsetWidth - 16)
        hint.current.style.transform = `translate(${x}px,${e.clientY + 15}px)`
      }}
      onPointerOut={() => {
        if (hint.current) hint.current.style.opacity = '0'
        hover.current = false
        document.body.style.cursor = ''
      }}
      onClick={(e) => {
        if (gallery || !root.current.visible || e.delta > 5) return
        e.stopPropagation()
        openChannel(project ? channel : -1)
      }}
    >
      <mesh geometry={chassis} position={[0, 0, -0.306]}>
        <meshStandardMaterial color="#202224" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh geometry={trim} position={[0, 0.034, -0.025]}>
        <meshStandardMaterial color="#080b0c" />
      </mesh>
      <mesh geometry={glass} position={[0, 0.034, 0.005]}>
        <shaderMaterial
          ref={display}
          uniforms={uniforms}
          vertexShader={glassVertex}
          fragmentShader={glassFragment}
        />
      </mesh>
      <mesh position={[0.35, -0.365, -0.028]}>
        <boxGeometry args={[0.027, 0.012, 0.009]} />
        <meshBasicMaterial color="#ff6349" toneMapped={false} />
      </mesh>
      <mesh position={[-0.33, -0.367, -0.029]}>
        <boxGeometry args={[0.155, 0.018, 0.009]} />
        <meshBasicMaterial color="#484d4e" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.03, 0.08]} raycast={() => null}>
        <planeGeometry args={[3.1, 2.8]} />
        <shaderMaterial
          ref={halo}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={glassVertex}
          fragmentShader={haloFragment}
        />
      </mesh>
    </group>
  )
}

function Stage({ gallery }: { gallery: boolean }) {
  const dust = useRef<THREE.Points>(null!)
  const positions = useMemo(() => {
    const data = new Float32Array(1500)
    for (let i = 0; i < data.length; i += 3) {
      data[i] = Math.sin(i * 787.21) * 10
      data[i + 1] = Math.cos(i * 214.32) * 5
      data[i + 2] = -1 - ((i * 0.98553) % 15)
    }
    return data
  }, [])
  useFrame(({ camera, pointer, clock }, dt) => {
    const { progress, canvasReady, setCanvasReady } = useWorldStore.getState()
    if (!canvasReady && clock.elapsedTime > 0.04) setCanvasReady(true)
    const travel = gallery ? 0 : phase(progress, 0, 0.102)
    const t = clock.elapsedTime
    const weight = 1 - Math.exp(-dt * 5)
    camera.position.x +=
      (pointer.x * 0.29 + Math.sin(t * 0.43) * 0.035 - camera.position.x) * weight
    camera.position.y +=
      (pointer.y * 0.16 + Math.cos(t * 0.55) * 0.023 - camera.position.y) * weight
    camera.position.z = -9 * travel
    camera.rotation.z = Math.sin(travel * Math.PI) * 0.055 - camera.position.x * 0.038
    dust.current.rotation.z = t * 0.009
    dust.current.position.y = Math.sin(t * 0.24) * 0.2
  })
  return (
    <>
      <hemisphereLight args={['#dbffff', '#2b2228', 1.45]} />
      <directionalLight position={[-3, 6, 2]} intensity={2.4} />
      <points ref={dust}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#defdfa"
          size={0.012}
          opacity={0.46}
          transparent
          depthWrite={false}
        />
      </points>
      {(gallery ? projects : receivers).map((_, i) => (
        <Receiver key={i} index={i} gallery={gallery} />
      ))}
    </>
  )
}

export function BroadcastScene({
  gallery,
  onFailure,
}: {
  gallery: boolean
  onFailure: () => void
}) {
  const [ready, setReady] = useState(false)
  const medium = useWorldStore((s) => s.quality === 'medium')
  const paused = useWorldStore((s) => s.isCaseStudyOpen)
  return (
    <div className="broadcast-canvas" style={{ opacity: ready ? 1 : 0 }}>
      <Canvas
        dpr={medium ? 1 : [1, 1.4]}
        frameloop={paused ? 'demand' : 'always'}
        camera={{ position: [0, 0, 0], fov: 53.13, near: 0.05, far: 28 }}
        gl={{
          alpha: true,
          antialias: !medium,
          powerPreference: medium ? 'default' : 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            'webglcontextlost',
            () => {
              if (gl.domElement.isConnected) onFailure()
            },
            { once: true },
          )
          setReady(true)
        }}
      >
        <Suspense fallback={null}>
          <Stage key={String(gallery)} gallery={gallery} />
        </Suspense>
      </Canvas>
    </div>
  )
}
