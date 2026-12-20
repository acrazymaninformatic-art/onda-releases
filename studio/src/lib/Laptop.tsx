// Un portátil con Windows: base de aluminio con teclado y panel táctil, bisagra y tapa que se abre.
import { useLayoutEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { ThreeElements } from '@react-three/fiber'
import { useRoundedPlane, useRoundedSlab, useScreenMaterial } from './kit'
import type { ScreenState } from './Phone'

export const LAPTOP = { w: 2.6, d: 1.76, t: 0.07, lidH: 1.72, lidT: 0.038, sw: 2.4, sh: 1.5 }

/** El teclado se dibuja una vez en un lienzo: teclas oscuras sobre la base. */
function useKeyboard() {
  return useMemo(() => {
    const W = 2048, H = 760, c = document.createElement('canvas')
    c.width = W; c.height = H
    const g = c.getContext('2d')!
    g.fillStyle = '#0e0f11'; g.fillRect(0, 0, W, H)
    const rows = [[14, 1], [14, 1], [13, 1], [12, 1], [11, 1], [9, 1]]
    const pad = 14, rowH = (H - pad * 2) / rows.length
    rows.forEach(([n], ri) => {
      const keys: number[] = Array(n).fill(1)
      if (ri === 0) keys.fill(0.9)
      if (ri === 2) { keys[0] = 1.5; keys[n - 1] = 1.5 }
      if (ri === 3) { keys[0] = 1.8; keys[n - 1] = 1.8 }
      if (ri === 4) { keys[0] = 2.3; keys[n - 1] = 2.3 }
      if (ri === 5) { keys[4] = 5.2 }
      const total = keys.reduce((a, b) => a + b, 0), unit = (W - pad * 2) / total
      let x = pad
      keys.forEach((k) => {
        const kw = k * unit, y = pad + ri * rowH
        g.fillStyle = '#26292e'
        g.beginPath(); g.roundRect(x + 5, y + 5, kw - 10, rowH - 10, 12); g.fill()
        g.fillStyle = 'rgba(255,255,255,0.05)'
        g.beginPath(); g.roundRect(x + 7, y + 7, kw - 14, (rowH - 14) * 0.45, 10); g.fill()
        x += kw
      })
    })
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
    return t
  }, [])
}

export function Laptop({ open, screen, color = '#3a3e45', ...props }: { open: number; screen: ScreenState } & { color?: string } & ThreeElements['group']) {
  const { w, d, t, lidH, lidT, sw, sh } = LAPTOP
  const base = useRoundedSlab(w, d, t, 0.09, 0.022)
  const lid = useRoundedSlab(w, lidH, lidT, 0.09, 0.014)
  const bezel = useRoundedPlane(w - 0.03, lidH - 0.03, 0.08)
  const disp = useRoundedPlane(sw, sh, 0.012)
  const keysGeo = useRoundedPlane(w - 0.36, (w - 0.36) * (760 / 2048), 0.03)
  const pad = useRoundedPlane(1.0, 0.56, 0.05)
  const kb = useKeyboard()
  const mat = useScreenMaterial()
  const alu = useMemo(() => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: 0.36, clearcoat: 0.2, clearcoatRoughness: 0.4 }), [color])
  const black = useMemo(() => new THREE.MeshStandardMaterial({ color: '#060708', roughness: 0.5, metalness: 0, envMapIntensity: 0.2 }), [])
  const keys = useMemo(() => new THREE.MeshStandardMaterial({ map: kb, roughness: 0.6, metalness: 0.1 }), [kb])
  const padMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color, metalness: 0.9, roughness: 0.22, clearcoat: 0.6 }), [color])

  useLayoutEffect(() => {
    const u = mat.uniforms
    u.a.value = screen.a ?? null
    u.b.value = screen.b ?? screen.a ?? null
    u.mixv.value = screen.mix ?? 0
    u.mode.value = screen.mode ?? 0
    u.aspect.value = sw / sh
    u.bright.value = screen.bright ?? 1
    u.sheen.value = screen.sheen ?? 0
  })

  // la tapa gira sobre la bisagra (al fondo de la base): 0 cerrada (pantalla hacia abajo), 1 abierta (108°)
  const tilt = Math.PI / 2 - open * THREE.MathUtils.degToRad(108)
  return (
    <group {...props}>
      {/* base: tumbada, con la cara de arriba en y = t */}
      <group position={[0, t / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh geometry={base} material={alu} castShadow receiveShadow />
        <mesh geometry={keysGeo} material={keys} position={[0, 0.3, t / 2 + 0.0008]} />
        <mesh geometry={pad} material={padMat} position={[0, -0.46, t / 2 + 0.0008]} />
      </group>
      {/* bisagra */}
      <mesh position={[0, t + 0.012, -d / 2 + 0.04]} rotation={[0, 0, Math.PI / 2]} material={alu}><cylinderGeometry args={[0.026, 0.026, w * 0.82, 32]} /></mesh>
      {/* tapa */}
      <group position={[0, t + 0.012, -d / 2 + 0.04]} rotation={[tilt, 0, 0]}>
        <group position={[0, lidH / 2, -lidT / 2]}>
          <mesh geometry={lid} material={alu} castShadow />
          <mesh geometry={bezel} material={black} position={[0, 0, lidT / 2 + 0.0006]} />
          <mesh geometry={disp} material={mat} position={[0, 0.02, lidT / 2 + 0.0012]} />
        </group>
      </group>
    </group>
  )
}
