const styles = [
  { id: '10', theme: 'auto', name: '自动模式', aliases: ['自动'] },
  { id: '11', theme: 'original', name: '原有风格', aliases: ['原版'] },
  { id: '12', theme: 'tech', name: '科技风格', aliases: ['科技', '科技风'] },
  { id: '13', theme: 'cute', name: '可爱卡通', aliases: ['可爱', '卡通', '可爱卡通风格'] },
  { id: '14', theme: 'moon', name: '月下山岚', aliases: ['山岚'] },
  { id: '20', theme: 'landscape-auto', name: '山水自动模式', aliases: ['山水自动'] },
  { id: '21', theme: 'jade', name: '宣纸青绿', aliases: [] },
  { id: '22', theme: 'midnight', name: '月夜山河', aliases: [] },
  { id: '23', theme: 'ochre', name: '秋山暮色', aliases: [] },
] as const

export type Theme = typeof styles[number]['theme']

// 保留两套样式交给系统在显示时解析，避免生成小组件快照时锁定外观。
export function themeStyle<const L, const D, const M>(theme: Theme, light: L, dark: D, moon: M) {
  if (theme === 'moon') return moon
  return { light, dark: theme === 'auto' ? moon : dark } as const
}

export function resolveTheme(parameter: string): Theme {
  let value = (parameter || '').trim().toLowerCase()
  if (!value) return 'auto'
  // 直接输入的数字保留为字符串，兼容旧的 JSON 参数。
  if (value.startsWith('{') || value.startsWith('"')) {
    try {
      const parsed = JSON.parse(value)
      value = typeof parsed === 'string' ? parsed : String(parsed?.theme ?? '')
    } catch { return 'original' }
  }
  return styles.find(s => s.id === value || s.theme === value || s.name === value || s.aliases.some(alias => alias === value))?.theme ?? 'original'
}

export const themeLabels = Object.fromEntries(styles.map(s => [s.theme, `${s.id} · ${s.name}`]))
export const themePreviewOptions = Object.fromEntries(styles.map(s => [themeLabels[s.theme], s.id]))
