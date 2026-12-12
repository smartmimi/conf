import TimeCard from './time-card'

export default function ThemedCard({ theme }: { theme: 'tech' | 'cute' }) {
  return <TimeCard theme={theme} />
}
