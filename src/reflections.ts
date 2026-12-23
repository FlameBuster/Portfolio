import * as THREE from 'three'

export const BAKED_SIZE = 128
const RANGE = 64 // brightest light the image can hold
// Light is stored to the fourth root, which spends most of the 8 bits on the dark end.
export const encodeLight = (v: number) => Math.round(255 * Math.min(1, Math.max(0, v) / RANGE) ** 0.25)
const decode = Uint16Array.from({ length: 256 }, (_, i) => THREE.DataUtils.toHalfFloat((i / 255) ** 4 * RANGE))

async function load() {
  const image = new Image()
  image.src = new URL('./assets/reflections.webp', import.meta.url).href
  await image.decode()
  const canvas = document.createElement('canvas')
  const ink = canvas.getContext('2d', { willReadFrequently: true })!
  canvas.width = canvas.height = BAKED_SIZE * 2
  const read = (x: number, y: number, from: number, size: number) => {
    ink.drawImage(image, x, y, from, from, 0, 0, size, size)
    const pixels = ink.getImageData(0, 0, size, size).data
    const data = new Uint16Array(pixels.length)
    pixels.forEach((p, i) => (data[i] = decode[p]))
    return { data, width: size, height: size }
  }
  const faces = Array.from({ length: 6 }, (_, face) => {
    const mipmaps = [read(face * BAKED_SIZE, 0, BAKED_SIZE, BAKED_SIZE * 2)] // sharpest level: enlarged from the next one
    for (let size = BAKED_SIZE, top = 0; size >= 8; top += size, size /= 2) mipmaps.push(read(face * size, top, size, size))
    return { mipmaps, width: BAKED_SIZE * 2, height: BAKED_SIZE * 2 }
  })
  // The "compressed" class is the one that takes ready-made mip levels; the data itself is plain RGBA.
  const texture = new THREE.CompressedCubeTexture(faces as never, THREE.RGBAFormat as never, THREE.HalfFloatType)
  texture.isPMREMTexture = true
  texture.needsUpdate = true
  return texture
}

let reflections: ReturnType<typeof load> | undefined
// Baked by scripts/bake-reflections.ts and shared by every scene.
export const loadReflections = () => (reflections ??= load())
