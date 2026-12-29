import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRightIcon } from './Icons'

type Tone = 'vert' | 'soin' | 'or'
const TONES: Record<Tone, string> = {
  vert: 'bg-primary-soft text-primary',
  soin: 'bg-care-soft text-care-ink',
  or: 'bg-gold-soft text-gold-icon',
}

/** La pastille ronde de 44 px d’une ligne. */
export function RoundIcon({ children, tone = 'vert' }: { children: ReactNode; tone?: Tone }) {
  return (
    <span aria-hidden="true" className={`flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full ${TONES[tone]}`}>
      {children}
    </span>
  )
}

/** Un bloc blanc de lignes, séparées par un trait fin. */
export function RowCard({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <section aria-label={label} className="card flex flex-col px-[18px] py-1 [&>*+*]:border-t [&>*+*]:border-solid [&>*+*]:border-divider">
      {children}
    </section>
  )
}

interface RowProps {
  icon?: ReactNode
  /** À la place de la pastille (une date, par exemple). */
  lead?: ReactNode
  tone?: Tone
  title: string
  detail?: ReactNode
  /** Toute la ligne ouvre un écran (chevron). */
  to?: string
  /** Libellé du retour sur l’écran ouvert. */
  back?: string
  onClick?: () => void
  /** Ouverte à côté de la liste (journal, grand écran). */
  current?: boolean
  /** À droite, à la place du chevron (« C’est fait », « Appeler »). */
  action?: ReactNode
}

/**
 * Une ligne (T-136) : pastille, titre, précision, puis un chevron si elle s’ouvre, ou son action. Une seule façon de
 * montrer une liste dans les quatre onglets et le profil.
 */
export function Row({ icon, lead, tone, title, detail, to, back, onClick, action, current }: RowProps) {
  const body = (
    <>
      {lead}
      {icon && <RoundIcon tone={tone}>{icon}</RoundIcon>}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-size-large leading-[1.3] font-bold [overflow-wrap:anywhere]">{title}</span>
        {detail && <span className="text-size-medium leading-[1.35] text-discret">{detail}</span>}
      </span>
      {action ?? ((to || onClick) && <ChevronRightIcon size={20} className="shrink-0 text-muted" />)}
    </>
  )
  const cls = 'flex min-h-16 w-full items-center gap-3 border-x-0 border-b-0 bg-transparent px-0 py-2 text-left text-text no-underline'
  if (to)
    return (
      <Link to={to} replace={current !== undefined} aria-current={current || undefined} state={back ? { retour: back } : undefined} className={`tap ${cls} ${current ? 'relative before:absolute before:inset-y-1 before:-inset-x-2.5 before:rounded-field before:border-2 before:border-solid before:border-primary' : ''}`}>
        {body}
      </Link>
    )
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={`tap border-0 ${cls}`}>
        {body}
      </button>
    )
  return <div className={cls}>{body}</div>
}
