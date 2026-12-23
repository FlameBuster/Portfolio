import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { experience, projects, roadmap, run, toolStages } from './content'
import { add, addLights, chrome, createFloor, createLogScreen, createRenderer, glass, LAV, lavGlow, metal, MINT, mintGlow } from './kit'

const up = new THREE.Vector3(0, 1, 0)
const { smoothstep: smooth, lerp: mix } = THREE.MathUtils

// Where each object stands, and how high its label floats.
const spots: Record<string, { at: [number, number]; label: number; radius: number }> = {
  '#pipelines': { at: [-1.9, -2.1], label: 3.25, radius: 1.9 },
  '#system': { at: [-2.7, 1.5], label: 2.15, radius: 1.15 },
  '#next': { at: [-5.4, -1.8], label: 3.7, radius: 1.1 },
  '#stack': { at: [2.1, -1.9], label: 2.75, radius: 1.35 },
  '#about': { at: [0.95, 0.5], label: 1.65, radius: 0.85 },
  '#experience': { at: [0.1, 2.3], label: 1.75, radius: 1.15 },
  '#contact': { at: [3.2, 2], label: 2.2, radius: 0.95 },
}

// The camera's stops, in page order: the point it faces, then its angle around it, angle above it and distance.
type Stop = { face: THREE.Vector3; orbit: number; pitch: number; reach: number }
const stop = (x: number, y: number, z: number, orbit: number, pitch: number, reach: number): Stop => ({ face: new THREE.Vector3(x, y, z), orbit, pitch, reach })
const OVERVIEW = stop(-0.3, 0.75, 0, 0.5, 0.46, 0) // its distance depends on the window
const stops: Record<string, Stop> = {
  '#pipelines': stop(-1.1, 1.5, -1.8, 0.42, 0.14, 5.4),
  '#system': stop(-2.7, 1.05, 1.5, 0.28, 0.08, 5.5),
  '#next': stop(-4.7, 1.6, -1.8, -0.2, 0.1, 7.6),
  '#stack': stop(2.1, 1.35, -1.9, 0.07, 0.18, 6.6),
  '#about': stop(1, 0.75, 0.5, 0.35, 0.26, 4.4),
  '#experience': stop(0.1, 0.75, 2.3, -0.15, 0.28, 4.8),
  '#contact': stop(3.2, 1.05, 2, 0.15, 0.12, 5),
}

export { loadReflections } from './reflections'

// Builds the 3D world on `canvas`, which stays fixed behind the page, and keeps each link in `labels` pinned above its
// object. Every section belongs to one object: scrolling flies the camera from one to the next, and the object opens
// while its section is being read. Elements marked `data-part` pick which drawer, drum or step is the open one.
// Returns a cleanup.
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
  // A piece that moves on its own, so it is kept out of the merged mesh below.
  const piece = (parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group()
    g.position.set(x, y, z)
    g.userData.moves = true
    parent.add(g)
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

  // --- database: one polished drum per tool stage
  const database = group('#stack')
  const drums = toolStages.map((_, i) => {
    const drum = piece(database)
    add(drum, new THREE.CylinderGeometry(0.95, 0.95, 0.34, 56), chrome)
    add(drum, new THREE.TorusGeometry(0.94, 0.03, 10, 72), i === toolStages.length - 1 ? mintGlow : lavGlow, 0, 0.19).rotation.x = Math.PI / 2
    if (i === toolStages.length - 1) add(drum, new THREE.CylinderGeometry(0.72, 0.72, 0.03, 48), mintGlow, 0, 0.18)
    return drum
  })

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
  const top = experience.length - 1
  const tread = 1.76 / experience.length // the staircase keeps its size, however many jobs there are
  const stepX = (i: number) => (i + 0.5) * tread - 0.88
  const stepY = (i: number) => 1.18 - (top - i) * (0.9 / Math.max(1, top))
  for (let i = 0; i <= top; i++) {
    const h = stepY(i)
    add(steps, new RoundedBoxGeometry(tread - 0.02, h, 0.8, 2, 0.03), i === top ? chrome : metal, stepX(i), h / 2)
    add(steps, new THREE.BoxGeometry(tread - 0.06, 0.02, 0.74), i === top ? mintGlow : lavGlow, stepX(i), h + 0.01)
  }

  const marble = piece(steps) // rests on the step of the job being read
  add(marble, new THREE.SphereGeometry(0.13, 28, 20), mintGlow)

  // --- planned projects: a crane with the next block on its hook
  const crane = group('#next')
  for (const x of [-0.13, 0.13]) for (const z of [-0.13, 0.13]) add(crane, new THREE.BoxGeometry(0.045, 3.2, 0.045), chrome, x, 1.6, z)
  for (let i = 0; i < 9; i++) add(crane, new THREE.BoxGeometry(0.3, 0.03, 0.3), lavGlow, 0, 0.2 + i * 0.36)
  add(crane, new RoundedBoxGeometry(0.9, 0.12, 0.9, 2, 0.03), metal, 0, 0.06)
  add(crane, new RoundedBoxGeometry(2.7, 0.1, 0.16, 2, 0.02), chrome, 0.75, 3.22)
  add(crane, new RoundedBoxGeometry(0.42, 0.34, 0.36, 2, 0.03), metal, -0.52, 3.1)
  const block = () => new RoundedBoxGeometry(0.74, 0.42, 0.74, 2, 0.04)
  for (let i = 0; i < roadmap.length - 1; i++) {
    add(crane, block(), glass, 1.4, 0.23 + i * 0.46)
    add(crane, new THREE.BoxGeometry(0.76, 0.02, 0.76), lavGlow, 1.4, 0.015 + i * 0.46)
  }
  const hook = piece(crane, 1.4, 3.18)
  const load = piece(hook)
  add(load, block(), mintGlow)
  const rope = piece(hook)
  add(rope, new THREE.CylinderGeometry(0.012, 0.012, 1, 8), chrome, 0, -0.5)

  // --- about: a desk with a basketball, a racket and a dumbbell
  const desk = group('#about')
  add(desk, new RoundedBoxGeometry(1.4, 0.07, 0.72, 2, 0.03), chrome, 0, 0.7)
  for (const x of [-0.6, 0.6]) add(desk, new RoundedBoxGeometry(0.06, 0.68, 0.62, 2, 0.02), metal, x, 0.34)
  add(desk, new RoundedBoxGeometry(0.5, 0.02, 0.34, 1, 0.008), metal, 0.02, 0.745, 0.08)
  add(desk, new RoundedBoxGeometry(0.5, 0.34, 0.02, 1, 0.008), metal, 0.02, 0.91, -0.1).rotation.x = -0.2
  add(desk, new THREE.PlaneGeometry(0.45, 0.29), lavGlow, 0.02, 0.913, -0.086).rotation.x = -0.2
  const ball = piece(desk, -0.48, 0.93)
  add(ball, new THREE.SphereGeometry(0.19, 32, 24), new THREE.MeshStandardMaterial({ color: 0xffa94d, roughness: 0.6, metalness: 0.1 }))
  for (const [x, y] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) add(ball, new THREE.TorusGeometry(0.19, 0.006, 8, 48), metal).rotation.set(x, y, 0)
  const racket = piece(desk, 0.44, 0.74, -0.1)
  add(racket, new THREE.CylinderGeometry(0.018, 0.022, 0.24, 12), lavGlow, 0, 0.12)
  add(racket, new THREE.CylinderGeometry(0.009, 0.009, 0.22, 8), chrome, 0, 0.34)
  add(racket, new THREE.TorusGeometry(0.15, 0.012, 8, 40), chrome, 0, 0.6)
  for (let i = -3; i <= 3; i++) {
    const long = Math.sqrt(0.15 ** 2 - (i * 0.04) ** 2) * 2
    add(racket, new THREE.BoxGeometry(0.003, long, 0.003), mintGlow, i * 0.04, 0.6)
    add(racket, new THREE.BoxGeometry(long, 0.003, 0.003), mintGlow, 0, 0.6 + i * 0.04)
  }
  add(desk, new THREE.CylinderGeometry(0.03, 0.03, 0.5, 12), chrome, 0.1, 0.16, 0.5).rotation.z = Math.PI / 2
  for (const x of [-0.12, 0.32]) add(desk, new THREE.CylinderGeometry(0.16, 0.16, 0.09, 32), metal, x, 0.16, 0.5).rotation.z = Math.PI / 2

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
  const targets = ([[racks, 3.4, 2.9, 1.1], [database, 1.8, 2.25, 1.8], [desk, 1.4, 1.5, 0.8], [crane, 1.4, 3.3, 1], [consoleGroup, 1.9, 1.75, 0.5], [steps, 1.9, 1.75, 0.9], [beacon, 1, 2.1, 0.9]] as const).map(([g, w, h, d]) => {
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
    [point('#pipelines', 0.6, 0.55), new THREE.Vector3(0.1, 0.06, -0.9), point('#stack', -0.8, 0.5)],
    [point('#pipelines', -1, 0.55), new THREE.Vector3(-3.1, 0.06, -0.2), point('#system', 0, -0.4)],
    [point('#stack', -0.5, 0.85), new THREE.Vector3(2, 0.06, 0.9), point('#experience', 0.6, -0.4)],
    [point('#stack', 0.4, 0.9), new THREE.Vector3(3, 0.06, 0.3), point('#contact', 0, -0.45)],
    [point('#system', -0.5, -0.3), new THREE.Vector3(-4.2, 0.06, 0.6), point('#next', 0.2, 0.5)],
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
    let moves = false
    o.traverseAncestors((a) => (moves ||= !!a.userData.moves))
    if (!moves && o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh)) fixed.set(o.material, [...(fixed.get(o.material) ?? []), o])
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
  const moving: [THREE.Object3D, THREE.Object3D][] = []
  let n = 0
  mirror.traverse((o) => {
    const from = originals[n++]
    if (from.userData.moves) moving.push([from, o])
    if (o instanceof THREE.InstancedMesh && from instanceof THREE.InstancedMesh) {
      o.instanceMatrix = from.instanceMatrix
      o.instanceColor = from.instanceColor
    }
  })
  scene.add(mirror)

  scene.add(createFloor(8.5))

  // --- one drawer per project card, in the rack nearest the details
  const places = Object.keys(stops).map((href) => {
    const section = document.querySelector(href)!
    return { href, section, stop: stops[href], parts: [...section.querySelectorAll('[data-part]')], open: 0, part: 0, since: 0 }
  })
  const drawers = projects.map((_, i) => {
    const blade = (RACKS - 1) * BLADES + ((5 + i * 7) % BLADES) // every blade of the rack once, starting near the middle
    const y = 0.3 + (blade % BLADES) * 0.29
    const light = add(scene, new RoundedBoxGeometry(0.84, 0.03, 0.02, 1, 0.008), mintGlow, spots['#pipelines'].at[0] + 1.16, y - 0.09, 0)
    return { blade, y, light, open: 0 }
  })
  const slide = (drawer: (typeof drawers)[number], open: number) => {
    drawer.open = open
    const z = open * 0.62
    blades.setMatrixAt(drawer.blade, m4.makeTranslation(1.16, drawer.y, z))
    for (let l = 0; l < LEDS; l++) leds.setMatrixAt(drawer.blade * LEDS + l, m4.makeTranslation(0.86 + l * 0.09, drawer.y, 0.45 + z))
    drawer.light.position.z = spots['#pipelines'].at[1] + 0.44 + z
    drawer.light.visible = open > 0.02
    blades.instanceMatrix.needsUpdate = leds.instanceMatrix.needsUpdate = true
  }
  drawers.forEach((drawer) => slide(drawer, 0))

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
    distance = Math.max(18.5, 30 / camera.aspect)
    camera.updateProjectionMatrix()
  }
  let resized = false // resizing clears the canvas, so it waits for the next frame to be drawn over at once
  const sizes = new ResizeObserver(() => (resized = true))
  sizes.observe(canvas)
  resize()

  // --- loop
  const shade = canvas.nextElementSibling as HTMLElement // darkens the world behind the panel, so its text stays readable
  const spot = new THREE.Vector3()
  // where the camera is now, and, during a direct flight, where that flight began
  const pose = { face: new THREE.Vector3(), orbit: 0, pitch: 0, reach: 0, shift: 0 }
  const from = { ...pose, face: new THREE.Vector3() }
  let flight = 1 // 0 to 1; 1 = not flying
  // Scrolling tours every object in order, but a link, or going back from one, jumps the page and flies straight there.
  let clicked = 0
  const takeOff = () => {
    if (!last) return // not drawing yet, so nothing would bring the text back
    Object.assign(from, pose, { face: pose.face.clone() })
    flight = 0
    document.body.dataset.flying = ''
    document.documentElement.style.scrollBehavior = 'auto'
    setTimeout(() => (document.documentElement.style.scrollBehavior = ''), 100)
  }
  document.addEventListener(
    'click',
    (e) => {
      const link = !e.metaKey && !e.ctrlKey && !e.shiftKey && e.target instanceof Element && e.target.closest<HTMLAnchorElement>('a[href^="#"]')
      const top = link ? document.querySelector(link.hash)?.getBoundingClientRect().top : undefined
      if (link) clicked = performance.now()
      if (link && (top === undefined || Math.abs(top - 88) > 20)) takeOff() // no flight when already there
    },
    on,
  )
  window.addEventListener('popstate', () => performance.now() - clicked > 100 && takeOff(), on) // link clicks fire this too
  // Tabbing into a panel that is still folded up or off screen flies to it too.
  document.addEventListener(
    'focusin',
    ({ target }) => {
      const section = target instanceof Element && target.matches(':focus-visible') && target.closest('main > section:not(:first-child)')
      if (!section) return
      const hidden = () => target.getBoundingClientRect().top < 88 || target.getBoundingClientRect().bottom > innerHeight
      const panel = [...section.children].find((el) => el.contains(target))!
      if (!hidden() && Number(getComputedStyle(panel).opacity) > 0.99) return
      takeOff()
      section.scrollIntoView()
      // once the panel has unfolded at its new place, reach further down it if needed
      requestAnimationFrame(() => requestAnimationFrame(() => hidden() && target.scrollIntoView({ block: 'center' })))
    },
    on,
  )
  const view = { turn: 0, tilt: 0, at: 0, intro: 0 }
  let time = 0
  let last = 0
  let blink = 0
  let slow = 0
  const frame = (now: number) => {
    const first = !last
    const gap = last ? now - last : 16
    last = now
    const dt = Math.min(gap, 50) / 1000
    if (!document.body.hasAttribute('data-frozen')) time += dt // the pause button stops every loop, not the camera

    if (resized) resize()
    resized = false

    // drop to 1x pixels on machines that can't keep up (a steady 33 ms is just a laptop saving power)
    slow = gap > 40 && gap < 200 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 45 && ratio > 1) {
      ratio = 1
      slow = 0
      resize()
    }

    const ease = 1 - Math.exp(-dt * 4)
    view.turn += (aim.x * 0.42 - view.turn) * ease
    view.tilt += (aim.y * 0.16 - view.tilt) * ease
    view.intro += (1 - view.intro) * (1 - Math.exp(-dt * 2))

    // Where the page is on the tour: 0 = the whole world, 1 = the first object, 1.5 = halfway to the second, and so on.
    let at = 0
    let left = 0 // scroll position where the last section let go of the camera
    for (const p of places) {
      const box = p.section.getBoundingClientRect()
      const arrive = scrollY + box.top - 88
      at += smooth(scrollY, left, arrive)
      left = Math.max(arrive, scrollY + box.bottom - innerHeight * 0.8)
    }
    view.at += (at - view.at) * (first || flight < 0.1 ? 1 : 1 - Math.exp(-dt * 7)) // a link lands at once; scrolling, even mid-flight, is smoothed
    flight = Math.min(1, flight + dt / 1.5)
    const flown = smooth(flight, 0, 1)
    if (flight > 0.7) delete document.body.dataset.flying
    const dive = Math.min(view.at, 1)

    for (const [i, p] of places.entries()) {
      p.open = smooth(1 - Math.abs(view.at - i - 1), 0.6, 1) * smooth(flight, 0.65, 1)
      if (!p.open) p.since = time
      if (!p.open || !p.parts.length) continue
      // the part under the mouse, else the one being scrolled past, else (when they all fit on screen) each in turn
      const hovered = p.parts.findIndex((el) => el.matches(':hover'))
      const tall = p.section.clientHeight > innerHeight
      const passed = p.parts.filter((el) => el.getBoundingClientRect().top < innerHeight * 0.6).length - 1
      const part = hovered >= 0 ? hovered : tall ? Math.max(0, passed) : Math.floor((time - p.since) / 2.4) % p.parts.length
      if (part !== p.part || !p.parts[part].hasAttribute('data-open')) p.parts.forEach((el, k) => el.toggleAttribute('data-open', k === part))
      p.part = part
    }
    shade.style.opacity = `${Math.max(...places.map((p) => p.open)) * 0.9}`
    const [racksAt, systemAt, craneAt, stackAt, deskAt, stepsAt, beaconAt] = places
    drawers.forEach((drawer, i) => {
      const open = drawer.open + ((i === racksAt.part ? racksAt.open : 0) - drawer.open) * ease
      if (Math.abs(open - drawer.open) > 0.0005) slide(drawer, open)
    })
    drums.forEach((drum, i) => {
      const out = i === stackAt.part ? stackAt.open : 0
      drum.position.x += (out * -0.16 - drum.position.x) * ease
      drum.position.z += (out * 0.4 - drum.position.z) * ease
      drum.position.y = 0.2 + i * (0.42 + stackAt.open * 0.09)
    })
    const drop = mix(0.75 + Math.sin(time * 0.8) * 0.12, 1.57, craneAt.open) // down onto the pile when read
    load.position.y = -drop
    rope.scale.y = drop - 0.2
    hook.rotation.z = Math.sin(time * 1.1) * 0.05 * (1 - craneAt.open)
    const hop = Math.abs(Math.sin(time * 3)) * deskAt.open
    ball.position.y = 0.93 + hop * 0.3
    ball.rotation.set(time * 0.6 * deskAt.open, time * 0.4, 0)
    racket.rotation.z = -0.25 - Math.sin(time * 1.5) * 0.15 * deskAt.open
    const step = top - stepsAt.part
    marble.position.x += (stepX(step) - marble.position.x) * ease
    const along = (marble.position.x + 0.88) / tread - 0.5
    marble.position.y = mix(marble.position.y, stepY(step) + 0.15, ease) + Math.abs(step - along) * 0.05
    for (const [from, to] of moving) {
      to.position.copy(from.position)
      to.quaternion.copy(from.quaternion)
      to.scale.copy(from.scale)
    }

    // Between two objects the camera pulls back and up, so it flies over the world instead of through it.
    const i = Math.min(Math.floor(view.at), places.length - 1)
    const f = view.at - i
    const [a, b] = [i ? places[i - 1].stop : OVERVIEW, places[i].stop]
    const arc = i ? Math.sin(f * Math.PI) : 0
    pose.orbit = mix(a.orbit, b.orbit, f) + view.turn * (1 - dive * 0.7) - (1 - view.intro) * 0.7
    pose.pitch = mix(a.pitch, b.pitch, f) + arc * 0.32 + view.tilt * (1 - dive * 0.6)
    const narrow = Math.max(1, 1.6 / camera.aspect) // step back when the window has less room beside the panel
    pose.reach = mix(a.reach * narrow || distance * (1 + (1 - view.intro) * 0.5), b.reach * narrow, f) + arc * 4
    pose.face.lerpVectors(a.face, b.face, f)
    pose.shift = mix(-0.235, 0.27, dive)
    if (flight < 1) {
      const rise = Math.sin(flown * Math.PI) * Math.min(1, from.face.distanceTo(pose.face) / 3)
      pose.orbit = mix(from.orbit, pose.orbit, flown)
      pose.pitch = mix(from.pitch, pose.pitch, flown) + rise * 0.25
      pose.reach = mix(from.reach, pose.reach, flown) + rise * 3
      pose.shift = mix(from.shift, pose.shift, flown)
      pose.face.lerpVectors(from.face, pose.face, flown)
    }
    const { face, orbit, pitch, reach } = pose
    // the world sits right of the intro text, then left of the details
    camera.setViewOffset(width, height, width * pose.shift, -height * 0.02, width, height)
    camera.position.set(Math.sin(orbit) * Math.cos(pitch), Math.sin(pitch), Math.cos(orbit) * Math.cos(pitch)).multiplyScalar(reach).add(face)
    camera.lookAt(face)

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
      w.scale.setScalar(0.4 + t * (1.9 + beaconAt.open * 0.8))
      w.material.opacity = (1 - t) * 0.7
    })

    if (time - blink > 0.12) {
      blink = time
      for (let k = 0; k < 2; k++) {
        const i = Math.floor(Math.random() * leds.count)
        leds.setColorAt(i, color.set(Math.random() < 0.3 ? 0x2b1c44 : i % 3 ? LAV : MINT))
      }
      leds.instanceColor!.needsUpdate = true
    }
    // in step with the replay while that section is open
    const lines = systemAt.open ? Number(systemAt.section.querySelector<HTMLElement>('[data-step]')?.dataset.step) + 1 : (Math.floor(time / 0.85) % (run.log.length + 4)) + 1
    if (lines !== consoleGroup.userData.lines) print((consoleGroup.userData.lines = lines))

    rings.forEach((ring, href) => {
      ring.material.opacity += ((href === hot ? 0.9 : 0) - ring.material.opacity) * ease * 2
    })

    renderer.render(scene, camera)
    labels.forEach((el, href) => {
      if (dive > 0.16) return void (el.style.visibility = 'hidden')
      el.style.visibility = ''
      el.style.opacity = `${Math.max(0, 1 - dive * 6) * smooth(flight, 0.7, 1)}`
      const s = spots[href]
      spot.set(s.at[0], s.label, s.at[1]).project(camera)
      el.style.transform = `translate(-50%, -50%) translate(${((spot.x + 1) / 2) * width}px, ${((1 - spot.y) / 2) * height}px)`
    })
  }

  // Compile shaders in the background first (hidden tabs already pause animation frames).
  let gone = false
  void renderer.compileAsync(scene, camera).then(() => {
    if (gone) return
    renderer.setAnimationLoop(frame)
    onReady()
  }, onLost)

  return () => {
    gone = true
    sizes.disconnect()
    listeners.abort()
    delete document.body.dataset.flying
    places.forEach((p) => p.parts.forEach((el) => el.removeAttribute('data-open')))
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
