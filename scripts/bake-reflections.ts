// Regenerates src/assets/reflections.webp, the precomputed reflections every 3D scene uses. Baking them saves
// each visitor from compiling a dozen shaders. Rerun after upgrading three: the mip layout follows its PMREM.
// How: run `npx vite`, open the site, and in the browser console run
//   (await import('/scripts/bake-reflections.ts')).bake()
// then save the downloaded file over the old one.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { BAKED_SIZE, encodeLight } from '../src/reflections'

// One row per mip level, six faces across. The sharpest level (256px) is left out: nothing here is a perfect mirror.
export function bakeToCanvas() {
  const renderer = new THREE.WebGLRenderer()
  const target = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04)
  const texture = (renderer.properties.get(target.texture) as { __webglTexture: WebGLTexture }).__webglTexture
  const gl = renderer.getContext() as WebGL2RenderingContext
  gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer())
  const canvas = document.createElement('canvas')
  canvas.width = BAKED_SIZE * 6
  canvas.height = BAKED_SIZE * 2 - 8
  const ink = canvas.getContext('2d')!
  let top = 0
  for (let size = BAKED_SIZE, level = 1; size >= 8; size /= 2, level++) {
    for (let face = 0; face < 6; face++) {
      // three mirrors x when it reads a cube that it did not render itself, so swap the x faces and flip each row
      const source = face < 2 ? 1 - face : face
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + source, texture, level)
      const light = new Float32Array(size * size * 4)
      gl.readPixels(0, 0, size, size, gl.RGBA, gl.FLOAT, light)
      const image = ink.createImageData(size, size)
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++)
          for (let c = 0; c < 4; c++) image.data[(y * size + x) * 4 + c] = c === 3 ? 255 : encodeLight(light[(y * size + size - 1 - x) * 4 + c])
      ink.putImageData(image, face * size, top)
    }
    top += size
  }
  return canvas
}

export function bake() {
  bakeToCanvas().toBlob(
    (blob) => {
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob!)
      link.download = 'reflections.webp'
      link.click()
    },
    'image/webp',
    1,
  )
}
