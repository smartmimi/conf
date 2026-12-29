import { VStack, HStack, ZStack, Ellipse, LinearGradient, Circle, Capsule, Text, Image, Spacer, Divider, Widget, Rectangle } from 'scripting'
import { upcoming, upcomingTerms, todayInfo, elapsedPeriods, Festival } from './model'

import { MoonScene, nightSky } from './moon-scene'
import Landscape, { landscapes } from './landscape'
import { Theme, themeStyle } from './themes'

const meadow: LinearGradient = {
  colors: ['#F6FCE6', '#E8F5D7', '#CCECB4'], startPoint: 'top', endPoint: 'bottom',
}

function Flower({ size, pink = false }: { size: number; pink?: boolean }) {
  return <ZStack frame={{ width: size, height: size }}>
    {[0, 72, 144, 216, 288].map(angle => {
      const rad = angle * Math.PI / 180
      return <Ellipse fill={pink ? '#F58FA8' : '#FFFEF6'} frame={{ width: size * 0.36, height: size * 0.53 }} rotationEffect={angle}
        offset={{ x: Math.sin(rad) * size * 0.24, y: -Math.cos(rad) * size * 0.24 }} />
    })}
    <Circle fill="#FFD166" frame={{ width: size * 0.34, height: size * 0.34 }} />
  </ZStack>
}

function Grass() {
  return <ZStack frame={{ width: 12, height: 9 }}>
    {[-1, 0, 1].map(i => <Ellipse fill={i ? '#54A665' : '#75BB53'} frame={{ width: 3, height: i ? 7 : 10 }} rotationEffect={i * 44} offset={{ x: i * 3, y: i ? 2 : 0 }} />)}
  </ZStack>
}

// 草坡贴底，花叶只占用下边距。
function Garden({ small, large }: { small: boolean; large: boolean }) {
  const height = large ? 22 : 14
  return <VStack spacing={0} clipped allowsHitTesting={false} accessibilityHidden>
    <Spacer minLength={0} />
    <ZStack frame={{ height }}>
      <Ellipse fill="#B2DF88" frame={{ height: height * 2 }} offset={{ x: small ? -38 : -84, y: height * 0.55 }} />
      <Ellipse fill="#98D477" frame={{ height: height * 1.7 }} offset={{ x: small ? 35 : 76, y: height * 0.55 }} />
      <HStack spacing={4} padding={{ horizontal: 19 }} offset={{ x: 0, y: small || large ? 0 : -2 }}>
        <Grass /><Flower size={large ? 17 : 13} />
        <Spacer minLength={0} />
        {!small ? <Flower size={10} pink /> : null}
        <Grass />
        <Spacer minLength={0} />
        {large ? <Flower size={12} /> : null}
        <Flower size={large ? 19 : 14} pink /><Grass />
      </HStack>
    </ZStack>
  </VStack>
}

// 各主题共用原版结构，尺寸、间距、信息位置保持一致。
export default function TimeCard({ theme = 'auto', family = Widget.family }: { theme?: Theme; family?: string }) {
if (theme === 'landscape-auto') return <Landscape index="auto" family={family} />
const landscapeIndex = landscapes.indexOf(theme)
if (landscapeIndex >= 0) return <Landscape index={landscapeIndex} family={family} />
const auto = theme === 'auto'
const tech = theme === 'tech'
const cute = theme === 'cute'
const moon = theme === 'moon'
const accent = tech ? '#087F52' : cute ? '#BD3C65' : themeStyle(theme, '#B85436', '#FFAC8C', '#FFDB99')
const todayAccent = tech ? '#CC3E48' : cute ? '#AD224D' : themeStyle(theme, '#C52D27', '#FF8078', '#FFE7B8')
const muted = tech ? '#52758B' : cute ? '#49684D' : themeStyle(theme, '#79756E', '#AAA59E', '#C1D6E5')
const ink = tech ? '#203E58' : cute ? '#31583D' : themeStyle(theme, '#302E2A', '#F3EEE7', '#F5F7FC')
const paper = tech ? '#EDF8FF' : cute ? meadow : themeStyle(theme, '#FAF7F1', '#211F1D', nightSky)
const solarColor = tech ? '#B58208' : cute ? '#389956' : themeStyle(theme, '#658570', '#A2C5AC', '#84E3CC')
const thirdColor = tech ? '#DC4B56' : cute ? '#E9A51B' : themeStyle(theme, '#68849B', '#A1BED5', '#C6B5FF')
const track = tech ? '#CEE4F2' : cute ? '#BCDCA9' : themeStyle(theme, '#E6E0D7', '#403C37', '#45617B')

// 高亮灯色用于装饰，正文使用较深的绿色，保证明亮背景上的可读性。
const ledColors = ['#24C77A', '#F2C230', '#F05A63'] as const
const wireColors = ['#AEDBC8', '#E4D69E', '#E8BDC5'] as const
// 边缘电路不参与内容布局；亮色短线表示静态电流脉冲。
function CircuitTraces() {
  return <ZStack frame={{ width: 108, height: 10 }}>
    {[0, 1, 2].map(index => {
      const x = -8 + index * 17
      const y = -3 + index * 3
      return <ZStack>
        <Capsule fill={wireColors[index]} frame={{ width: 46 + index * 12, height: 0.8 }} offset={{ x: x - 20, y }} />
        <Capsule fill={wireColors[index]} frame={{ width: 5, height: 0.8 }} rotationEffect={-45} offset={{ x: x + 4 + index * 6, y: y - 1.7 }} />
        <Capsule fill={wireColors[index]} frame={{ width: 15, height: 0.8 }} offset={{ x: x + 13 + index * 6, y: y - 3.4 }} />
        <Circle fill={ledColors[index]} opacity={0.18} frame={{ width: 7, height: 7 }} offset={{ x: x + 22 + index * 6, y: y - 3.4 }} />
        <Circle fill={ledColors[index]} frame={{ width: 3, height: 3 }} shadow={{ color: ledColors[index], radius: 1.5 }} offset={{ x: x + 22 + index * 6, y: y - 3.4 }} />
        <Capsule fill={ledColors[index]} shadow={{ color: ledColors[index], radius: 1 }} frame={{ width: 7, height: 1.2 }} offset={{ x: x - 26 + index * 6, y }} />
      </ZStack>
    })}
  </ZStack>
}
function CircuitBackground() {
  return <VStack spacing={0} padding={{ horizontal: 16, vertical: 4 }} allowsHitTesting={false} accessibilityHidden>
    <HStack><CircuitTraces /><Spacer minLength={0} /></HStack>
    <Spacer minLength={0} />
    <HStack><Spacer minLength={0} /><CircuitTraces /></HStack>
  </VStack>
}

function Countdown({ item, small = false, centered = false }: { item: Festival; small?: boolean; centered?: boolean }) {
  return <VStack alignment={centered ? 'center' : 'leading'} spacing={2} frame={{ maxWidth: Infinity, alignment: centered ? 'center' : 'leading' }}>
    <HStack spacing={5} foregroundStyle={item.days === 0 ? todayAccent : accent}>
      {auto && item.days !== 0 ? <ZStack>
        <Image systemName="calendar" font={12} foregroundStyle={{ light: '#B85436', dark: 'clear' }} />
        <Image systemName="sparkle" font={12} foregroundStyle={{ light: 'clear', dark: '#FFDB99' }} />
      </ZStack> : <Image systemName={item.days === 0 ? 'sparkles' : moon ? 'sparkle' : cute ? 'heart.fill' : tech ? 'bolt.fill' : 'calendar'} font={12} foregroundStyle={tech ? '#D5A00C' : undefined} />} 
      <Text font={13} fontWeight="semibold">{item.days === 0 ? `今日${item.name}` : `距${item.name}`}</Text>
    </HStack>
    <HStack alignment="firstTextBaseline" spacing={3}>
      <Text font={small ? 46 : centered ? 38 : 48} fontDesign="rounded" fontWeight="bold" monospacedDigit foregroundStyle={item.days === 0 ? todayAccent : accent} widgetAccentable lineLimit={1} minScaleFactor={0.6}>{item.days === 0 ? '今天' : String(item.days)}</Text>
      {item.days > 0 ? <Text font={11} foregroundStyle={muted}>天</Text> : null}
    </HStack>
    <Text font={10} monospacedDigit foregroundStyle={muted}>{item.date.replace(/-/g, '.')}</Text>
  </VStack>
}
function FestivalRow({ item, large = false }: { item: Festival; large?: boolean }) {
  return <HStack spacing={8} frame={{ maxWidth: Infinity }}>
    <Text font={large ? 14 : 12} fontWeight={item.days === 0 ? 'bold' : 'medium'} foregroundStyle={item.days === 0 ? todayAccent : ink}>{item.name}</Text>
    <Text font={10} monospacedDigit foregroundStyle={muted}>{item.date.slice(5).replace('-', '.')}</Text>
    <Spacer minLength={0} />
    <HStack alignment="firstTextBaseline" spacing={2}>
      <Text font={large ? 19 : 17} fontWeight={item.days === 0 ? 'bold' : 'semibold'} foregroundStyle={item.days === 0 ? todayAccent : ink} fontDesign="rounded" monospacedDigit>{item.days === 0 ? '今天' : String(item.days)}</Text>
      {item.days > 0 ? <Text font={9} foregroundStyle={muted}>天</Text> : null}
    </HStack>
  </HStack>
}
function DateRow({ items, solar = false }: { items: Festival[]; solar?: boolean }) {
  const color = solar ? (tech ? '#28766B' : solarColor) : accent
  return <HStack spacing={2} frame={{ maxWidth: Infinity }}>
    {items.map(item => <VStack alignment="center" spacing={3} frame={{ minWidth: 0, maxWidth: Infinity }}>
      <Text font={11.5} fontWeight="semibold" foregroundStyle={item.days === 0 ? todayAccent : ink} lineLimit={1} minScaleFactor={0.8}>{item.name}</Text>
      <Text font={9} monospacedDigit foregroundStyle={muted} lineLimit={1} minScaleFactor={0.8}>{item.date.slice(5).replace('-', '/')}</Text>
      <HStack alignment="firstTextBaseline" spacing={1} foregroundStyle={item.days === 0 ? todayAccent : color}>
        <Text font={11} fontWeight="semibold" monospacedDigit lineLimit={1} minScaleFactor={0.75}>{item.days === 0 ? '今天' : String(item.days)}</Text>
        {item.days > 0 ? <Text font={8}>天</Text> : null}
      </HStack>
    </VStack>)}
  </HStack>
}
function TimeProgress({ now }: { now: Date }) {
  const colors = tech ? ledColors : cute ? [solarColor, '#EA668A', thirdColor] as const : [
    themeStyle(theme, '#B85436', '#FFAC8C', '#84E3CC'),
    themeStyle(theme, '#658570', '#A2C5AC', '#FFDB99'), thirdColor,
  ] as const
  return <VStack spacing={5}>
    {elapsedPeriods(now).map((period, index) => {
      const elapsed = Math.max(0, Math.min(1, period.progress))
      // 从左下方的零刻度，顺时针扫过 270° 到右下方的满刻度。
      const degrees = 135 + elapsed * 270
      const radians = degrees * Math.PI / 180
      return <HStack spacing={3}>
        <ZStack frame={{ width: 36, height: 32 }}>
          <Circle trim={{ from: 0, to: 0.75 }} stroke={{ shapeStyle: track, strokeStyle: { lineWidth: 2.5, lineCap: 'round' } }} frame={{ width: 30, height: 30 }} rotationEffect={135} />
          <Circle trim={{ from: 0, to: elapsed * 0.75 }} stroke={{ shapeStyle: colors[index], strokeStyle: { lineWidth: 2.5, lineCap: 'round' } }} frame={{ width: 30, height: 30 }} rotationEffect={135} />
          {Array.from({ length: 9 }, (_, tick) => {
            const angle = 135 + tick * 270 / 8
            const rad = angle * Math.PI / 180
            return <Capsule fill={muted} frame={{ width: tick % 2 === 0 ? 3 : 2, height: 0.7 }} rotationEffect={angle} offset={{ x: Math.cos(rad) * 11, y: Math.sin(rad) * 11 }} />
          })}
          <Capsule fill={colors[index]} frame={{ width: 10, height: 1.4 }} rotationEffect={degrees} offset={{ x: Math.cos(radians) * 4, y: Math.sin(radians) * 4 }} />
          <Circle fill={colors[index]} frame={{ width: 3.5, height: 3.5 }} />
          <Text font={7} fontWeight="semibold" monospacedDigit offset={{ x: 0, y: 11 }}>{`${Math.floor(elapsed * 100)}%`}</Text>
        </ZStack>
        <Text font={9} foregroundStyle={muted}>{period.label.replace('本', '')}</Text>
      </HStack>
    })}
  </VStack>
}
  const now = new Date()
  const info = todayInfo(now)
  const items = upcoming(now)
  const first = items[0]
  const small = family === 'systemSmall'
  const large = family === 'systemLarge' || family === 'systemExtraLarge'
  if (!first) return <Text widgetBackground={paper}>暂无待到来的节日</Text>
  const content = <VStack alignment="leading" spacing={large ? 12 : cute && !small ? 6 : 9} padding={cute && !small && !large ? { horizontal: 14, top: 12, bottom: 18 } : 14} frame={{ maxWidth: Infinity, maxHeight: Infinity }} foregroundStyle={ink} widgetBackground={moon || auto ? undefined : paper} overlay={tech ? <CircuitBackground /> : cute ? <Garden small={small} large={large} /> : undefined}>
    <HStack spacing={4}>
      <Text font={11} fontWeight="semibold">{info.date}</Text>
      <Text font={10} foregroundStyle={muted}>{info.week}</Text>
      <Spacer minLength={0} />
      {!small ? <Text font={10} foregroundStyle={muted}>{info.year}  {info.lunar}</Text> : null}
      {small && !moon ? <Image systemName={cute ? 'hare.fill' : tech ? 'cpu' : 'hourglass'} font={10} foregroundStyle={auto ? { light: '#B85436', dark: 'clear' } : accent} /> : null}
    </HStack>
    {small ? <VStack alignment="leading" spacing={6}>
      <Countdown item={first} small />
      <Text font={10} foregroundStyle={muted} lineLimit={1} minScaleFactor={0.8}>{info.lunar} · {info.term || info.astro}</Text>
    </VStack> : large ? <VStack alignment="leading" spacing={10}>
      <Countdown item={first} />
      <Divider />
      {items.slice(1, 6).map(item => <FestivalRow item={item} large />)}
    </VStack> : <HStack alignment="center" spacing={8}>
      <VStack alignment="center" spacing={7} frame={{ width: 76 }}>
        <Countdown item={first} centered />
        <Text font={9} foregroundStyle={muted} lineLimit={1} minScaleFactor={0.7}>{info.term || info.astro} · 好日可期</Text>
      </VStack>
      <Divider />
      <HStack alignment="center" spacing={8} frame={{ maxWidth: Infinity }}>
        <VStack spacing={8} frame={{ maxWidth: Infinity }}>
          <DateRow items={items.slice(1, 5)} />
          <Divider />
          <DateRow items={upcomingTerms(now)} solar />
        </VStack>
        <TimeProgress now={now} />
      </HStack>
    </HStack>}
  </VStack>
  return moon || auto ? <ZStack widgetBackground={paper}>
    <ZStack mask={auto ? <Rectangle fill={{ light: 'clear', dark: 'white' }} /> : undefined}>
      <MoonScene small={small} large={large} />
    </ZStack>
    {content}
  </ZStack> : content
}
