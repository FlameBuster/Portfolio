import * as THREE from 'three'
import { run } from './content'

// Shared look of every 3D scene: colours, materials, lights and the glossy floor.
export const LAV = 0xc59bff
export const MINT = 0x7ee0b3

export const metal = new THREE.MeshStandardMaterial({ color: 0x33254d, metalness: 0.85, roughness: 0.32 })
export const chrome = new THREE.MeshStandardMaterial({ color: 0xa98bd6, metalness: 1, roughness: 0.18 })
export const glass = new THREE.MeshStandardMaterial({ color: 0xb58cff, metalness: 0, roughness: 0.06, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
export const lavGlow = new THREE.MeshStandardMaterial({ color: 0x1a1029, emissive: 0xa363ff, emissiveIntensity: 1.1 })
export const mintGlow = new THREE.MeshStandardMaterial({ color: 0x0d1f18, emissive: 0x3fd99a, emissiveIntensity: 0.85 })

export function add(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

export function createRenderer(canvas?: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  return renderer
}

export function addLights(scene: THREE.Scene, mintZ = 0.2) {
  const key = new THREE.DirectionalLight(0xe9dcff, 2.6)
  key.position.set(-4, 9, 5)
  const violet = new THREE.PointLight(0xa363ff, 40, 14)
  violet.position.set(-3.5, 3.5, 2.5)
  const mint = new THREE.PointLight(MINT, 22, 10)
  mint.position.set(4, 2.6, mintZ)
  scene.add(key, violet, mint, new THREE.HemisphereLight(0xb79cff, 0x0c0813, 0.5))
}

// See-through at the rim, so it melts into the page, and glossy enough to show a mirrored world below it.
export function createFloor(radius: number) {
  const fade = document.createElement('canvas')
  fade.width = fade.height = 256
  const brush = fade.getContext('2d')!
  const falloff = brush.createRadialGradient(128, 128, 40, 128, 128, 126)
  falloff.addColorStop(0, '#e8e8e8')
  falloff.addColorStop(1, '#000')
  brush.fillStyle = falloff
  brush.fillRect(0, 0, 256, 256)
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 64),
    new THREE.MeshStandardMaterial({ color: 0x160d26, metalness: 0.3, roughness: 0.5, transparent: true, alphaMap: new THREE.CanvasTexture(fade), depthWrite: false }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.renderOrder = -1
  return floor
}

// A screen that prints the example run; `print` shows its first `count` lines.
export function createLogScreen() {
  const screen = document.createElement('canvas')
  screen.width = 640
  screen.height = 400
  const ink = screen.getContext('2d')!
  const texture = new THREE.CanvasTexture(screen)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  const print = (count: number) => {
    ink.fillStyle = '#0e0916'
    ink.fillRect(0, 0, 640, 400)
    ink.font = '600 25px "Geist Mono Variable", ui-monospace, monospace'
    run.log.slice(0, count).forEach((l, i) => {
      ink.fillStyle = { info: '#d8c2ff', warn: '#ffc777', ok: '#7ee0b3' }[l.level]
      ink.fillText(l.text.replace(/ +/g, ' ').slice(0, 41), 24, 44 + i * 36)
    })
    texture.needsUpdate = true
  }
  return { material: new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }), print }
}
