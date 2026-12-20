// También en Windows: un portátil cerrado se abre, la pantalla se enciende con Onda para PC (capturas reales)
// y pasa por Radio y Estadísticas. A su lado, el móvil sonando lo mismo. Va sobre el fondo claro de la web.
import { ThreeCanvas } from '@remotion/three'
import { useLayoutEffect } from 'react'
import { useCurrentFrame, useVideoConfig } from 'remotion'
import { useThree } from '@react-three/fiber'
import { Laptop } from '../lib/Laptop'
import { Phone } from '../lib/Phone'
import { Studio, easeInOut, lerp, range, useBlob, useTextures } from '../lib/kit'

export const WINDOWS = { frames: 110, width: 1400, height: 1000 }

function Rig() {
  const f = useCurrentFrame(), camera = useThree((s) => s.camera)
  const a = easeInOut(range(f, 0, 70)), b = easeInOut(range(f, 60, 109))
  useLayoutEffect(() => {
    camera.position.set(lerp(-0.5, 0.95, b), lerp(5.0, 1.8, a) - b * 0.1, lerp(3.0, 5.35, a))
    camera.lookAt(lerp(0.3, 0.42, b), lerp(0.1, 0.6, a), lerp(0.15, 0, a))
  })
  return null
}

function Scene() {
  const f = useCurrentFrame()
  const t = useTextures(['desk-inicio.webp', 'desk-radio.webp', 'desk-stats.webp', 'playing'])
  const blob = useBlob()
  const open = easeInOut(range(f, 4, 58))
  const bright = easeInOut(range(f, 34, 50))
  const first = range(f, 70, 82), second = range(f, 92, 104)
  const screen = second > 0
    ? { a: t['desk-radio.webp'], b: t['desk-stats.webp'], mix: easeInOut(second), mode: 1 as const }
    : { a: t['desk-inicio.webp'], b: t['desk-radio.webp'], mix: easeInOut(first), mode: 1 as const }
  return (
    <>
      <Rig />
      <Studio shadows rim={0.35} exposure={1.05} />
      <Laptop open={open} screen={{ ...screen, bright }} position={[-0.1, 0, 0]} />
      {/* el móvil, tumbado a la derecha */}
      <Phone screen={{ a: t.playing, bright: lerp(0.15, 1, bright) }} position={[1.62, 0.043, 0.52]} rotation={[-Math.PI / 2, 0, -0.32]} />
      {/* suelo que solo recoge sombras, y sombras de contacto */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <shadowMaterial opacity={0.16} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.1, 0.001, 0.05]}>
        <planeGeometry args={[3.6, 2.6]} />
        <meshBasicMaterial map={blob} transparent opacity={0.35} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, -0.32]} position={[1.62, 0.001, 0.52]}>
        <planeGeometry args={[1.1, 1.9]} />
        <meshBasicMaterial map={blob} transparent opacity={0.3} depthWrite={false} />
      </mesh>
    </>
  )
}

export const Windows = () => {
  const { width, height } = useVideoConfig()
  return (
    <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, near: 0.1, far: 50, position: [0, 4.6, 2.6] }}>
      <Scene />
    </ThreeCanvas>
  )
}
