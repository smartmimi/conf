export type Theme = 'original' | 'tech' | 'cute'

// 支持小组件参数直接输入中文、英文，以及预览使用的 JSON。
export function resolveTheme(parameter: string): Theme {
  let value = (parameter || '').trim().toLowerCase()
  try {
    const parsed = JSON.parse(value)
    value = typeof parsed === 'string' ? parsed : String(parsed?.theme ?? '')
  } catch { /* 普通文本参数无需 JSON 解析。 */ }
  if (['tech', '科技', '科技风', '科技风格'].includes(value)) return 'tech'
  if (['cute', '可爱', '卡通', '可爱卡通', '可爱卡通风格'].includes(value)) return 'cute'
  return 'original'
}

export const themePreviewOptions = {
  '原有风格': JSON.stringify({ theme: 'original' }),
  '科技风格': JSON.stringify({ theme: 'tech' }),
  '可爱卡通': JSON.stringify({ theme: 'cute' }),
}
