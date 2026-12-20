// Lo común de las escenas: texturas cargadas antes de pintar, el estudio (luces y reflejos), geometrías
// redondeadas y el material de las pantallas (dos imágenes que se cruzan, con el brillo del cristal).
import { useLayoutEffect, useMemo, useState } from 'react'
import { continueRender, delayRender, staticFile } from 'remotion'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
export const range = (f: number, a: number, b: number) => clamp01((f - a) / (b - a))
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Un muelle corto: se aplasta y se asienta (0 → 0, con un rebote pequeño en medio). */
export const knock = (t: number) => (t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI * 2.2) * Math.exp(-t * 5.5))

/** Carga texturas (sRGB, con mipmaps) y no deja pintar hasta tenerlas. */
export function useTextures(names: string[]): Record<string, THREE.Texture> {
  const [handle] = useState(() => delayRender('texturas ' + names.join(',')))
  const [tex, setTex] = useState<Record<string, THREE.Texture> | null>(null)
  const gl = useThree((s) => s.gl), invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    const loader = new THREE.TextureLoader()
    // sin extensión es un .png generado por scripts/screens.mjs; las capturas reales de Windows van en .webp
    Promise.all(names.map((n) => loader.loadAsync(staticFile(`tex/${/\.\w+$/.test(n) ? n : n + '.png'}`)))).then((list) => {
      const out: Record<string, THREE.Texture> = {}
      list.forEach((t, i) => {
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = gl.capabilities.getMaxAnisotropy()
        t.generateMipmaps = true
        t.minFilter = THREE.LinearMipmapLinearFilter
        out[names[i]] = t
      })
      setTex(out)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // ya puestas en los materiales (los hijos aplican antes que esto): se vuelve a pintar y entonces se suelta
  useLayoutEffect(() => {
    if (!tex) return
    invalidate()
    continueRender(handle)
  }, [tex, invalidate, handle])
  return tex ?? {}
}

/** Estudio: reflejos de una sala neutra, una luz principal suave y dos lámparas de contorno (brasa y mar). */
export function Studio({ shadows = false, warm = '#ff8a4c', cool = '#5fd0de', rim = 1, exposure = 1 }: { shadows?: boolean; warm?: string; cool?: string; rim?: number; exposure?: number }) {
  const { gl, scene } = useThree()
  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = exposure
    gl.outputColorSpace = THREE.SRGBColorSpace
    gl.shadowMap.type = THREE.PCFShadowMap
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
    scene.environment = env
    scene.environmentIntensity = 0.85
    return () => { env.dispose(); pmrem.dispose() }
  }, [gl, scene, exposure])
  return (
    <>
      <ambientLight intensity={0.15} />
      <directionalLight position={[2.5, 4, 3.5]} intensity={1.6} castShadow={shadows} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-radius={6}
        shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-camera-near={0.5} shadow-camera-far={20} />
      <directionalLight position={[-4, 1.5, -3]} intensity={2.2 * rim} color={warm} />
      <directionalLight position={[4, 1, -3]} intensity={1.8 * rim} color={cool} />
    </>
  )
}

/** Rectángulo redondeado centrado. */
export function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y)
  return s
}

/** Plano redondeado con UV de 0 a 1 (para poner una imagen encima). */
export function useRoundedPlane(w: number, h: number, r: number, seg = 24) {
  return useMemo(() => {
    const g = new THREE.ShapeGeometry(roundedRect(w, h, r), seg)
    const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h)
    uv.needsUpdate = true
    return g
  }, [w, h, r, seg])
}

/** Bloque redondeado con los cantos biselados (el cuerpo de un móvil o de un portátil). */
export function useRoundedSlab(w: number, h: number, d: number, r: number, bevel: number) {
  return useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundedRect(w - 2 * bevel, h - 2 * bevel, Math.max(0.001, r - bevel)), {
      depth: d - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 8, curveSegments: 40,
    })
    g.translate(0, 0, -(d - 2 * bevel) / 2)
    g.computeVertexNormals()
    return g
  }, [w, h, d, r, bevel])
}

const screenVertex = /* glsl */ `
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`
const screenFragment = /* glsl */ `
uniform sampler2D a; uniform sampler2D b; uniform float mixv; uniform int mode; uniform vec2 origin; uniform float aspect; uniform float bright; uniform float sheen;
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main() {
  vec4 ca = texture2D(a, vUv), cb = texture2D(b, vUv);
  vec4 c;
  if (mode == 1) {
    // de lado: la nueva empuja a la vieja
    vec2 ua = vUv + vec2(mixv, 0.0), ub = vUv + vec2(mixv - 1.0, 0.0);
    c = ua.x <= 1.0 ? texture2D(a, ua) : texture2D(b, ub);
  } else if (mode == 2) {
    // en círculo desde un punto (el botón que se toca)
    vec2 d = (vUv - origin) * vec2(1.0, 1.0 / aspect);
    float r = mixv * 2.4;
    c = mix(ca, cb, smoothstep(r, r - 0.012, length(d)));
  } else c = mix(ca, cb, mixv);
  vec3 col = c.rgb * bright;
  // el cristal: algo de reflejo al mirar de lado y un brillo suave en diagonal
  float f = pow(1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 4.0);
  float band = smoothstep(0.0, 0.2, 0.2 - abs(vUv.x * 0.7 + vUv.y * 0.55 - 0.95 - sheen)) * 0.028;
  col += vec3(f * 0.18 + band);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`

/** Material de pantalla: muestra `a`, o el cruce de `a` a `b` según `mix` (fundido, de lado o en círculo). */
export function useScreenMaterial() {
  return useMemo(() => new THREE.ShaderMaterial({
    uniforms: { a: { value: null }, b: { value: null }, mixv: { value: 0 }, mode: { value: 0 }, origin: { value: new THREE.Vector2(0.5, 0.5) }, aspect: { value: 0.46 }, bright: { value: 1 }, sheen: { value: 0 } },
    vertexShader: screenVertex, fragmentShader: screenFragment, toneMapped: false,
  }), [])
}

/** Sombra de contacto: una mancha suave que se aclara cuanto más alto está lo que la proyecta. */
export function useBlob() {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 256
    const g = c.getContext('2d')!, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
}
