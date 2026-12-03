import { VStack, HStack, ZStack, Circle, Capsule, Text, Image, Spacer, Widget } from 'scripting'
import { upcoming, upcomingTerms, todayInfo, elapsedPeriods, Festival } from './model'

// 以 SwiftUI 的堆叠、圆形和胶囊形状构建装饰，所有日期仍来自原模型。
export default function ThemedCard({ theme }: { theme: 'tech' | 'cute' }) {
  const cute = theme === 'cute'
  const small = Widget.family === 'systemSmall'
  const large = Widget.family === 'systemLarge' || Widget.family === 'systemExtraLarge'
  const now = new Date()
  const info = todayInfo(now)
  const items = upcoming(now)
  const first = items[0]
  const accent = cute ? '#B54877' : '#67E8F9'
  const ink = cute ? '#633D57' : '#E3F5FF'
  const muted = cute ? '#98748A' : '#91AFC8'
  const panel = cute ? '#FFF8FC' : '#13283F'
  const paper = cute ? '#FCEAF2' : '#091525'

  function Mascot() {
    return <ZStack frame={{ width: 44, height: 42 }}>
      <Capsule fill="#FFFFFF" frame={{ width: 11, height: 24 }} rotationEffect={-15} offset={{ x: -10, y: -12 }} />
      <Capsule fill="#FFFFFF" frame={{ width: 11, height: 24 }} rotationEffect={15} offset={{ x: 10, y: -12 }} />
      <Circle fill="#FFFFFF" frame={{ width: 37, height: 31 }} offset={{ x: 0, y: 5 }} />
      <Circle fill={ink} frame={{ width: 3, height: 4 }} offset={{ x: -7, y: 3 }} />
      <Circle fill={ink} frame={{ width: 3, height: 4 }} offset={{ x: 7, y: 3 }} />
      <Circle fill="#F6B3CC" frame={{ width: 7, height: 4 }} offset={{ x: -12, y: 9 }} />
      <Circle fill="#F6B3CC" frame={{ width: 7, height: 4 }} offset={{ x: 12, y: 9 }} />
      <Text font={9} foregroundStyle={accent} offset={{ x: 0, y: 9 }}>ω</Text>
    </ZStack>
  }
  function Hero() {
    return <VStack alignment="leading" spacing={2} frame={{ maxWidth: Infinity, alignment: 'leading' }}>
      <HStack spacing={4} foregroundStyle={accent}>
        <Image systemName={cute ? 'heart.fill' : 'scope'} font={10} />
        <Text font={11} fontWeight="semibold" lineLimit={1}>{first.days === 0 ? `今日${first.name}` : `距${first.name}`}</Text>
      </HStack>
      <HStack alignment="firstTextBaseline" spacing={3}>
        <Text font={small ? 40 : 46} fontDesign={cute ? 'rounded' : 'monospaced'} fontWeight="bold" monospacedDigit foregroundStyle={accent} lineLimit={1} minScaleFactor={0.6} widgetAccentable>{first.days === 0 ? '今天' : String(first.days)}</Text>
        {first.days > 0 ? <Text font={10} foregroundStyle={muted}>天</Text> : null}
      </HStack>
      <Text font={9} monospacedDigit foregroundStyle={muted}>{first.date.replace(/-/g, '.')}</Text>
    </VStack>
  }
  function Row({ item }: { item: Festival }) {
    return <HStack spacing={5}>
      <Image systemName={cute ? 'star.fill' : 'smallcircle.filled.circle'} font={8} foregroundStyle={accent} />
      <Text font={large ? 12 : 10} lineLimit={1}>{item.name}</Text>
      <Spacer minLength={0} />
      <Text font={large ? 10 : 8} monospacedDigit foregroundStyle={muted}>{item.date.slice(5).replace('-', '.')}</Text>
      <Text font={large ? 13 : 11} fontWeight="semibold" fontDesign={cute ? 'rounded' : 'monospaced'} foregroundStyle={accent} monospacedDigit lineLimit={1}>{item.days === 0 ? '今天' : `${item.days}天`}</Text>
    </HStack>
  }
  function Progress() {
    return <HStack spacing={8}>
      {elapsedPeriods(now).map(period => <HStack spacing={3} frame={{ maxWidth: Infinity }}>
        <ZStack frame={{ width: 17, height: 17 }}>
          <Circle stroke={{ shapeStyle: cute ? '#EECFDB' : '#29465F', strokeStyle: { lineWidth: 2 } }} />
          <Circle trim={{ from: 0, to: Math.max(0, Math.min(1, period.progress)) }} stroke={{ shapeStyle: accent, strokeStyle: { lineWidth: 2, lineCap: 'round' } }} rotationEffect={-90} />
        </ZStack>
        <Text font={9} foregroundStyle={muted} monospacedDigit>{`${period.label.replace('本', '')} ${Math.floor(period.progress * 100)}%`}</Text>
      </HStack>)}
    </HStack>
  }
  if (!first) return <Text widgetBackground={paper}>暂无待到来的节日</Text>
  return <VStack alignment="leading" spacing={large ? 12 : 7} padding={14} foregroundStyle={ink} widgetBackground={paper} frame={{ maxWidth: Infinity, maxHeight: Infinity }}>
    <HStack spacing={4}>
      <Image systemName={cute ? 'sparkles' : 'waveform.path'} foregroundStyle={accent} font={10} />
      <Text font={10} fontWeight="semibold" monospacedDigit>{info.date}</Text>
      <Spacer minLength={0} />
      <Text font={9} foregroundStyle={muted}>{info.week}</Text>
    </HStack>
    {small ? <ZStack alignment="trailing">
      <Hero />
      {cute ? <VStack><Mascot /><Spacer minLength={25} /></VStack> : <Image systemName="cpu" font={30} foregroundStyle="#29465F" />}
    </ZStack> : <HStack alignment="center" spacing={12}>
      <VStack alignment="leading" spacing={5} frame={{ width: large ? 135 : 105 }}>
        <Hero />
        <HStack spacing={3}>
          {cute ? <Image systemName="hare.fill" font={12} foregroundStyle={accent} /> : null}
          <Text font={8} foregroundStyle={muted}>{cute ? '好日子正在靠近 ♡' : 'TIME / COUNTDOWN'}</Text>
        </HStack>
      </VStack>
      {large ? <VStack spacing={8} frame={{ maxWidth: Infinity }}>
        {cute ? <Mascot /> : <Image systemName="cpu" font={35} foregroundStyle={accent} />}
        <Text font={9} foregroundStyle={muted}>{cute ? '每天都有小期待' : '每一秒 · 向未来'}</Text>
      </VStack> : <VStack spacing={7} padding={8} background={panel} clipShape={{ type: 'rect', cornerRadius: cute ? 14 : 8 }} frame={{ maxWidth: Infinity }}>
        {items.slice(1, 5).map(item => <Row item={item} />)}
      </VStack>}
    </HStack>}
    {large ? <VStack spacing={10} padding={12} background={panel} clipShape={{ type: 'rect', cornerRadius: cute ? 18 : 10 }}>
      {items.slice(1, 6).map(item => <Row item={item} />)}
    </VStack> : null}
    {!small ? <Progress /> : null}
    <HStack spacing={3}>
      <Text font={9} foregroundStyle={muted} lineLimit={1} minScaleFactor={0.7}>{info.lunar} · {info.term || info.astro}</Text>
      {!small ? <Spacer minLength={0} /> : null}
      {!small ? <Text font={8} foregroundStyle={accent} lineLimit={1}>{upcomingTerms(now)[0]?.name} {upcomingTerms(now)[0]?.days}天</Text> : null}
    </HStack>
  </VStack>
}
