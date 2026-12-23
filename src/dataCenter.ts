import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { run } from './content'
import { add, addLights, chrome, createFloor, createLogScreen, createRenderer, glass, LAV, lavGlow, metal, MINT, mintGlow } from './kit'

const LOOK = new THREE.Vector3(0, 0.75, 0)
const up = new THREE.Vector3(0, 1, 0)

// Where each clickable object stands, and how high its label floats.
const spots: Record<string, { at: [number, number]; label: number; radius: number }> = {
  '#pipelines': { at: [-1.9, -2.1], label: 3.25, radius: 1.9 },
  '#stack': { at: [2.1, -1.9], label: 2.75, radius: 1.35 },
  '#system': { at: [-2.7, 1.5], label: 2.15, radius: 1.15 },
  '#experience': { at: [0.1, 2.3], label: 1.75, radius: 1.15 },
  '#contact': { at: [3.2, 2], label: 2.2, radius: 0.95 },
}

export { loadReflections } from './reflections'

// Builds the hero scene on `canvas` and keeps each link in `labels` pinned above its object. Returns a cleanup.
export function mountDataCenter(canvas: HTMLCanvasElement, reflections: THREE.Texture, labels: Map<string, HTMLElement>, onReady: () => void, onLost: () => void) {
  const renderer = createRenderer(canvas)
  let ratio = Math.min(devicePixelRatio, 1.5)

  const scene = new THREE.Scene()
  scene.environment = reflections
  scene.environmentIntensity = 0.45

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80)

  const world = new THREE.Group() // everything the floor mirrors
  scene.add(world)
  const group = (href: string) => {
    const g = new THREE.Group()
    g.position.set(spots[href].at[0], 0, spots[href].at[1])
    g.userData.href = href
    world.add(g)
    return g
  }
  const m4 = new THREE.Matrix4()
  const color = new THREE.Color()

  // --- server racks: glass cases, metal blades, blinking lights
  const racks = group('#pipelines')
  const RACKS = 3
  const BLADES = 9
  const LEDS = 4
  const blades = new THREE.InstancedMesh(new RoundedBoxGeometry(0.82, 0.2, 0.86, 2, 0.03), metal, RACKS * BLADES)
  const leds = new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), RACKS * BLADES * LEDS)
  for (let r = 0; r < RACKS; r++) {
    const x = (r - 1) * 1.16
    add(racks, new RoundedBoxGeometry(1, 2.8, 1.05, 3, 0.06), glass, x, 1.42)
    add(racks, new RoundedBoxGeometry(1.04, 0.1, 1.1, 2, 0.03), chrome, x, 0.05)
    add(racks, new RoundedBoxGeometry(1.04, 0.08, 1.1, 2, 0.03), chrome, x, 2.84)
    for (let b = 0; b < BLADES; b++) {
      const y = 0.3 + b * 0.29
      blades.setMatrixAt(r * BLADES + b, m4.makeTranslation(x, y, 0))
      for (let l = 0; l < LEDS; l++) {
        const n = (r * BLADES + b) * LEDS + l
        leds.setMatrixAt(n, m4.makeTranslation(x - 0.3 + l * 0.09, y, 0.45))
        leds.setColorAt(n, color.set(l % 3 ? LAV : MINT))
      }
    }
  }
  racks.add(blades, leds)

  // --- database: polished drums with lit seams
  const database = group('#stack')
  for (let i = 0; i < 3; i++) {
    add(database, new THREE.CylinderGeometry(0.95, 0.95, 0.62, 56), chrome, 0, 0.36 + i * 0.76)
    const seam = add(database, new THREE.TorusGeometry(0.93, 0.035, 10, 72), i === 2 ? mintGlow : lavGlow, 0, 0.74 + i * 0.76)
    seam.rotation.x = Math.PI / 2
  }
  add(database, new THREE.CylinderGeometry(0.72, 0.72, 0.03, 48), mintGlow, 0, 2.2)

  // --- console: a screen printing the example run
  const consoleGroup = group('#system')
  consoleGroup.rotation.y = 0.35
  const { material: screen, print } = createLogScreen()
  print(1)
  add(consoleGroup, new RoundedBoxGeometry(1.9, 1.24, 0.1, 3, 0.04), metal, 0, 1.12)
  add(consoleGroup, new THREE.PlaneGeometry(1.76, 1.1), screen, 0, 1.12, 0.056)
  add(consoleGroup, new THREE.CylinderGeometry(0.05, 0.05, 0.5, 16), chrome, 0, 0.27)
  add(consoleGroup, new THREE.CylinderGeometry(0.4, 0.44, 0.05, 36), chrome, 0, 0.03)

  // --- experience: rising steps
  const steps = group('#experience')
  for (let i = 0; i < 4; i++) {
    const h = 0.28 + i * 0.3
    add(steps, new RoundedBoxGeometry(0.42, h, 0.8, 2, 0.03), i === 3 ? chrome : metal, -0.66 + i * 0.44, h / 2)
    add(steps, new THREE.BoxGeometry(0.38, 0.02, 0.74), i === 3 ? mintGlow : lavGlow, -0.66 + i * 0.44, h + 0.01)
  }

  // --- contact: a beacon sending out rings
  const beacon = group('#contact')
  add(beacon, new THREE.CylinderGeometry(0.42, 0.5, 0.12, 40), chrome, 0, 0.06)
  add(beacon, new THREE.CylinderGeometry(0.03, 0.09, 1.3, 16), metal, 0, 0.75)
  add(beacon, new THREE.SphereGeometry(0.17, 28, 20), mintGlow, 0, 1.5)
  const waves = [0, 1, 2].map(() => {
    const wave = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 8, 56), new THREE.MeshBasicMaterial({ color: MINT, transparent: true, depthWrite: false }))
    wave.rotation.x = Math.PI / 2
    wave.position.set(beacon.position.x, 1.5, beacon.position.z)
    scene.add(wave)
    return wave
  })

  // Clicks test one simple box per object instead of thousands of triangles.
  const targets = ([[racks, 3.4, 2.9, 1.1], [database, 1.8, 2.25, 1.8], [consoleGroup, 1.9, 1.75, 0.5], [steps, 1.9, 1.75, 0.9], [beacon, 1, 2.1, 0.9]] as const).map(([g, w, h, d]) => {
    const target = new THREE.Mesh(new THREE.BoxGeometry(w, h, d))
    target.position.set(g.position.x, h / 2, g.position.z)
    target.rotation.y = g.rotation.y
    target.updateMatrixWorld()
    target.userData.href = g.userData.href
    return target
  })

  // --- cables, with packets running along them
  const point = (href: string, dx: number, dz: number, y = 0.06) => new THREE.Vector3(spots[href].at[0] + dx, y, spots[href].at[1] + dz)
  const cables = [
    [point('#pipelines', 1.7, 0.2), new THREE.Vector3(0.6, 0.06, -1.5), point('#stack', -0.95, 0)],
    [point('#pipelines', 0.6, 0.55), new THREE.Vector3(0, 0.06, -0.4), point('#stack', -0.8, 0.5)],
    [point('#pipelines', -1, 0.55), new THREE.Vector3(-3.1, 0.06, -0.2), point('#system', 0, -0.4)],
    [point('#stack', -0.5, 0.85), new THREE.Vector3(0.9, 0.06, 0.9), point('#experience', 0.6, -0.4)],
    [point('#stack', 0.4, 0.9), new THREE.Vector3(3, 0.06, 0.3), point('#contact', 0, -0.45)],
  ].map((points) => new THREE.CatmullRomCurve3(points))
  const cableMaterial = new THREE.MeshStandardMaterial({ color: 0x6b4a9c, emissive: 0x6b3fb5, emissiveIntensity: 0.5, roughness: 0.4 })
  cables.forEach((c) => add(world, new THREE.TubeGeometry(c, 40, 0.035, 8), cableMaterial))
  const PER_CABLE = 5
  const packets = new THREE.InstancedMesh(new RoundedBoxGeometry(0.13, 0.13, 0.13, 2, 0.03), new THREE.MeshBasicMaterial({ color: MINT, toneMapped: false }), cables.length * PER_CABLE)
  packets.frustumCulled = false
  world.add(packets)

  // Merge the fixed parts into one mesh per material: far fewer draw calls.
  world.updateMatrixWorld(true)
  const fixed = new Map<THREE.Material, THREE.Mesh[]>()
  world.traverse((o) => {
    if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh)) fixed.set(o.material, [...(fixed.get(o.material) ?? []), o])
  })
  fixed.forEach((meshes, material) => {
    const parts = meshes.map((o) => {
      const part: THREE.BufferGeometry = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      return part.applyMatrix4(o.matrixWorld)
    })
    add(world, mergeGeometries(parts), material)
    parts.forEach((g) => g.dispose())
    meshes.forEach((o) => {
      o.geometry.dispose()
      o.removeFromParent()
    })
  })

  // --- floor: see-through and glossy, over an upside-down copy of the world that reads as a reflection
  const mirror = world.clone()
  mirror.scale.y = -1
  const originals: THREE.Object3D[] = []
  world.traverse((o) => originals.push(o))
  let n = 0
  mirror.traverse((o) => {
    const from = originals[n++]
    if (o instanceof THREE.InstancedMesh && from instanceof THREE.InstancedMesh) {
      o.instanceMatrix = from.instanceMatrix
      o.instanceColor = from.instanceColor
    }
  })
  scene.add(mirror)

  scene.add(createFloor(8.5))

  // --- a ring lights up under whichever object is hovered or focused
  const rings = new Map(
    Object.entries(spots).map(([href, s]) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(s.radius, s.radius + 0.05, 72), new THREE.MeshBasicMaterial({ color: MINT, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }))
      ring.rotation.x = -Math.PI / 2
      ring.position.set(s.at[0], 0.02, s.at[1])
      scene.add(ring)
      return [href, ring]
    }),
  )

  addLights(scene)

  // --- input
  let hot = ''
  const setHot = (href: string) => {
    if (href === hot) return
    labels.get(hot)?.removeAttribute('data-hot')
    labels.get(href)?.setAttribute('data-hot', '')
    hot = href
    canvas.style.cursor = href ? 'pointer' : ''
  }
  const ray = new THREE.Raycaster()
  const mouse = new THREE.Vector2()
  const aim = new THREE.Vector2()
  const pick = (e: MouseEvent) => {
    const box = canvas.getBoundingClientRect()
    mouse.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2)
    ray.setFromCamera(mouse, camera)
    return (ray.intersectObjects(targets)[0]?.object.userData.href as string | undefined) ?? ''
  }
  const listeners = new AbortController()
  const on = { signal: listeners.signal }
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse') aim.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5)
    },
    on,
  )
  canvas.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && setHot(pick(e)), on)
  canvas.addEventListener('pointerleave', () => setHot(''), on)
  canvas.addEventListener('click', (e) => labels.get(pick(e))?.click(), on)
  labels.forEach((el, href) => {
    el.addEventListener('pointerenter', () => setHot(href), on)
    el.addEventListener('pointerleave', () => setHot(''), on)
    el.addEventListener('focus', () => setHot(href), on)
    el.addEventListener('blur', () => setHot(''), on)
  })
  canvas.addEventListener('webglcontextlost', onLost, on)

  // --- size: beside the text on wide screens, centred below it on narrow ones
  let width = 0
  let height = 0
  let distance = 15
  const resize = () => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    if (width >= 1024) {
      camera.setViewOffset(width, height, -width * 0.235, -height * 0.02, width, height)
      distance = Math.max(17.5, 29 / camera.aspect)
    } else {
      camera.clearViewOffset()
      distance = 16.5 / Math.min(camera.aspect, 1.25)
    }
    camera.updateProjectionMatrix()
  }
  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas)
  resize()

  // --- loop
  const spot = new THREE.Vector3()
  const view = { turn: 0, tilt: 0, scroll: 0, intro: 0 }
  let time = 0
  let last = 0
  let blink = 0
  let slow = 0
  const frame = (now: number) => {
    const gap = last ? now - last : 16
    last = now
    const dt = Math.min(gap, 50) / 1000
    time += dt

    // drop to 1x pixels on machines that can't keep up
    slow = gap > 30 && gap < 200 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 45 && ratio > 1) {
      ratio = 1
      slow = 0
      resize()
    }

    const ease = 1 - Math.exp(-dt * 4)
    view.turn += (aim.x * 0.42 - view.turn) * ease
    view.tilt += (aim.y * 0.16 - view.tilt) * ease
    view.scroll += (Math.min(scrollY / innerHeight, 1) - view.scroll) * ease
    view.intro += (1 - view.intro) * (1 - Math.exp(-dt * 2))
    const orbit = 0.5 + view.turn + view.scroll * 0.5 - (1 - view.intro) * 0.7
    const pitch = 0.46 + view.tilt + view.scroll * 0.2
    const reach = distance * (1 + (1 - view.intro) * 0.5 - view.scroll * 0.28)
    camera.position.set(Math.sin(orbit) * Math.cos(pitch), Math.sin(pitch), Math.cos(orbit) * Math.cos(pitch)).multiplyScalar(reach).add(LOOK)
    camera.lookAt(LOOK)

    for (let i = 0; i < packets.count; i++) {
      const cable = cables[i % cables.length]
      const t = (time * 0.22 + Math.floor(i / cables.length) / PER_CABLE + (i % cables.length) * 0.07) % 1
      cable.getPointAt(t, spot)
      const size = Math.min(1, Math.min(t, 1 - t) * 10)
      packets.setMatrixAt(i, m4.makeRotationAxis(up, time + i).scale(new THREE.Vector3(size, size, size)).setPosition(spot.x, 0.14, spot.z))
    }
    packets.instanceMatrix.needsUpdate = true

    waves.forEach((w, i) => {
      const t = (time * 0.35 + i / 3) % 1
      w.scale.setScalar(0.4 + t * 1.9)
      w.material.opacity = (1 - t) * 0.7
    })

    if (time - blink > 0.12) {
      blink = time
      for (let k = 0; k < 7; k++) {
        const i = Math.floor(Math.random() * leds.count)
        leds.setColorAt(i, color.set(Math.random() < 0.3 ? 0x2b1c44 : i % 3 ? LAV : MINT))
      }
      leds.instanceColor!.needsUpdate = true
      const lines = (Math.floor(time / 0.85) % (run.log.length + 4)) + 1
      if (lines !== consoleGroup.userData.lines) print((consoleGroup.userData.lines = lines))
    }

    rings.forEach((ring, href) => {
      ring.material.opacity += ((href === hot ? 0.9 : 0) - ring.material.opacity) * ease * 2
    })

    renderer.render(scene, camera)
    labels.forEach((el, href) => {
      const s = spots[href]
      spot.set(s.at[0], s.label, s.at[1]).project(camera)
      el.style.transform = `translate(-50%, -50%) translate(${((spot.x + 1) / 2) * width}px, ${((1 - spot.y) / 2) * height}px)`
    })
  }

  // Compile shaders in the background first, then render only while the hero is on screen
  // (hidden tabs already pause animation frames).
  let gone = false
  const seen = new IntersectionObserver(([entry]) => {
    last = 0
    renderer.setAnimationLoop(entry.isIntersecting ? frame : null)
  })
  void renderer.compileAsync(scene, camera).then(() => {
    if (gone) return
    seen.observe(canvas)
    onReady()
  }, onLost)

  return () => {
    gone = true
    seen.disconnect()
    sizes.disconnect()
    listeners.abort()
    renderer.setAnimationLoop(null)
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.geometry.dispose()
      for (const m of [o.material].flat() as (THREE.Material & { map?: THREE.Texture | null; alphaMap?: THREE.Texture | null })[]) {
        m.map?.dispose()
        m.alphaMap?.dispose()
        m.dispose()
      }
    })
    renderer.dispose()
  }
}
