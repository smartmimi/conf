import { Script } from 'scripting'
import { upcoming, upcomingTerms, dayNumber, todayInfo, elapsedPeriods } from './model'
import calendar from './calendar'
import { arrange, mergeDates, length, river } from './river'
import { themeStyle, resolveTheme, themeLabels, themePreviewOptions } from './themes'

function assert(ok: boolean, label: string) {
  if (!ok) throw new Error(label)
}
try {
  for (const [id, theme, name, alias] of [
    ['10', 'auto', '自动模式', '自动'],
    ['11', 'original', '原有风格', '原版'], ['12', 'tech', '科技风格', '科技'],
    ['13', 'cute', '可爱卡通', '可爱'], ['14', 'moon', '月下山岚', '山岚'],
    ['20', 'landscape-auto', '山水自动模式', '山水自动'],
    ['21', 'jade', '宣纸青绿', 'jade'], ['22', 'midnight', '月夜山河', 'midnight'],
    ['23', 'ochre', '秋山暮色', 'ochre'],
  ]) {
    for (const value of [id, ` ${id} `, name, alias, theme, JSON.stringify({ theme }), JSON.stringify({ theme: Number(id) }), JSON.stringify({ theme: id })]) {
      assert(resolveTheme(value) === theme, `主题参数 ${value}`)
    }
    const label = themeLabels[theme]
    assert(label === `${id} · ${name}` && themePreviewOptions[label] === id, `预览编号 ${id}`)
  }
  for (const p of ['', '  ', '10', '{"theme":10}']) {
    const mode = resolveTheme(p)
    const style = themeStyle(mode, 'day', 'charcoal', 'moon')
    assert(mode === 'auto' && typeof style === 'object' && style.light === 'day' && style.dark === 'moon', `自动外观 ${p}`)
  }
  const original = themeStyle(resolveTheme('11'), 'day', 'charcoal', 'moon')
  assert(typeof original === 'object' && original.dark === 'charcoal' && original.light === 'day', '固定原版')
  assert(themeStyle(resolveTheme('14'), 'day', 'charcoal', 'moon') === 'moon', '固定月下山岚')
  assert(Object.values(themePreviewOptions).join() === '10,11,12,13,14,20,21,22,23','预览仅显示新编号')
  assert(river.every((p,i) => !i || p.x > river[i-1].x), '河道从左向右不折返')
  for (let id=0; id<=7; id++) {
    for (const p of [String(id), JSON.stringify({theme:id}), JSON.stringify({theme:String(id)})]) {
      assert(resolveTheme(p) === 'original', `旧编号停用 ${p}`)
    }
  }
  const sample = new Date(2026,11,29)
  const layout = (date: Date) => arrange(mergeDates(upcoming(date).slice(1),upcomingTerms(date,8)))
  const sampleNodes = layout(sample)
  assert(sampleNodes.map(n=>n.days).join() === '7,22,37,39,52,53,67,82', '跨年八个日期及相邻一日')
  assert(mergeDates(upcoming(new Date(2027,3,1)),upcomingTerms(new Date(2027,3,1),8)).some(n=>n.term==='清明' && n.holiday==='清明'), '同日共用节点')
  const crowded = [0,1,2,3,4,5,6,30].map(days => ({days, date:`2027-01-${String(days+1).padStart(2,'0')}`, term:'测试'}))
  const shortened = arrange(crowded)
  assert(shortened.length===7 && shortened[6].distance===length, '拥挤时移除最远日期并重新铺满横向河道')
  let reduced=0
  for(let d=0;d<731;d++) {
    const nodes=layout(new Date(2027,0,1+d))
    assert(nodes.length>0 && nodes.length<=8,'动态数量')
    if(nodes.length<8) reduced++
    assert(nodes.every((n,i) => (!i || n.x > nodes[i-1].x) && n.labels.every(l=>l.outer ? l.y<n.y : l.y>n.y)), '日期方向和上下岸')
    const labels=nodes.flatMap(n=>n.labels)
    labels.forEach((a,i)=>assert(labels.slice(i+1).every(b=>Math.abs(a.x-b.x)>=32 || Math.abs(a.y-b.y)>=24),'标签重叠'))
    for(const n of nodes) {
      const j=river.findIndex(p=>p.length>=n.distance-1e-9)
      const prev=river[Math.max(0,j-1)]
      const measured=prev.length+Math.hypot(n.x-prev.x,n.y-prev.y)
      assert(Math.abs(measured/length-(n.days-nodes[0].days)/(nodes[nodes.length-1].days-nodes[0].days||1))<1e-8,'实际河道距离比例')
    }
  }
  console.log(`山水布局 731 天，减少节点 ${reduced} 天`)
  assert(['8','9','15','19','24','jade-scroll','moon-scroll','gold-scroll','青绿长卷','月下长卷','金秋长卷','未知'].every(p => resolveTheme(p) === 'original'), '无效编号回退')
  console.log('PASS：主题编号、旧参数、预览菜单及默认风格。')
  const terms = upcomingTerms(new Date(2026, 10, 3))
  assert(terms.map(item => item.name).join(',') === '立冬,小雪,大雪,冬至', '最近四个节气顺序')
  assert(terms.map(item => item.days).join(',') === '4,19,34,49', '节气倒数日')
  assert(upcomingTerms(new Date(2026, 10, 7))[0].days === 0, '节气当天保留')
  assert(upcomingTerms(new Date(2026, 10, 8))[0].name === '小雪', '节气次日切换')
  const nextYearTerms = upcomingTerms(new Date(2026, 11, 31))
  assert(nextYearTerms.length === 4 && nextYearTerms[0].name === '小寒' && nextYearTerms[0].date.startsWith('2027-'), '节气跨年补齐')
  console.log('PASS：节气顺序、倒数日、当天切换及跨年。')
  const close = (actual: number, expected: number, label: string) => assert(Math.abs(actual - expected) < 1e-12, label)
  close(elapsedPeriods(new Date(2026, 10, 2))[0].progress, 0, '周一重置')
  close(elapsedPeriods(new Date(2027, 0, 1))[2].progress, 0, '元旦重置年进度')
  close(elapsedPeriods(new Date(2028, 2, 1))[1].progress, 0, '闰月结束重置')
  // 以下固定分数适用于无夏令时的设备时区。
  if (new Date(2028, 0, 1).getTimezoneOffset() === -480) {
    close(elapsedPeriods(new Date(2026, 10, 1))[0].progress, 6 / 7, '周日仍属本周')
    close(elapsedPeriods(new Date(2026, 10, 2, 12))[0].progress, 1 / 14, '保留日内精度')
    close(elapsedPeriods(new Date(2028, 1, 29))[1].progress, 28 / 29, '闰年二月长度')
    close(elapsedPeriods(new Date(2028, 6, 1))[2].progress, 182 / 366, '闰年全年长度')
  }
  console.log('PASS：周月年进度及周期重置。')
  const current = upcoming(new Date(2026, 9, 31, 23, 59))
  assert(current[0].name === '元旦' && current[0].days === 62, '当前倒数日')
  assert(upcoming(new Date(2027, 0, 1))[0].days === 0, '节日当天')
  assert(upcoming(new Date(2027, 0, 2))[0].name === '春节', '节日次日切换')
  assert(upcoming(new Date(2029, 11, 31))[0].date === '2030-01-01', '跨年自动计算')
  assert(dayNumber('2028-03-01') - dayNumber('2028-02-28') === 2, '闰年')
  assert(dayNumber('2026-03-09') - dayNumber('2026-03-08') === 1, '夏令时日期差')
  assert(todayInfo(new Date(2027, 1, 6)).lunar === '正月初一', '春节农历')
  for (let y = 2026; y <= 2032; y++) {
    const list = upcoming(new Date(y, 0, 1)).filter(item => item.date.startsWith(String(y)))
    assert(list.length === 8, `${y}年节日数量：${list.length}`)
    assert(new Set(list.map(item => item.name)).size === 8, `${y}年节日重复`)
  }
  const lunarDates: Record<string, [number, number]> = { '春节': [1, 1], '元宵': [1, 15], '端午': [5, 5], '中秋': [8, 15] }
  const calculated = upcoming(new Date(2026, 0, 1))
  // 固定日期仅作为测试预期，不参与运行时节日生成。
  for (const [name, date] of [['春节', '2027-02-06'], ['端午', '2027-06-09'], ['中秋', '2028-10-03'], ['清明', '2028-04-04']]) {
    assert(calculated.some(item => item.name === name && item.date === date), `${name} ${date} 计算回归`)
  }
  for (const { name, date: key } of calculated) {
    const [y, m, d] = key.split('-').map(Number)
    if (lunarDates[name]) {
      const lunar = calendar.solar2lunar(y, m, d)
      const [lm, ld] = lunarDates[name]
      assert(lunar !== -1 && lunar.lMonth === lm && lunar.lDay === ld && !lunar.isLeap, `${name} ${key} 日期核验`)
    }
  }
  console.log('PASS：倒数日、当天切换、跨年、闰年、夏令时日期差、农历及2026—2032年节日去重。')
} finally {
  Script.exit()
}
