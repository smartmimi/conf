import { ZStack, PathShape, LinearGradient, Circle, Ellipse, HStack, VStack, Spacer } from 'scripting'

export const nightSky: LinearGradient = {
  colors: ['#101631', '#1C3352', '#18505B'], startPoint: 'top', endPoint: 'bottom',
}

// 每行是等距采样的山脊高度，远山高、近山低。
const ridges = [
  [65, 81, 61, 74, 49, 40, 58, 42, 63, 86, 73, 100, 69, 58, 77, 62, 90],
  [52, 40, 29, 48, 64, 53, 70, 45, 36, 27, 40, 49, 42, 60, 51, 39, 46],
  [38, 28, 37, 23, 18, 12, 21, 30, 24, 14, 20, 31, 26, 38, 45, 25, 35],
]
const shades = ['#397080', '#1F495F', '#102942'] as const

export function MoonScene({ small, large }: { small: boolean; large: boolean }) {
  const diameter = large ? 42 : small ? 24 : 16
  const height = large ? 39 : small ? 16 : 13
  return <ZStack clipped accessibilityHidden allowsHitTesting={false}>
    <VStack spacing={0} padding={{ top: large ? 62 : small ? 34 : 10, trailing: large ? 55 : small ? 18 : 0 }}>
      <HStack spacing={0}>
        <Spacer minLength={0} />
        <ZStack frame={{ width: diameter, height: diameter }}>
          {[1.25, 1.5, 1.8, 2.15, 2.55, 3].map(scale => <Circle fill="#FFDF9C" opacity={0.028} frame={{ width: diameter * scale, height: diameter * scale }} />)}
          <Circle fill={{ colors: ['#FFF9DD', '#F2C17C'], startPoint: 'top', endPoint: 'bottom' }} frame={{ width: diameter, height: diameter }} />
          <Ellipse fill="#FFF2CE" opacity={0.45} frame={{ width: diameter * 1.45, height: 1.3 }} offset={{ x: -diameter * 0.4, y: diameter * 0.32 }} />
        </ZStack>
        {!large && !small ? <Spacer minLength={0} /> : null}
      </HStack>
      <Spacer minLength={0} />
    </VStack>
    <PathShape fill="#FFF2CC" opacity={0.7} draw={(path, size) => {
      for (const [x, y, r] of [[0.19, 6, 0.6], [0.38, 13, 1], [0.43, 24, 0.6], [0.56, 7, 0.65], [0.6, 19, 0.8], [0.83, 6, 0.6], [0.97, 45, 0.8]]) {
        if (small && x < 0.6) continue
        path.addEllipse({ x: x * size.width, y, width: r * 2, height: r * 2 })
      }
    }} />
    <VStack spacing={0}>
      <Spacer minLength={0} />
      <ZStack frame={{ height }}>
        {ridges.map((row, i) => <PathShape fill={shades[i]} draw={(path, size) => {
          const step = size.width / (row.length - 1)
          path.move({ x: 0, y: height })
          row.forEach((v, j) => {
            const y = height * (1 - v / 100)
            if (!j) path.addLine({ x: 0, y })
            else path.addQuadCurve({ x: j * step, y }, { x: (j - 0.58) * step, y: y + (v - row[j - 1]) * height / 350 })
          })
          path.addLine({ x: size.width, y: height }).closeSubpath()
        }} />)}
        <Ellipse fill="#B1E9E3" opacity={0.22} frame={{ width: small ? 44 : 94, height: 1.4 }} offset={{ x: -32, y: 1 }} />
      </ZStack>
    </VStack>
  </ZStack>
}
