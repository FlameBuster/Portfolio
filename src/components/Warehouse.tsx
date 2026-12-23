import { At, Box, Scene } from './Scene'

const SIZE = 230
const THICK = 24
const GAP = 100
const layers = ['01 raw', '02 clean', '03 serve']
const bars = [34, 52, 46, 78]
const packets = [
  { x: 36, y: 186, delay: 0 },
  { x: 112, y: 206, delay: 1.1 },
  { x: 24, y: 96, delay: 2.1 },
]

// Hero: three warehouse layers with rows rising through them.
const Warehouse = () => (
  <Scene w={SIZE} d={SIZE} className="mx-auto flex h-[340px] w-full max-w-[460px] sm:h-[440px]" scale="scale-[.76] sm:scale-100">
    {layers.map((label, i) => (
      <At key={label} z={i * GAP} float={i * 1.4}>
        <Box w={SIZE} d={SIZE} h={THICK} tone={`slab-${i}`} label={label} />
        {i === layers.length - 1 &&
          bars.map((h, b) => (
            <At key={b} x={24 + b * 50} y={90} z={THICK}>
              <Box w={32} d={32} h={h} tone={b === bars.length - 1 ? 'bar-mint' : 'bar'} />
            </At>
          ))}
      </At>
    ))}
    {packets.map((p) => (
      <span key={p.delay} className="riser" style={{ left: p.x, top: p.y, animationDelay: `${p.delay}s` }} />
    ))}
  </Scene>
)

export default Warehouse
