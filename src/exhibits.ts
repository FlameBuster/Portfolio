import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { experience, roadmap, run, toolStages } from './content'
import { add, addLights, chrome, createFloor, createLogScreen, createRenderer, glass, LAV, lavGlow, metal, MINT, mintGlow } from './kit'

type Point = [number, number, number]
// `pins` are the spots where the page's own text labels attach, in the order the labels appear.
// Every group added directly to the world is a part visitors can hover, click and spin; `hover` hears which one.
// `bare` leaves out the floor and its reflection.
type Exhibit = { width: number; height: number; bare?: boolean; hover?: (part?: THREE.Object3D) => void; pins?: Point[]; tick?: (t: number, dt: number, step?: number) => void }

const amber = new THREE.MeshStandardMaterial({ color: 0xe08a3c, roughness: 0.55, emissive: 0x7a3a08, emissiveIntensity: 0.5 })
const slate = new THREE.MeshStandardMaterial({ color: 0x4a3570, metalness: 0.3, roughness: 0.5 })
const ink = new THREE.MeshStandardMaterial({ color: 0x1f1633, metalness: 0.2, roughness: 0.55 })
const violet = new THREE.MeshStandardMaterial({ color: 0x6a45a8, metalness: 0.3, roughness: 0.45 })
const panel = new THREE.MeshStandardMaterial({ color: 0x1a1029, roughness: 0.85 })
const rose = new THREE.MeshStandardMaterial({ color: 0x2a0d16, emissive: 0xff6b8f, emissiveIntensity: 0.9 })
const packet = new THREE.MeshBasicMaterial({ color: MINT, toneMapped: false })
const wire = new THREE.LineBasicMaterial({ color: LAV })

// --- parts used by more than one exhibit
const box = (w: number, h: number, d: number, r = 0.04) => new RoundedBoxGeometry(w, h, d, 2, r)
const cylinder = (top: number, bottom: number, h: number) => new THREE.CylinderGeometry(top, bottom, h, 40)
const ring = (r: number, tube: number) => new THREE.TorusGeometry(r, tube, 10, 56)
const group = (parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}

function drum(parent: THREE.Object3D, r: number, layers: number) {
  const h = r * 0.62
  for (let i = 0; i < layers; i++) {
    add(parent, cylinder(r, r, h), chrome, 0, h / 2 + i * h * 1.2)
    add(parent, ring(r * 0.97, r * 0.04), i === layers - 1 ? mintGlow : lavGlow, 0, h * 1.08 + i * h * 1.2).rotation.x = Math.PI / 2
  }
}

function gear(parent: THREE.Object3D, r: number, teeth: number, material: THREE.Material, x = 0, y = 0, z = 0) {
  const shape = new THREE.Shape()
  for (let i = 0; i < teeth * 4; i++) {
    const a = ((i + 0.5) / (teeth * 4)) * Math.PI * 2
    const reach = i % 4 < 2 ? r : r * 0.8
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * reach, Math.sin(a) * reach)
  }
  shape.holes.push(new THREE.Path().absarc(0, 0, r * 0.32, 0, Math.PI * 2, true))
  return add(parent, new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 24 }), material, x, y, z)
}

function clock(parent: THREE.Object3D, r: number) {
  add(parent, ring(r, r * 0.09), chrome)
  add(parent, new THREE.CircleGeometry(r, 48), metal)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    add(parent, new THREE.SphereGeometry(r * 0.045, 10, 8), i % 3 ? lavGlow : mintGlow, Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.8, 0.03)
  }
  const hand = (length: number, material: THREE.Material) => {
    const pivot = group(parent, 0, 0, 0.06)
    add(pivot, new THREE.BoxGeometry(r * 0.07, r * length, 0.03), material, 0, (r * length) / 2)
    return pivot
  }
  return { hour: hand(0.45, chrome), minute: hand(0.68, mintGlow) }
}

function bars(parent: THREE.Object3D, heights: number[], w: number) {
  const meshes = heights.map((_, i) => {
    const bar = add(parent, box(w, 1, w, 0.03), i === heights.length - 1 ? mintGlow : lavGlow, (i - (heights.length - 1) / 2) * w * 1.35)
    return bar
  })
  return (t: number) =>
    meshes.forEach((bar, i) => {
      const h = heights[i] * (0.85 + 0.15 * Math.sin(t * 1.4 + i * 0.9))
      bar.scale.y = h
      bar.position.y = h / 2
    })
}

// Cubes that ride a set of paths, one after another.
function traffic(parent: THREE.Object3D, paths: THREE.Curve<THREE.Vector3>[], each: number, size = 0.13) {
  const cubes = paths.flatMap((path) => Array.from({ length: each }, (_, i) => ({ path, i, mesh: add(parent, box(size, size, size, size / 5), packet) })))
  return (t: number) =>
    cubes.forEach(({ path, i, mesh }) => {
      const at = (t * 0.2 + i / each) % 1
      path.getPointAt(at, mesh.position)
      mesh.scale.setScalar(Math.max(0.001, Math.min(1, Math.min(at, 1 - at) * 8)))
      mesh.rotation.y = t + i
    })
}
// Flat text for the face of an object.
function print(parent: THREE.Object3D, text: string, w: number, h: number, color: string, x: number, y: number, z: number, size = 44) {
  const label = document.createElement('canvas')
  label.width = 320
  label.height = Math.round((320 * h) / w)
  const ink = label.getContext('2d')!
  ink.fillStyle = color
  ink.font = `600 ${size}px "Geist Mono Variable", ui-monospace, monospace`
  ink.textAlign = 'center'
  ink.textBaseline = 'middle'
  ink.fillText(text, 160, label.height / 2, 310)
  const map = new THREE.CanvasTexture(label)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  const mesh = add(parent, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }), x, y, z)
  return mesh
}

const curve = (...points: Point[]) => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))

// --- one builder per section
const builders = {
  // three sources → extract → transform → load → dashboard
  pipelines(world) {
    const sourceZ = [-1.7, 0, 1.7]
    const paths = sourceZ.map((z) => {
      const source = group(world, -4, 0, z)
      drum(source, 0.38, 2)
      return curve([-3.6, 0.3, z], [-2.9, 0.4, z * 0.8], [-2.3, 0.7, 0])
    })
    const extract = group(world, -1.8)
    add(extract, box(0.95, 1.9, 1), glass, 0, 0.97)
    for (let i = 0; i < 6; i++) {
      add(extract, box(0.8, 0.19, 0.84), metal, 0, 0.25 + i * 0.29)
      add(extract, new THREE.SphereGeometry(0.03, 8, 6), i % 2 ? lavGlow : mintGlow, -0.26, 0.25 + i * 0.29, 0.43)
    }
    const transform = group(world, 0.25, 1)
    const big = gear(transform, 0.72, 12, chrome, -0.2, 0.05, -0.1)
    const small = gear(transform, 0.42, 7, lavGlow, 0.72, -0.4, -0.1)
    add(world, box(1.9, 0.14, 0.9), metal, 0.45, 0.07)
    const load = group(world, 2.15)
    load.rotation.y = -0.25
    add(load, box(1.15, 1.5, 0.1), metal, 0, 0.8)
    const rows = Array.from({ length: 15 }, (_, i) => add(load, new THREE.BoxGeometry(0.28, 0.17, 0.04), i % 3 === 2 ? mintGlow : lavGlow, -0.33 + (i % 3) * 0.33, 1.35 - Math.floor(i / 3) * 0.26, 0.07))
    const board = group(world, 4)
    add(board, box(1.7, 0.1, 0.8), chrome, 0, 0.05)
    const chart = bars(group(board, 0, 0.1), [0.5, 0.8, 0.7, 1.1, 1.5], 0.24)
    const links = [curve([-1.3, 0.5, 0], [-0.8, 0.6, 0.3], [-0.4, 0.9, 0.3]), curve([1, 0.6, 0.3], [1.4, 0.8, 0.4], [1.75, 0.9, 0.2]), curve([2.7, 0.7, 0.2], [3, 0.5, 0.4], [3.3, 0.3, 0.2])]
    ;[...paths, ...links].forEach((p) => add(world, new THREE.TubeGeometry(p, 28, 0.13, 14), glass))
    const move = traffic(world, [...paths, ...links], 2)
    return {
      width: 5.5,
      height: 1.3,
      pins: [...sourceZ.map((z): Point => [-4, 0.12, z + 0.38]), [-1.8, 2.05, 0], [0.2, 2.05, 0], [2.4, 1.75, 0], [4, -0.75, 0.6]],
      tick(t) {
        big.rotation.z = t * 0.5
        small.rotation.z = -t * 0.5 * (12 / 7)
        rows.forEach((r, i) => (r.visible = (t * 5) % 24 > i))
        chart(t)
        move(t)
      },
    }
  },

  // a console printing the run beside the table it fills; `step` is the log line the replay has reached
  system(world) {
    const { material, print: printLog } = createLogScreen()
    const desk = group(world, -2.65, 0.25)
    desk.rotation.y = 0.22
    add(desk, box(3.5, 2.28, 0.14), metal, 0, 1.3)
    add(desk, new THREE.PlaneGeometry(3.34, 2.09), material, 0, 1.3, 0.076)
    add(desk, cylinder(0.07, 0.07, 0.4), chrome, 0, 0)
    add(world, cylinder(0.6, 0.7, 0.08), chrome, -2.65, 0.04)

    const table = group(world, 1.95, 1.45)
    table.rotation.set(-0.2, -0.12, 0)
    add(table, box(4.5, 2.6, 0.14), panel)
    const seal = add(table, box(4.62, 0.07, 0.2, 0.02), lavGlow, 0, -1.33)
    const columns = ['line_item', 'plan', 'spend', 'pace', 'status']
    columns.forEach((name, col) => print(table, name, 0.82, 0.24, '#c59bff', (col - 2) * 0.87, 1.07, 0.08))
    const line = (step: string) => run.log.findIndex((l) => l.step === step)
    const due = [line('extract'), line('plan'), line('extract'), line('score'), line('score')]
    const money = (n: number) => `₹${n.toLocaleString('en-IN')}`
    const tiles = run.rows.flatMap((r, row) => {
      const pace = r.spend / r.plan
      const [status, tone] = pace < 0.9 ? ['under', amber] : pace > 1.1 ? ['over', rose] : ['on track', mintGlow]
      return [r.id, money(r.plan), money(r.spend), `${(pace * 100).toFixed(1)}%`, status as string].map((text, col) => {
        const tile = group(table, (col - 2) * 0.87, 0.7 - row * 0.42)
        add(tile, box(0.82, 0.36, 0.14, 0.03), col === 4 ? (tone as THREE.Material) : slate)
        print(tile, text, 0.8, 0.34, col === 4 ? '#160b26' : '#f4ecff', 0, 0, 0.075, 50)
        return { tile, due: due[col], order: row, rise: 0 }
      })
    })
    let printed = -1
    return {
      width: 5,
      height: 2.7,
      tick(t, dt, step = Math.floor(t / 0.85) % (run.log.length + 4)) {
        const reached = Math.min(step, run.log.length - 1)
        if (reached !== printed) printLog((printed = reached) + 1)
        seal.material = reached >= line('load') ? mintGlow : lavGlow
        for (const item of tiles) {
          const target = reached >= item.due ? 1 : 0
          item.rise = dt ? item.rise + (target - item.rise) * (1 - Math.exp(-dt * (7 - item.order))) : target
          item.tile.visible = item.rise > 0.02
          item.tile.position.z = 0.13 + (1 - item.rise) * 1.4
          item.tile.scale.setScalar(0.5 + item.rise * 0.5)
        }
      },
    }
  },

  // one glass case per planned project, with a model of it inside
  next(world) {
    const wave: THREE.Mesh[] = []
    const fill: ((g: THREE.Group) => void)[] = [
      (g) => drum(g, 0.42, 3),
      (g) => [metal, lavGlow, chrome].forEach((m, i) => add(g, box(0.95 - i * 0.18, 0.16, 0.95 - i * 0.18), m, 0, 0.12 + i * 0.3)),
      (g) => {
        for (let i = 0; i < 25; i++) wave.push(add(g, new THREE.SphereGeometry(0.075, 14, 10), i % 5 === 2 ? mintGlow : lavGlow, ((i % 5) - 2) * 0.22, 0.4, (Math.floor(i / 5) - 2) * 0.22))
      },
      (g) => {
        add(g, cylinder(0.04, 0.05, 0.95), chrome, 0, 0.47)
        add(g, cylinder(0.26, 0.3, 0.07), metal, 0, 0.04)
        const beam = group(g, 0, 0.92)
        beam.name = 'beam'
        add(beam, box(1.02, 0.05, 0.07, 0.02), chrome)
        for (const side of [-1, 1]) {
          add(beam, cylinder(0.012, 0.012, 0.36), chrome, side * 0.46, -0.18)
          add(beam, cylinder(0.2, 0.13, 0.07), side > 0 ? mintGlow : lavGlow, side * 0.46, -0.38)
        }
      },
    ]
    const cases = roadmap.map((_, i) => {
      const c = group(world, (i - (roadmap.length - 1) / 2) * 2.05)
      const size = new THREE.BoxGeometry(1.3, 1.3, 1.3)
      add(c, size, glass, 0, 0.65)
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(size), wire)
      edges.position.y = 0.65
      c.add(edges)
      const model = group(c, 0, 0.1)
      fill[i % fill.length](model)
      return { c, model }
    })
    const beam = world.getObjectByName('beam')
    return {
      width: 4.5,
      height: 2,
      tick(t) {
        cases.forEach(({ c, model }, i) => {
          c.position.y = 0.22 + Math.sin(t * 1.1 + i * 1.3) * 0.1
          model.rotation.y = t * 0.45 + i
        })
        wave.forEach((s, i) => (s.position.y = 0.45 + Math.sin(t * 2.4 + (i % 5) * 0.8 + Math.floor(i / 5) * 0.5) * 0.2))
        if (beam) beam.rotation.z = Math.sin(t * 0.9) * 0.16
      },
    }
  },

  // one tower per stage: every tool is a slim brick that drops into place, under the stage's machine
  stack(world) {
    const BRICK = 0.36
    const bricks: { mesh: THREE.Group; y: number; delay: number }[] = []
    const faces = new Map<THREE.Object3D, THREE.Mesh>()
    const tops = toolStages.map((stage, i) => {
      const x = (i - (toolStages.length - 1) / 2) * 2.1
      print(world, `${stage.step} ${stage.name}`, 1.7, 0.34, '#efe5ff', x, 0.2, 0.4, 34)
      add(world, new THREE.BoxGeometry(1.6, 0.02, 0.02), i === toolStages.length - 1 ? mintGlow : lavGlow, x, 0.42, 0.4)
      stage.tools.forEach((tool, n) => {
        const mesh = group(world, x)
        faces.set(mesh, add(mesh, box(1.6, BRICK - 0.07, 0.8, 0.05), ink))
        print(mesh, tool, 1.5, 0.27, '#d9ccf0', 0, 0, 0.406, 30)
        bricks.push({ mesh, y: 0.5 + (n + 0.5) * BRICK, delay: i * 0.12 + n * 0.14 })
      })
      const top = group(world, x)
      bricks.push({ mesh: top, y: 0.5 + stage.tools.length * BRICK, delay: i * 0.12 + stage.tools.length * 0.14 })
      return top
    })
    add(tops[0], new THREE.CylinderGeometry(0.36, 0.07, 0.36, 40, 1, true), glass, 0, 0.42)
    add(tops[0], ring(0.36, 0.022), chrome, 0, 0.6).rotation.x = Math.PI / 2
    add(tops[0], cylinder(0.07, 0.07, 0.24), chrome, 0, 0.12)
    const drops = Array.from({ length: 3 }, () => add(tops[0], box(0.09, 0.09, 0.09, 0.02), packet))
    const big = gear(tops[1], 0.32, 10, chrome, -0.08, 0.34, -0.1)
    const small = gear(tops[1], 0.18, 6, mintGlow, 0.27, 0.68, -0.1)
    const hands = clock(group(tops[2], 0, 0.4), 0.35)
    drum(tops[3], 0.33, 3)
    const chart = bars(group(tops[4], 0, 0.02), [0.22, 0.4, 0.32, 0.6], 0.15)
    let age = 0
    return {
      width: 5.3,
      height: 3.4,
      bare: true,
      hover: (part) => faces.forEach((face, brick) => (face.material = brick === part ? violet : ink)),
      tick(t, dt) {
        age = dt ? age + dt : age || 99 // a still frame shows the finished towers
        for (const { mesh, y, delay } of bricks) {
          const fall = THREE.MathUtils.clamp((age - delay) / 0.55, 0, 1)
          mesh.visible = fall > 0
          mesh.position.y = y + (1 - fall) ** 3 * 2.2
        }
        drops.forEach((d, i) => {
          const at = (t * 0.45 + i / drops.length) % 1
          d.position.set(Math.sin(i * 2.4) * 0.2 * (1 - at), 0.95 - at * 0.6, Math.cos(i * 2.4) * 0.2 * (1 - at))
          d.scale.setScalar(Math.max(0.001, Math.min(1, (1 - at) * 4, at * 6)))
          d.rotation.set(t + i, t, 0)
        })
        big.rotation.z = t * 0.6
        small.rotation.z = -t * 0.6 * (10 / 6)
        hands.minute.rotation.z = -t * 0.9
        hands.hour.rotation.z = -t * 0.075 + 1
        chart(t)
      },
    }
  },

  // off the keyboard: basketball, badminton, the gym
  about(world) {
    const ball = group(world, -2, 0.75)
    add(ball, new THREE.SphereGeometry(0.75, 40, 28), amber)
    for (const [x, y] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) add(ball, ring(0.752, 0.018), metal).rotation.set(x, y, 0)

    const racket = group(world, 0.1, 0.1)
    racket.rotation.z = -0.3
    add(racket, cylinder(0.06, 0.07, 0.8), lavGlow, 0, 0.4)
    add(racket, cylinder(0.03, 0.03, 0.75), chrome, 0, 1.15)
    const head = group(racket, 0, 2.05)
    head.scale.set(0.85, 1.1, 1)
    add(head, ring(0.55, 0.04), chrome)
    for (let i = -4; i <= 4; i++) {
      const reach = Math.sqrt(0.55 ** 2 - (i * 0.12) ** 2) * 2
      add(head, new THREE.BoxGeometry(0.008, reach, 0.008), mintGlow, i * 0.12)
      add(head, new THREE.BoxGeometry(reach, 0.008, 0.008), mintGlow, 0, i * 0.12)
    }
    const shuttle = group(world, 1.3, 2)
    add(shuttle, new THREE.CylinderGeometry(0.26, 0.09, 0.4, 16, 1, true), glass, 0, 0.2)
    add(shuttle, ring(0.25, 0.012), chrome, 0, 0.38).rotation.x = Math.PI / 2
    add(shuttle, new THREE.SphereGeometry(0.1, 20, 14), mintGlow)

    const dumbbell = group(world, 2.35, 0.55, 0.3)
    dumbbell.rotation.y = 0.5
    add(dumbbell, cylinder(0.08, 0.08, 1.7), chrome).rotation.z = Math.PI / 2
    for (const side of [-1, 1]) {
      add(dumbbell, cylinder(0.55, 0.55, 0.2), metal, side * 0.55).rotation.z = Math.PI / 2
      add(dumbbell, cylinder(0.4, 0.4, 0.18), lavGlow, side * 0.75).rotation.z = Math.PI / 2
    }
    return {
      width: 3.4,
      height: 2.9,
      pins: [[-2, -0.35, 0.8], [0.2, -0.35, 0.8], [2.35, -0.35, 0.8]],
      tick(t) {
        const hop = Math.abs(Math.sin(t * 2.2))
        ball.position.y = 0.75 + hop * 0.9
        ball.rotation.set(t * 0.9, t * 0.4, 0)
        shuttle.position.set(1.3 + Math.sin(t * 1.3) * 0.3, 1.9 + Math.sin(t * 2.6) * 0.3, 0)
        shuttle.rotation.z = Math.cos(t * 1.3) * 0.5
        racket.rotation.z = -0.3 - Math.sin(t * 1.3) * 0.12
        dumbbell.rotation.x = Math.sin(t * 0.8) * 0.2
      },
    }
  },

  // one step per role, labelled by its start year, with a marker climbing them
  experience(world) {
    const steps = [...experience].reverse()
    const rise = (i: number) => 0.4 + i * 0.42
    const x = (i: number) => (i - (steps.length - 1) / 2) * 1.9
    steps.forEach((e, i) => {
      const step = group(world, x(i))
      add(step, box(1.84, rise(i), 1.6), e.current ? chrome : metal, 0, rise(i) / 2)
      add(step, new THREE.BoxGeometry(1.7, 0.03, 1.48), e.current ? mintGlow : lavGlow, 0, rise(i) + 0.01)
      print(step, e.when.match(/\d{4}/)?.[0] ?? '', 0.9, 0.3, '#fff', 0, rise(i) - 0.22, 0.81, 84)
    })
    const top = steps.length - 1
    const marker = add(world, new THREE.SphereGeometry(0.17, 28, 20), chrome)
    return {
      width: 4.4,
      height: 2.6,
      pins: steps.map((_, i): Point => [x(i), rise(i) + 0.75, 0]).reverse(),
      tick(t) {
        const at = (t * 0.7) % (steps.length + 1.5) // rests on the top step before starting again
        const from = Math.min(Math.floor(at), top)
        const to = Math.min(from + 1, top)
        const p = from === top ? 0 : THREE.MathUtils.smoothstep(at - from, 0.35, 1)
        marker.position.set(THREE.MathUtils.lerp(x(from), x(to), p), THREE.MathUtils.lerp(rise(from), rise(to), p) + 0.19 + Math.sin(p * Math.PI) * 0.3, 0.1)
      },
    }
  },

  // browser → server → database
  archive(world) {
    const page = group(world, -3.4)
    page.rotation.y = 0.3
    add(page, box(1.9, 1.3, 0.1), metal, 0, 0.75)
    add(page, new THREE.BoxGeometry(1.76, 0.16, 0.03), lavGlow, 0, 1.27, 0.06)
    ;[-0.78, -0.66, -0.54].forEach((x, i) => add(page, new THREE.SphereGeometry(0.035, 10, 8), i ? chrome : mintGlow, x, 1.27, 0.09))
    add(page, new THREE.BoxGeometry(0.72, 0.72, 0.03), chrome, -0.48, 0.72, 0.06)
    const lines = [0.98, 0.8, 0.62, 0.44].map((y, i) => add(page, new THREE.BoxGeometry(0.75, 0.08, 0.03), i ? lavGlow : mintGlow, 0.42, y, 0.06))
    const server = group(world, 0)
    add(server, box(1.3, 1.35, 1), glass, 0, 0.7)
    for (let i = 0; i < 4; i++) {
      add(server, box(1.12, 0.22, 0.84), metal, 0, 0.25 + i * 0.31)
      add(server, new THREE.SphereGeometry(0.035, 8, 6), i % 2 ? lavGlow : mintGlow, -0.42, 0.25 + i * 0.31, 0.43)
    }
    drum(group(world, 3.4), 0.62, 3)
    const links = [curve([-2.4, 0.5, 0.2], [-1.6, 0.35, 0.5], [-0.65, 0.5, 0.2]), curve([0.65, 0.5, 0.2], [1.7, 0.35, 0.5], [2.8, 0.5, 0.2])]
    links.forEach((p) => add(world, new THREE.TubeGeometry(p, 28, 0.13, 14), glass))
    const move = traffic(world, links, 3)
    return {
      width: 5.4,
      height: 1.6,
      pins: [[-3.4, 1.55, 0], [0, 1.55, 0], [3.4, 1.55, 0]],
      tick(t) {
        lines.forEach((l, i) => (l.scale.x = 0.75 + 0.25 * Math.sin(t * 1.5 + i)))
        move(t)
      },
    }
  },

  // an envelope with a letter coming out and data circling it
  contact(world) {
    const mail = group(world, 0, 0.6)
    add(mail, box(2.7, 1.7, 0.08), metal, 0, 0.85, -0.12)
    const triangle = (points: [number, number][], material: THREE.Material, z: number) => {
      const shape = new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b)))
      return add(mail, new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), material, 0, 0, z)
    }
    triangle([[-1.33, 0.02], [1.33, 0.02], [0, 1.0]], chrome, 0.1)
    triangle([[-1.33, 0.02], [0, 0.95], [-1.33, 1.68]], metal, 0.06)
    triangle([[1.33, 0.02], [1.33, 1.68], [0, 0.95]], metal, 0.06)
    triangle([[-1.33, 1.7], [1.33, 1.7], [0, 2.6]], chrome, -0.18)
    const letter = group(mail, 0, 1.1, -0.03)
    add(letter, box(2.2, 1.4, 0.04, 0.02), lavGlow)
    for (let i = 0; i < 3; i++) add(letter, new THREE.BoxGeometry(i === 2 ? 0.9 : 1.6, 0.07, 0.02), mintGlow, i === 2 ? -0.35 : 0, 0.45 - i * 0.2, 0.03)
    const orbit = group(world, 0, 1.6)
    orbit.rotation.set(0.35, 0, 0.18)
    add(orbit, ring(2.15, 0.014), lavGlow).rotation.x = Math.PI / 2
    const cubes = Array.from({ length: 8 }, () => add(orbit, box(0.17, 0.17, 0.17, 0.03), packet))
    return {
      width: 2.4,
      height: 3.5,
      tick(t) {
        mail.position.y = 0.55 + Math.sin(t * 1.2) * 0.12
        letter.position.y = 1.15 + (Math.sin(t * 0.9) + 1) * 0.3
        cubes.forEach((c, i) => {
          const a = t * 0.6 + (i / cubes.length) * Math.PI * 2
          c.position.set(Math.cos(a) * 2.15, 0, Math.sin(a) * 2.15)
          c.rotation.set(a, a, 0)
        })
      },
    }
  },
} satisfies Record<string, (world: THREE.Group) => Exhibit>

export type ExhibitName = keyof typeof builders

export { loadReflections } from './reflections'

type Stage = { draw: (now: number) => void; fail: () => void }

// One WebGL renderer serves every section and copies each frame onto that section's own 2D canvas,
// because browsers limit how many WebGL canvases a page may hold.
let shared: { renderer: THREE.WebGLRenderer; visible: Set<Stage>; all: Set<Stage> } | undefined
const mouse = { x: 0, y: 0 }

function getShared() {
  if (shared) return shared
  const renderer = createRenderer()
  renderer.autoClear = false
  const s = (shared = { renderer, visible: new Set<Stage>(), all: new Set<Stage>() })
  renderer.domElement.addEventListener('webglcontextlost', () => {
    renderer.setAnimationLoop(null)
    s.all.forEach((stage) => stage.fail())
  })
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    mouse.x = e.clientX / innerWidth - 0.5
    mouse.y = e.clientY / innerHeight - 0.5
  })
  return s
}

type Options = {
  still: boolean // draw a single frame
  row: boolean // face the camera, so evenly spaced objects line up with the columns of cards below
  labels: HTMLElement[]
}

// Draws `name` on `canvas` whenever it is on screen. Returns a cleanup.
export function mountExhibit(canvas: HTMLCanvasElement, name: ExhibitName, reflections: THREE.Texture, { still, row, labels }: Options, onReady: () => void, onFail: () => void) {
  const { renderer, visible, all } = getShared()
  const paper = canvas.getContext('2d')!
  const scene = new THREE.Scene()
  scene.environment = reflections
  scene.environmentIntensity = 0.45
  const world = new THREE.Group()
  scene.add(world)
  const exhibit: Exhibit = builders[name](world)
  addLights(scene, 3.5) // further forward than in the hero, or it glares on upright panels
  const floor = createFloor(exhibit.width * 1.5)
  if (!exhibit.bare) scene.add(floor)

  // Wrap each part so it can grow and spin about its own centre without disturbing its animation.
  const parts = world.children
    .filter((child) => child instanceof THREE.Group)
    .map((child) => {
      const { x, z } = child.position
      const pivot = group(world, x, 0, z)
      group(pivot, -x, 0, -z).add(child)
      return { child, pivot, z, hover: 0, spin: 0, spinTo: 0 }
    })
  const pointer = new THREE.Vector2()
  const ray = new THREE.Raycaster()
  let over = false
  let hot: (typeof parts)[number] | undefined
  let drag: { x: number; moved: number } | undefined
  let dragTurn = 0
  const listeners = new AbortController()
  const on = { signal: listeners.signal }
  const track = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
    over = true
    if (!drag) return
    dragTurn = THREE.MathUtils.clamp(dragTurn - ((e.clientX - drag.x) / r.width) * 3, -limit, limit)
    drag.moved += Math.abs(e.clientX - drag.x)
    drag.x = e.clientX
  }
  const release = () => {
    if (drag && drag.moved < 6 && hot) hot.spinTo += Math.PI * 2
    drag = undefined
    dragTurn = 0 // springs back to face the reader
  }
  if (!still) {
    canvas.style.touchAction = 'pan-y'
    canvas.addEventListener('pointermove', track, on)
    canvas.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button) return
        track(e)
        point()
        drag = { x: e.clientX, moved: 0 }
        canvas.setPointerCapture(e.pointerId)
        canvas.style.cursor = 'grabbing'
      },
      on,
    )
    canvas.addEventListener('pointerup', release, on)
    canvas.addEventListener('pointercancel', release, on)
    canvas.addEventListener('pointerleave', () => (over = false), on)
  }
  // Finds the part under the pointer.
  const point = () => {
    ray.setFromCamera(pointer, camera)
    let hit = over ? (ray.intersectObjects(parts.map((p) => p.pivot))[0]?.object ?? null) : null
    while (hit && !parts.some((p) => p.pivot === hit)) hit = hit.parent
    const next = parts.find((p) => p.pivot === hit)
    if (next !== hot) exhibit.hover?.(next?.child)
    hot = next
    canvas.style.cursor = hot ? 'pointer' : 'grab'
  }
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 80)
  const look = new THREE.Vector3(0, exhibit.height * 0.42, 0)
  const view = { turn: 0, tilt: 0, drag: 0 }
  const limit = row || name === 'experience' ? 0.18 : 1
  const swing = row ? 0.1 : name === 'experience' ? 0.05 : exhibit.pins || name === 'system' ? 0.3 : 0.7
  const pin = new THREE.Vector3()
  let time = 8 // start mid-story, so a still frame has something to show
  let last = 0
  let gone = false

  const draw = (now: number) => {
    const dt = last ? Math.min(now - last, 50) / 1000 : 0
    last = now
    time += dt
    const ratio = Math.min(devicePixelRatio, 1.5)
    const w = Math.round(canvas.clientWidth * ratio)
    const h = Math.round(canvas.clientHeight * ratio)
    if (!w || !h) return
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    // the shared buffer only ever grows, so sections of different sizes don't reallocate it every frame
    const buffer = renderer.domElement
    if (buffer.width < w || buffer.height < h) renderer.setSize(Math.max(buffer.width, w), Math.max(buffer.height, h), false)
    renderer.setViewport(0, 0, w, h)

    const ease = 1 - Math.exp(-dt * 4)
    view.turn += (mouse.x * swing - view.turn) * ease
    view.tilt += (mouse.y * 0.2 - view.tilt) * ease
    view.drag += (dragTurn - view.drag) * (1 - Math.exp(-dt * 7))
    camera.aspect = w / h
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const wide = exhibit.width / (half * camera.aspect)
    const reach = row ? wide : Math.max(wide, (exhibit.height * 0.72) / half) * 0.98 + 0.4
    if (row) look.y = reach * half * 0.6 // floor sits near the bottom edge, on top of the cards
    const turn = (row ? 0 : name === 'system' || name === 'experience' ? -0.12 : -0.32) + view.turn + view.drag + Math.sin(time * 0.25) * (row ? 0.02 : 0.06)
    const pitch = (row ? 0.2 : name === 'system' ? 0.14 : 0.32) + view.tilt
    camera.position.set(Math.sin(turn) * Math.cos(pitch), Math.sin(pitch), Math.cos(turn) * Math.cos(pitch)).multiplyScalar(reach).add(look)
    camera.lookAt(look)
    camera.updateProjectionMatrix()
    if (!drag && (over || hot)) point()
    for (const p of parts) {
      p.hover += ((p === hot ? 1 : 0) - p.hover) * (1 - Math.exp(-dt * 12))
      p.spin += (p.spinTo - p.spin) * (1 - Math.exp(-dt * 4))
      p.pivot.scale.setScalar(1 + p.hover * 0.05)
      p.pivot.position.set(p.pivot.position.x, Math.sin(Math.min(1, (p.spinTo - p.spin) / (Math.PI * 2)) * Math.PI) * 0.18, p.z + p.hover * 0.16)
      p.pivot.rotation.y = p.spin
    }
    exhibit.tick?.(time, dt, canvas.dataset.step ? Number(canvas.dataset.step) : undefined)
    exhibit.pins?.forEach((point, i) => {
      if (!labels[i]) return
      pin.set(...point).project(camera)
      labels[i].style.transform = `translate(-50%, -100%) translate(${((pin.x + 1) / 2) * canvas.clientWidth}px, ${((1 - pin.y) / 2) * canvas.clientHeight}px)`
    })

    // first the world upside down, then the glossy floor and the real world over it: a cheap reflection
    renderer.clear()
    if (!exhibit.bare) {
      floor.visible = false
      world.scale.y = -1
      renderer.render(scene, camera)
      renderer.clearDepth()
      floor.visible = true
      world.scale.y = 1
    }
    renderer.render(scene, camera)
    paper.clearRect(0, 0, w, h)
    paper.drawImage(buffer, 0, buffer.height - h, w, h, 0, 0, w, h)
  }

  const stage: Stage = { draw, fail: onFail }
  all.add(stage)
  const loop = () => renderer.setAnimationLoop(visible.size ? (now: number) => visible.forEach((s) => s.draw(now)) : null)
  const seen = new IntersectionObserver(([entry]) => {
    last = 0
    if (entry.isIntersecting) visible.add(stage)
    else visible.delete(stage)
    loop()
  })
  const sizes = new ResizeObserver(() => draw(0))
  void renderer.compileAsync(scene, camera).then(() => {
    if (gone) return
    if (still) sizes.observe(canvas)
    else seen.observe(canvas)
    onReady()
  }, onFail)

  return () => {
    gone = true
    listeners.abort()
    seen.disconnect()
    sizes.disconnect()
    visible.delete(stage)
    all.delete(stage)
    loop()
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) o.geometry.dispose()
      if (o instanceof THREE.Light) o.dispose()
    })
  }
}
