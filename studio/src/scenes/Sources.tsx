// Una cola para todo: cuatro tarjetas flotan alrededor del móvil (una canción, una radio, un pódcast y un archivo).
// Una a una vuelan a la pantalla, encogen hasta el hueco de su fila y encajan con un golpe corto.
import { ThreeCanvas } from '@remotion/three'
import { useLayoutEffect, useMemo } from 'react'
import { useCurrentFrame, useVideoConfig } from 'remotion'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { PHONE, Phone, SCREEN, onScreen } from '../lib/Phone'
import { Studio, easeInOut, expoOut, knock, lerp, range, useRoundedPlane, useRoundedSlab, useTextures } from '../lib/kit'

export const SOURCES = { frames: 150, width: 1080, height: 1080, first: 30, gap: 24, flight: 22 }
/** Fotograma en el que encaja cada tarjeta (lo usa la web para sincronizar los textos). */
export const landing = (i: number) => SOURCES.first + i * SOURCES.gap + SOURCES.flight

const CARD_W = 0.98, CARD_H = CARD_W / 3.2
// filas de la cola en la maqueta (360 × 780): centro y alto
const ROWS = [290, 368, 446, 524], ROW_W = 336, ROW_H = 70
const FLOAT: [number, number, number, number, number][] = [
  // x, y, z, giro y, giro z
  [-0.88, 0.7, -0.3, 0.36, 0.03],
  [0.9, 0.34, 0.26, -0.32, -0.02],
  [-0.86, -0.36, 0.32, 0.28, -0.03],
  [0.88, -0.72, -0.32, -0.34, 0.02],
]
const KINDS = ['song', 'radio', 'podcast', 'file']

function Rig() {
  const f = useCurrentFrame(), camera = useThree((s) => s.camera)
  const end = easeInOut(range(f, 124, 149))
  useLayoutEffect(() => {
    camera.position.set(lerp(0, -0.35, end), lerp(0.05, 0.12, end), lerp(5.1, 4.6, end))
    camera.lookAt(0, 0, 0)
  })
  return null
}

function Card({ tex, i }: { tex?: THREE.Texture; i: number }) {
  const f = useCurrentFrame()
  const face = useRoundedPlane(CARD_W, CARD_H, 0.072)
  const slab = useRoundedSlab(CARD_W, CARD_H, 0.03, 0.072, 0.008)
  const faceMat = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true }), [])
  const slabMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#15181c', metalness: 0.3, roughness: 0.35, clearcoat: 0.6, transparent: true }), [])
  const start = SOURCES.first + i * SOURCES.gap
  const t = range(f, start, start + SOURCES.flight)
  const [x, y, z, ry, rz] = FLOAT[i]
  // antes de salir: flotan y se acercan un poco
  const bob = Math.sin(f * 0.06 + i * 1.7) * 0.03
  const from = new THREE.Vector3(x + Math.sin(f * 0.02 + i) * 0.02, y + bob, z + f * 0.0015)
  const fromQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.04, ry, rz))
  // destino: el hueco de su fila en la pantalla, con el móvil donde está en ese momento
  const phone = phoneAt(start + SOURCES.flight)
  const [sx, sy] = onScreen(180, ROWS[i])
  const to = new THREE.Vector3(sx, sy, PHONE.d / 2 + 0.004).applyMatrix4(phone.matrix)
  const toQ = phone.quaternion
  const e = easeInOut(t)
  const pos = from.clone().lerp(to, e)
  pos.z += Math.sin(Math.PI * e) * 0.55 // el vuelo se acerca a la cámara
  pos.y += Math.sin(Math.PI * e) * 0.12
  const q = fromQ.clone().slerp(toQ, expoOut(t))
  const sxEnd = (ROW_W / 360) * SCREEN.w / CARD_W, syEnd = (ROW_H / 780) * SCREEN.h / CARD_H
  const k = expoOut(range(t, 0.35, 1))
  const scale = new THREE.Vector3(lerp(1, sxEnd, k), lerp(1, syEnd, k), lerp(1, 0.3, k))
  const fade = 1 - range(t, 0.86, 1)
  faceMat.map = tex ?? null
  faceMat.opacity = fade
  slabMat.opacity = fade
  faceMat.needsUpdate = true
  if (t >= 1) return null
  return (
    <group position={pos} quaternion={q} scale={scale}>
      <mesh geometry={slab} material={slabMat} position={[0, 0, -0.016]} />
      <mesh geometry={face} material={faceMat} position={[0, 0, 0.0002]} />
    </group>
  )
}

/** Dónde está el móvil en cada fotograma: sube al centro, se hunde un poco con cada tarjeta y al final gira. */
function phoneAt(f: number) {
  const up = expoOut(range(f, 0, 26))
  let dip = 0
  for (let i = 0; i < 4; i++) dip += knock(range(f, landing(i), landing(i) + 16))
  const end = easeInOut(range(f, 124, 149))
  const o = new THREE.Object3D()
  o.position.set(lerp(0, 0.12, end), lerp(-1.9, -0.02, up) - dip * 0.035, -dip * 0.06)
  o.rotation.set(lerp(0.5, 0.06, up) + dip * 0.05, lerp(0.3, -0.38, end) * up + (1 - up) * 0.3, 0)
  o.updateMatrix()
  return o
}

function Scene() {
  const f = useCurrentFrame()
  const t = useTextures(['queue0', 'queue1', 'queue2', 'queue3', 'queue4', ...KINDS.map((k) => `card-${k}`)])
  const p = phoneAt(f)
  // la pantalla pasa a la cola con una fila más justo cuando encaja cada tarjeta
  let n = 0
  for (let i = 0; i < 4; i++) if (f >= landing(i) - 2) n = i + 1
  const into = n ? range(f, landing(n - 1) - 2, landing(n - 1) + 3) : 1
  const screen = { a: t[`queue${Math.max(0, n - 1)}`], b: t[`queue${n}`], mix: into }
  return (
    <>
      <Rig />
      <Studio />
      <Phone screen={screen} position={p.position} rotation={p.rotation} />
      {KINDS.map((k, i) => <Card key={k} i={i} tex={t[`card-${k}`]} />)}
    </>
  )
}

export const Sources = () => {
  const { width, height } = useVideoConfig()
  return (
    <ThreeCanvas width={width} height={height} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, near: 0.1, far: 50, position: [0, 0.05, 5.1] }}>
      <Scene />
    </ThreeCanvas>
  )
}
