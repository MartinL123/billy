import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { APP_NAME } from '../appName'
import { useData } from '../firebase/store'
import { lateCare } from '../lib/healthScreen'
import { hasRail, mondeOfPath, mondeOfSection, sectionOf, type Monde, type Section } from '../lib/shell'
import { useToday } from '../lib/useToday'
import { DogPhoto } from '../features/shop/DogPhoto'
import { LiveShareBanner } from '../features/live/LiveShare'
import { DemoBanner } from '../features/visitor/DemoBanner'
import { VisitorBanner } from '../features/visitor/VisitorBanner'
import { HeartIcon, HomeIcon, NoteIcon, PlusIcon, TargetIcon } from './Icons'
import { OfflineBanner } from './OfflineBanner'
import { BigTitle, Terrain } from './Terrain'

/** `dot` : ce que dit VoiceOver quand le point orange est là (« Un soin à faire »). */
function Tab({ to, label, icon, monde, dot }: { to: string; label: string; icon: ReactNode; monde: Monde; dot?: string }) {
  return (
    <NavLink to={to} end={to === '/'} aria-label={dot ? `${label}. ${dot}` : undefined} className={({ isActive }) => `flex min-h-[60px] min-w-0 flex-col items-center justify-center gap-0.5 text-[min(0.8235rem,4.3vw)] leading-tight no-underline ${isActive ? 'font-bold text-primary-dark' : 'font-semibold text-body'}`}>
      {() => (
        <>
          <span data-terrain={monde} className="pastille flex h-[34px] w-[60px] items-center justify-center rounded-full">
            {icon}
            {dot && <span aria-hidden="true" className="absolute top-0.5 right-[13px] size-3 rounded-full border-2 border-solid border-surface bg-milestone" />}
          </span>
          <span className="max-w-full truncate">{label}</span>
        </>
      )}
    </NavLink>
  )
}

/** Ce que dit le point orange de Santé, s’il y a un soin à faire. */
function useDue(): string | undefined {
  const { events } = useData()
  const due = lateCare(events, useToday()).length
  return due ? (due === 1 ? 'Un soin à faire' : `${due} soins à faire`) : undefined
}

/** Les quatre onglets (T-136), en bas du téléphone : Aujourd’hui, Apprendre, Journal, Santé. */
function TabBar() {
  const due = useDue()
  return (
    <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-20 md:hidden border-t border-solid border-divider bg-surface px-2 pt-2 pb-[max(8px,calc(env(safe-area-inset-bottom)-8px))]">
      <div className="mx-auto grid max-w-page grid-cols-4">
        <Tab to="/" monde="menthe" label="Aujourd’hui" icon={<HomeIcon size={24} />} />
        <Tab to="/apprendre" monde="miel" label="Apprendre" icon={<TargetIcon size={24} />} />
        <Tab to="/journal" monde="ciel" label="Journal" icon={<NoteIcon size={24} />} />
        <Tab to="/sante" monde="peche" label="Santé" icon={<HeartIcon size={24} />} dot={due} />
      </div>
    </nav>
  )
}

const RAIL: { section: Section; to: string; label: string; icon: ReactNode }[] = [
  { section: 'aujourdhui', to: '/', label: 'Aujourd’hui', icon: <HomeIcon size={24} /> },
  { section: 'apprendre', to: '/apprendre', label: 'Apprendre', icon: <TargetIcon size={24} /> },
  { section: 'journal', to: '/journal', label: 'Journal', icon: <NoteIcon size={24} /> },
  { section: 'sante', to: '/sante', label: 'Santé', icon: <HeartIcon size={24} /> },
]

/**
 * Le menu de gauche (T-131), à partir de l’iPad : les quatre onglets et, tout en bas, la photo du chien pour son profil.
 * 92 px, icône au-dessus du nom ; 232 px à partir de 1280 px, nom à côté.
 */
function Rail() {
  const { dog } = useData()
  const due = useDue()
  const { pathname } = useLocation()
  const here = sectionOf(pathname)
  return (
    <nav aria-label="Navigation principale" className="fixed inset-y-0 left-0 z-20 hidden w-(--rail) flex-col gap-3.5 overflow-y-auto border-r border-solid border-divider bg-surface pt-safe-8 pr-1 pb-safe-6 pl-[calc(env(safe-area-inset-left)+4px)] md:flex xl:gap-1.5 xl:pt-7 xl:pr-4 xl:pb-5 xl:pl-[calc(env(safe-area-inset-left)+16px)]">
      <span className="hidden px-4 pb-4 font-display text-size-headline font-bold text-primary xl:block">{APP_NAME}</span>
      {RAIL.map(({ section, to, label, icon }) => {
        const on = section === here
        const dot = section === 'sante' ? due : undefined
        return (
          <Link key={section} to={to} data-terrain={mondeOfSection(section)} aria-label={dot ? `${label}. ${dot}` : undefined} aria-current={on ? 'page' : undefined} className={`pastille-ligne tap flex min-h-[66px] shrink-0 flex-col items-center justify-center gap-1 text-size-small leading-tight no-underline xl:min-h-[52px] xl:flex-row xl:justify-start xl:gap-3.5 xl:rounded-field xl:px-4 xl:text-size-large ${on ? 'font-bold text-primary-dark' : 'font-semibold text-body'}`}>
            <span className="pastille flex h-9 w-[60px] shrink-0 items-center justify-center rounded-full xl:size-6 xl:rounded-field">
              {icon}
              {dot && <span aria-hidden="true" className="absolute top-0.5 right-3 size-3 rounded-full border-2 border-solid border-surface bg-milestone xl:hidden" />}
            </span>
            <span>{label}</span>
            {dot && <span aria-hidden="true" className="ml-auto hidden size-2 rounded-full bg-milestone xl:block" />}
          </Link>
        )
      })}
      <Link to="/profil" aria-label={`${dog.name}, son profil`} aria-current={here === 'profil' ? 'page' : undefined} className={`tap mt-auto flex shrink-0 items-center self-center rounded-full text-text no-underline xl:min-h-[60px] xl:gap-3 xl:self-stretch xl:rounded-field xl:px-2.5 ${here === 'profil' ? 'ring-3 ring-primary xl:bg-primary-soft xl:ring-0' : ''}`}>
        <DogPhoto size={48} />
        <span className="hidden min-w-0 flex-col leading-snug xl:flex">
          <span className="truncate text-size-medium font-bold">{dog.name}</span>
          <span className="text-size-regular text-body">Son profil</span>
        </span>
      </Link>
    </nav>
  )
}

/** À partir de l’iPad, le menu de gauche reste à côté de l’écran, sauf pendant la mission et le départ. */
export function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const rail = hasRail(pathname)
  const monde = mondeOfPath(pathname)
  // Le terrain qu’on quitte : au changement d’onglet, la couleur passe de l’un à l’autre.
  const shown = useRef<[now: Monde, before: Monde]>([monde, monde])
  if (shown.current[0] !== monde) shown.current = [monde, shown.current[0]]
  const box = useRef<HTMLDivElement>(null)
  // La barre d’état du téléphone prend la couleur du terrain.
  useEffect(() => {
    const color = box.current && getComputedStyle(box.current).getPropertyValue('--terrain').trim()
    if (color) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
  }, [monde])
  return (
    <div ref={box} data-terrain={monde} className={rail ? 'shell' : undefined} style={{ '--terrain-avant': `var(--terrain-${shown.current[1]})` } as CSSProperties}>
      {rail && <Rail />}
      {children}
    </div>
  )
}

/** Écrans à onglets : contenu défilant au-dessus de la barre fixe. */
export function TabLayout() {
  return (
    <>
      <main className="mx-auto max-w-page pt-safe-5 pb-safe-27 md:pt-safe-9 md:pb-10">
        {/* Au-dessus du terrain : à l’arrivée depuis l’ouverture, son fond passait devant et cachait ces bandeaux. */}
        <div className="relative z-1">
          <OfflineBanner />
          <VisitorBanner />
          <DemoBanner />
        </div>
        {/* T-087 : tant qu’une balade est partagée en direct (app iOS). */}
        <LiveShareBanner className="mx-4 mb-3 md:mx-(--gutter)" />
        <Outlet />
      </main>
      <TabBar />
    </>
  )
}

/** Le haut d’un onglet, sur son terrain : le grand titre, sa phrase, et ses actions, à droite à partir de l’iPad. */
export function TabHead({ title, mot, children, actions }: { title: string; /** Le mot souligné, sinon le dernier. */ mot?: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <Terrain>
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:gap-6 [.texte-tres-grand_&]:flex-col">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <BigTitle mot={mot}>{title}</BigTitle>
          {children && <p className="text-size-large leading-[1.4] text-body">{children}</p>}
        </div>
        {actions && <div className="flex shrink-0 gap-2.5 max-md:[&>*]:flex-1 [.texte-tres-grand_&]:flex-col max-[359px]:[&_svg]:hidden">{actions}</div>}
      </header>
    </Terrain>
  )
}

const fabClass =
  'fixed right-5 bottom-safe-26 z-20 flex md:hidden size-16 items-center justify-center rounded-full border-0 bg-primary text-white shadow-fab'

/** Action principale de l’écran, sous le pouce. */
export function Fab({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={fabClass}>
      <PlusIcon size={28} strokeWidth={2.5} />
    </button>
  )
}
