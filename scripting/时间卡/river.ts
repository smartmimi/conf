import type { Festival } from './model'

export function mergeDates(festivals: Festival[], terms: Festival[]) {
  const days = new Map<number, { days: number; date: string; holiday?: string; term?: string }>()
  for (const kind of ['holiday', 'term'] as const) {
    for (const item of kind === 'term' ? terms : festivals) {
      const entry = days.get(item.days) ?? { days: item.days, date: item.date }
      entry[kind] = item.name
      days.set(item.days, entry)
    }
  }
  return [...days.values()].sort((a,b) => a.days - b.days).slice(0, 8)
}

// 画岸线和定位节点使用同一条折线，距离按中心线逐段累计。
function course() {
  const points = [{ x: 23, y: 117, length: 0 }]
  for (const [a,b,c,d,e,f] of [
    [60,112,91,115,126,119], [166,124,201,121,239,116],
    [274,112,308,116,337,118],
  ]) {
    const start = points[points.length - 1]
    for (let i = 1; i <= 40; i++) {
      const t = i / 40, u = 1 - t
      const x = u**3*start.x + 3*u*u*t*a + 3*u*t*t*c + t**3*e
      const y = u**3*start.y + 3*u*u*t*b + 3*u*t*t*d + t**3*f
      const prev = points[points.length - 1]
      points.push({ x, y, length: prev.length + Math.hypot(x-prev.x, y-prev.y) })
    }
  }
  return points
}
export const river = course()
export const length = river[river.length - 1].length
export function at(distance: number) {
  let i = 1
  while (i < river.length - 1 && river[i].length < distance) i++
  const a = river[i-1], b = river[i], angle = Math.atan2(b.y-a.y, b.x-a.x)
  const t = (distance-a.length)/(b.length-a.length)
  return { x: a.x+(b.x-a.x)*t, y: a.y+(b.y-a.y)*t, angle }
}

type Label = { x: number; y: number; name: string; outer: boolean }
export function arrange(dates: ReturnType<typeof mergeDates>) {
  // 只移动文字。若两岸仍放不下，移除最远日期后重新计算全程比例。
  for (let n = dates.length; n > 0; n--) {
    const used: Label[] = []
    const span = dates[n-1].days - dates[0].days || 1
    const placed = dates.slice(0,n).map(item => {
      const distance = length * (item.days - dates[0].days) / span
      const point = at(distance)
      const labels: Label[] = []
      for (const outer of [true, false]) {
        const name = outer ? item.holiday : item.term
        if (!name) continue
        const y = outer ? 94 : 145
        const base = point.x
        for (const offset of [0,-5,5,-10,10,-15,15]) {
          const x = base + offset
          if (x < 20 || x > 340) continue
          if (used.some(l => Math.abs(l.y-y)<24 && Math.abs(l.x-x)<32)) continue
          const label = { x,y,name,outer }
          labels.push(label)
          used.push(label)
          break
        }
      }
      return { ...item, ...point, distance, labels }
    })
    if (placed.every(p => p.labels.length === Number(!!p.holiday)+Number(!!p.term))) return placed
  }
  return []
}
