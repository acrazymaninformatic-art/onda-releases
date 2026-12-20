// Inicio: tres móviles suben a su sitio (Reproduciendo, Tu onda, Explorar). Los primeros 42 fotogramas se
// reproducen solos al cargar la web; el resto lo mueve el scroll: el grupo gira y se abre en abanico.
import { ThreeCanvas } from '@remotion/three'
import { useLayoutEffect } from 'react'
import { useCurrentFrame, useVideoConfig } from 'remotion'
import { useThree } from '@react-three/fiber'
import { Phone } from '../lib/Phone'
import { Studio, easeInOut, expoOut, lerp, range, useBlob, useTextures } from '../lib/kit'

export const HERO = { frames: 100, intro: 42, width: 1440, height: 1080 }

function Rig() {
  const f = useCurrentFrame(), camera = useThree((s) => s.camera)
  const s = easeInOut(range(f, HERO.intro, HERO.frames - 1))
  useLayoutEffect(() => {
    camera.position.set(lerp(0, 0.5, s), lerp(0.16, 0.06, s), lerp(4.3, 3.95, s))
    camera.lookAt(lerp(0, 0.04, s), lerp(-0.02, 0, s), 0)
  })
  return null
}

function Scene() {
  const f = useCurrentFrame()
  const t = useTextures(['home-ember', 'playing', 'explore'])
  const blob = useBlob()
  const s = easeInOut(range(f, HERO.intro, HERO.frames - 1))
  // llegada: cada móvil sube y se endereza; el del centro primero
  const rise = (delay: number) => expoOut(range(f, delay, delay + 34))
  const c = rise(0), l = rise(7), r = rise(10)
  const phones = [
    { k: 'playing', p: l, x: lerp(-0.78, -1.02, s), z: lerp(-0.55, -0.7, s), ry: lerp(0.42, 0.62, s), side: -1 },
    { k: 'explore', p: r, x: lerp(0.78, 1.02, s), z: lerp(-0.55, -0.7, s), ry: lerp(-0.42, -0.62, s), side: 1 },
    { k: 'home-ember', p: c, x: 0, z: lerp(0, 0.25, s), ry: lerp(0, -0.32, s), side: 0 },
  ]
  return (
    <>
      <Rig />
      <Studio />
      {phones.map(({ k, p, x, z, ry, side }) => {
        const y = lerp(-2.6, side ? 0.02 : 0.08, p)
        return (
          <group key={k}>
            <Phone screen={{ a: t[k], sheen: s * 0.4 - 0.2 }} position={[x + side * (1 - p) * 0.35, y, z]}
              rotation={[lerp(0.75, 0.04, p), ry + side * (1 - p) * 0.5, lerp(side * 0.18, 0, p)]} />
            <mesh position={[x, -0.86, z]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.1, 0.42]} />
              <meshBasicMaterial map={blob} transparent opacity={0.55 * p} depthWrite={false} />
            </mesh>
          </group>
        )
      })}
    </>
  )
}

export const Hero = () => {
  const { width, height } = useVideoConfig()
  return (
    <ThreeCanvas width={width} height={height} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, near: 0.1, far: 50, position: [0, 0.2, 5.6] }}>
      <Scene />
    </ThreeCanvas>
  )
}
