import { Fragment, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Territory } from '../content/phrases'
import type { Monde } from '../lib/shell'
import { useFirstShow } from '../lib/useFirstShow'
import { splitLast } from '../lib/words'
import { CheckIcon, ChevronRightIcon } from './Icons'

// « La piste » (T-131, T-136) : chaque onglet a son terrain de couleur, et une piste en pointillés relie les choses.
// Couleurs, tailles et durées : les variables de src/index.css, rien en dur ici.

/** La couleur d’une compétence : la Maison en menthe, le Quartier en ciel, le Grand Monde en pêche. */
export const mondeOf = (territory: Territory): Monde => (territory.tier === 'fondations' ? 'menthe' : territory.tier === 'quotidien' ? 'ciel' : 'peche')

/** La colline et sa piste en pointillés, au bas d’un en-tête. La piste ne se trace qu’une fois par écran. */
function Crest() {
  const fresh = useFirstShow('piste')
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 390 40" preserveAspectRatio="none" className="terrain-bord terrain-crete">
        <path d="M0 0H390V16C335 42 280 44 200 28C120 12 60 12 0 34Z" fill="currentColor" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 390 40" preserveAspectRatio="none" className={`terrain-bord terrain-piste ${fresh ? 'piste-fil' : ''}`}>
        <path d="M0 22C60 0 120 0 200 16C280 32 335 30 390 4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="0.1 9" vectorEffect="non-scaling-stroke" />
      </svg>
    </>
  )
}

/**
 * L’en-tête coloré d’un écran : la couleur va d’un bord à l’autre et jusqu’en haut, et finit en colline. La couleur vient
 * de l’onglet (`data-terrain`, posé par Shell) ; `monde` la change pour un écran.
 * `scene` : le dessin, sous le texte jusqu’à l’iPad debout, à sa droite ensuite. `action` : sous le dessin sur téléphone,
 * sous le texte ensuite.
 */
export function Terrain({ children, scene, action, sceneDes, actionDes, monde, className = '' }: { children?: ReactNode; scene?: ReactNode; action?: ReactNode; /** N’apparaît qu’à partir de l’iPad debout, ou couché. */ sceneDes?: 'ipad' | 'land'; actionDes?: 'ipad'; monde?: Monde; className?: string }) {
  return (
    <div data-terrain={monde} className={`terrain ${className}`}>
      <span aria-hidden="true" className="terrain-fond" />
      <Crest />
      {scene || action ? (
        <div className="terrain-scene">
          <div className="terrain-texte">{children}</div>
          {scene && <div className={`terrain-dessin ${sceneDes ? `des-${sceneDes}` : ''}`}>{scene}</div>}
          {action && <div className={`terrain-action ${actionDes ? `des-${actionDes}` : ''}`}>{action}</div>}
        </div>
      ) : (
        children
      )}
    </div>
  )
}

/** Le grand titre d’un écran, avec un seul mot souligné : `mot`, sinon le dernier. */
export function BigTitle({ children, mot, as: Tag = 'h1' }: { children: string; mot?: string; as?: 'h1' | 'h2' }) {
  const fresh = useFirstShow(children)
  const at = mot ? children.lastIndexOf(mot) : -1
  const [before, word, after] = mot && at >= 0 ? [children.slice(0, at), mot, children.slice(at + mot.length)] : splitLast(children)
  return (
    <Tag className="titre-hero">
      {before}
      <span className={`mot-souligne ${fresh ? 'mot-trace' : ''}`}>{word}</span>
      {after}
    </Tag>
  )
}

export interface Stop {
  key: string
  title: string
  detail?: ReactNode
  done?: boolean
  /** Le titre et sa précision ouvrent un écran, ou font `onClick`. */
  to?: string
  onClick?: () => void
  label?: string
  action?: ReactNode
}

/** Les arrêts de la journée, dans l’ordre : debout sur téléphone, couchés ensuite. Rond plein et coche : c’est fait. */
export function Stops({ items, label }: { items: Stop[]; label: string }) {
  return (
    <ol aria-label={label} className="arrets">
      {items.map((s, i) => {
        const text = (
          <span className="flex min-w-0 flex-1 flex-col [text-wrap:balance] md:flex-initial">
            {s.title}
            {s.done && <span className="sr-only">, fait</span>}
            {s.detail && <span className="mt-0.5 text-[0.9412rem] font-medium text-discret">{s.detail}</span>}
          </span>
        )
        const opens = (
          <>
            {text}
            <ChevronRightIcon size={20} className="shrink-0 text-discret md:hidden" />
            {!s.done && <span aria-hidden="true" className="hidden min-h-11 items-center rounded-button bg-primary-soft px-4 text-[0.9412rem] text-primary-dark md:flex">Ouvrir</span>}
          </>
        )
        const cls = 'flex min-w-0 flex-1 text-left text-[1.0588rem] leading-[1.25] font-bold text-text no-underline [overflow-wrap:anywhere] md:flex-none'
        const open = `tap items-center gap-3 border-0 bg-transparent p-0 md:flex-col md:items-start ${cls}`
        return (
          <li key={s.key} className="arret bloc-entre" style={{ '--n': Math.min(i, 8) } as React.CSSProperties}>
            <span aria-hidden="true" className={`arret-rond ${s.done ? 'arret-fait' : ''}`}>
              {s.done && <CheckIcon size={18} strokeWidth={3} />}
            </span>
            {s.to ? (
              <Link to={s.to} state={{ retour: 'Aujourd’hui' }} aria-label={s.label} className={open}>
                {opens}
              </Link>
            ) : s.onClick ? (
              <button type="button" onClick={s.onClick} aria-label={s.label} className={open}>
                {opens}
              </button>
            ) : (
              <span className={cls}>{text}</span>
            )}
            {s.action}
          </li>
        )
      })}
    </ol>
  )
}

/** Des points reliés en pointillés : les étapes d’une compétence ou d’une mission. Pleins jusqu’à `filled`. */
export function Dots({ total, filled }: { total: number; filled: number }) {
  // Le point qu’on vient d’atteindre se pose ; ceux qui étaient déjà là ne bougent pas.
  const [start] = useState(filled)
  return (
    <span aria-hidden="true" className="flex items-center gap-[5px]">
      {Array.from({ length: total }, (_, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="flex-1 border-0 border-t-4 border-dotted border-encre" />}
          <span className={`size-5 shrink-0 rounded-full border-[3px] border-solid border-encre transition-colors duration-300 ${i < filled ? 'bg-encre' : 'bg-surface'} ${i < filled && i >= start ? 'point-pose' : ''}`} />
        </Fragment>
      ))}
    </span>
  )
}
