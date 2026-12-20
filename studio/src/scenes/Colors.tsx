// Ponle tu color: el móvil llega girando desde detrás (se ve el módulo de cámaras) y la app cambia de color
// con un círculo que nace del botón «Pon música»: brasa, mar, violeta y verde. La luz de contorno lo sigue.
import { ThreeCanvas } from '@remotion/three'
import { useLayoutEffect } from 'react'
import { useCurrentFrame, useVideoConfig } from 'remotion'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Phone } from '../lib/Phone'
import { Studio, easeInOut, lerp, range, useBlob, useTextures } from '../lib/kit'

export const COLORS = { frames: 120, width: 1000, height: 1200 }
const TONES = ['ember', 'sea', 'violet', 'green']
const RIM = ['#ff8f4d', '#4cc9d8', '#b79bff', '#57d394']
/** Cada cambio: [empieza, acaba]. La web cambia el nombre del color a mitad de cada uno. */
export const WIPES: [number, number][] = [[32, 46], [57, 71], [82, 96]]
const ORIGIN: [number, number] = [0.5, 1 - 262 / 780] // el botón «Pon música» en la maqueta

function Rig() {
  const camera = useThree((s) => s.camera)
  useLayoutEffect(() => { camera.position.set(0, 0.04, 4.15); camera.lookAt(0, 0, 0) })
  return null
}

function Scene() {
  const f = useCurrentFrame()
  const t = useTextures(TONES.map((k) => `home-${k}`))
  const blob = useBlob()
  // qué cambio está en curso
  let i = 0
  for (let k = 0; k < WIPES.length; k++) if (f >= WIPES[k][0]) i = k
  const w = WIPES[i], before = f < WIPES[0][0]
  const mix = before ? 0 : easeInOut(range(f, w[0], w[1]))
  const a = before ? 0 : i, b = before ? 0 : i + 1
  const rim = new THREE.Color(RIM[a]).lerp(new THREE.Color(RIM[b]), mix)
  // la llegada: media vuelta desde detrás; luego se mece un poco con cada cambio
  const turn = easeInOut(range(f, 0, 30))
  const sway = Math.sin(f * 0.045) * 0.16
  const ry = lerp(Math.PI * 0.85, 0, turn) + sway * turn + lerp(0, -0.28, easeInOut(range(f, 100, 119)))
  const rx = lerp(0.25, 0.05, turn) + Math.sin(f * 0.03 + 1) * 0.03
  return (
    <>
      <Rig />
      <Studio warm={'#' + rim.getHexString()} cool={'#' + rim.getHexString()} rim={1.25} />
      <Phone screen={{ a: t[`home-${TONES[a]}`], b: t[`home-${TONES[b]}`], mix, mode: 2, origin: ORIGIN, sheen: Math.sin(f * 0.03) * 0.3 }}
        position={[0, lerp(-0.35, 0.02, turn), 0]} rotation={[rx, ry, lerp(-0.12, 0, turn)]} />
      <mesh position={[0, -0.98, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.2, 0.5]} />
        <meshBasicMaterial map={blob} transparent opacity={0.5} depthWrite={false} />
      </mesh>
    </>
  )
}

export const Colors = () => {
  const { width, height } = useVideoConfig()
  return (
    <ThreeCanvas width={width} height={height} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, near: 0.1, far: 50, position: [0, 0.04, 4.15] }}>
      <Scene />
    </ThreeCanvas>
  )
}
