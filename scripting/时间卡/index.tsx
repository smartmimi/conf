import { Notification, Widget, Script } from 'scripting'
import { upcoming } from './model'
import { themePreviewOptions, resolveTheme } from './themes'

async function enableReminders() {
  const now = new Date()
  const items = upcoming(now).filter(item => {
    const [y, m, d] = item.date.split('-').map(Number)
    return new Date(y, m - 1, d, 6).getTime() > now.getTime()
  }).slice(0, 8)
  // 只替换本脚本的提醒，避免重复安排，也不影响其他脚本。
  await Notification.removeAllPendingsOfCurrentScript()
  let count = 0
  let lastDate = '暂无'
  for (const item of items) {
    const [year, month, day] = item.date.split('-').map(Number)
    const date = new DateComponents()
    date.year = year
    date.month = month
    date.day = day
    date.hour = 6
    date.minute = 0
    date.second = 0
    const ok = await Notification.schedule({
      title: `今天是${item.name} 🎉`,
      body: `${item.date} · 今天是${item.name}。`,
      threadIdentifier: 'time-card-festivals',
      trigger: new CalendarNotificationTrigger({ dateMatching: date, repeats: false }),
    })
    if (ok) {
      count++
      lastDate = item.date
    }
  }
  await Dialog.alert({
    title: count === items.length ? '节日提醒已安排' : '提醒未全部安排成功',
    message: `已安排 ${count} 个节日，在当天早上 6 点提醒。\n最后安排至 ${lastDate}。\n可再次运行脚本更新；若失败，请检查 Scripting 的通知权限。`,
  })
}
async function main() {
  try {
    const choice = await Dialog.actionSheet({
      title: '时间卡',
      message: '好日可期 · 每一天都值得珍惜',
      actions: [
        { label: '预览中号小组件' },
        { label: '预览小号小组件' },
        { label: '预览大号小组件' },
        { label: '开启 / 更新未来 8 个节日提醒' },
        { label: '关闭节日提醒', destructive: true },
        { label: '小组件切换风格说明' },
      ],
    })
    if (choice === 0 || choice === 1 || choice === 2) {
      const theme = resolveTheme(Widget.parameter)
      await Widget.preview({
        family: (['systemMedium', 'systemSmall', 'systemLarge'] as const)[choice],
        parameters: {
          options: themePreviewOptions,
          default: theme === 'tech' ? '科技风格' : theme === 'cute' ? '可爱卡通' : '原有风格',
        },
      })
    } else if (choice === 3) {
      await enableReminders()
    } else if (choice === 4) {
      await Notification.removeAllPendingsOfCurrentScript()
      await Dialog.alert({ title: '已关闭', message: '时间卡的待发送节日提醒已取消。' })
    } else if (choice === 5) {
      await Dialog.alert({
        title: '切换小组件风格',
        message: '长按桌面上的时间卡 → 编辑小组件，在「参数 / Parameter」中填写：\n\n科技：科技风格\n可爱：可爱卡通风格\n原版：原有风格（或留空）\n\n每个小组件可以分别设置。脚本预览可通过参数选项切换三种风格，不会修改桌面配置。',
      })
    }
  } catch (error) {
    await Dialog.alert({ title: '时间卡', message: String(error) })
  } finally {
    Script.exit()
  }
}
main()
