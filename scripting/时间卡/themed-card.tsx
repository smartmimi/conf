import type { Theme } from './themes'
import TimeCard from './time-card'

export default function ThemedCard({ theme }: { theme: Exclude<Theme, 'original'> }) {
  return <TimeCard theme={theme} />
}
