import type { Feeling } from '../../lib/moment'

/** « Bien » sourit déjà : une bouche droite se lisait comme « bof » (T-162). « Super » rit, la bouche ouverte. */
const MOUTHS: Record<Feeling, string> = {
  difficile: 'M9 16.5c1.8-1.6 4.2-1.6 6 0',
  bien: 'M8.5 14.5c2 2.2 5 2.2 7 0',
  super: 'M7.6 13.4h8.8c-.3 3-2 4.7-4.4 4.7s-4.1-1.700-4.4-4.7Z',
}

/** Les trois visages : la bouche dit le ressenti, le mot aussi. */
export function Face({ feeling, size = 40 }: { feeling: Feeling; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <circle cx="9" cy="10" r="0.9" fill="currentColor" />
      <circle cx="15" cy="10" r="0.9" fill="currentColor" />
      <path d={MOUTHS[feeling]} fill={feeling === 'super' ? 'currentColor' : 'none'} />
    </svg>
  )
}
