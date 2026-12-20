// Un móvil Android: marco de metal con los cantos redondeados, cristal negro, pantalla perforada para la cámara,
// botones a la derecha y, detrás, cristal mate con el módulo de cámaras.
import { useLayoutEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { ThreeElements } from '@react-three/fiber'
import { useRoundedPlane, useRoundedSlab, useScreenMaterial } from './kit'

export const PHONE = { w: 0.76, h: 1.58, d: 0.084, r: 0.105, bezel: 0.028 }
export const SCREEN = { w: PHONE.w - 2 * PHONE.bezel, h: PHONE.h - 2 * PHONE.bezel }

export type ScreenState = { a?: THREE.Texture; b?: THREE.Texture; mix?: number; mode?: 0 | 1 | 2; origin?: [number, number]; bright?: number; sheen?: number }

/** De un punto de la pantalla en píxeles de la maqueta (360 × 780) a coordenadas del móvil. */
export const onScreen = (px: number, py: number): [number, number] => [(px / 360 - 0.5) * SCREEN.w, (0.5 - py / 780) * SCREEN.h]

export function Phone({ screen, frame = '#2b2f35', back = '#1d2024', ...props }: { screen: ScreenState; frame?: string; back?: string } & ThreeElements['group']) {
  const { w, h, d, r } = PHONE
  const body = useRoundedSlab(w, h, d, r, 0.014)
  const glass = useRoundedPlane(w - 0.012, h - 0.012, r - 0.006)
  const disp = useRoundedPlane(SCREEN.w, SCREEN.h, r - PHONE.bezel + 0.004)
  const backGlass = useRoundedPlane(w - 0.012, h - 0.012, r - 0.006)
  const island = useRoundedSlab(0.3, 0.3, 0.018, 0.085, 0.006)
  const mat = useScreenMaterial()
  const metal = useMemo(() => new THREE.MeshPhysicalMaterial({ color: frame, metalness: 1, roughness: 0.28, clearcoat: 0.4, clearcoatRoughness: 0.2 }), [frame])
  const black = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#050607', metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03 }), [])
  const frost = useMemo(() => new THREE.MeshPhysicalMaterial({ color: back, metalness: 0.15, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.35 }), [back])
  const lens = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#0a0b0d', metalness: 0.2, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 }), [])
  const ring = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#9aa0a8', metalness: 1, roughness: 0.22 }), [])

  useLayoutEffect(() => {
    const u = mat.uniforms
    u.a.value = screen.a ?? null
    u.b.value = screen.b ?? screen.a ?? null
    u.mixv.value = screen.mix ?? 0
    u.mode.value = screen.mode ?? 0
    u.origin.value.set(...(screen.origin ?? [0.5, 0.5]))
    u.aspect.value = SCREEN.w / SCREEN.h
    u.bright.value = screen.bright ?? 1
    u.sheen.value = screen.sheen ?? 0
  })

  const z = d / 2
  return (
    <group {...props}>
      <mesh geometry={body} material={metal} castShadow />
      <mesh geometry={glass} material={black} position={[0, 0, z + 0.0006]} />
      <mesh geometry={disp} material={mat} position={[0, 0, z + 0.0012]} />
      {/* la cámara de delante, perforada en la pantalla */}
      <mesh position={[0, SCREEN.h / 2 - 0.036, z + 0.0018]}>
        <circleGeometry args={[0.0125, 32]} />
        <meshBasicMaterial color="#020203" />
      </mesh>
      {/* botones: volumen y encendido */}
      <mesh position={[w / 2 + 0.003, 0.28, 0]} material={metal}><boxGeometry args={[0.012, 0.2, 0.03]} /></mesh>
      <mesh position={[w / 2 + 0.003, 0.02, 0]} material={metal}><boxGeometry args={[0.012, 0.11, 0.03]} /></mesh>
      {/* detrás: cristal mate y el módulo de cámaras */}
      <mesh geometry={backGlass} material={frost} position={[0, 0, -z - 0.0006]} rotation={[0, Math.PI, 0]} />
      <group position={[w / 2 - 0.2, h / 2 - 0.2, -z - 0.009]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={island} material={frost} />
        {[[-0.065, 0.065], [0.065, 0.065], [-0.065, -0.065]].map(([x, y], i) => (
          <group key={i} position={[x, y, 0.012]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh material={ring}><cylinderGeometry args={[0.05, 0.05, 0.012, 48]} /></mesh>
            <mesh material={lens} position={[0, 0.0065, 0]}><cylinderGeometry args={[0.038, 0.038, 0.002, 48]} /></mesh>
          </group>
        ))}
        <mesh position={[0.065, -0.065, 0.011]}><circleGeometry args={[0.018, 32]} /><meshStandardMaterial color="#f4ead2" emissive="#3a3220" roughness={0.4} /></mesh>
      </group>
    </group>
  )
}
