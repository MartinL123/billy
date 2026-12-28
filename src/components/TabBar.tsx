import type { ReactNode } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useData } from '../firebase/store'
import { lateCare } from '../lib/healthScreen'
import { useToday } from '../lib/useToday'
import { LiveShareBanner } from '../features/live/LiveShare'
import { VisitorBanner } from '../features/visitor/VisitorBanner'
import { HeartIcon, HomeIcon, NoteIcon, PlusIcon, TargetIcon } from './Icons'
import { OfflineBanner } from './OfflineBanner'

/** `dot` : ce que dit VoiceOver quand le point orange est là (« Un soin à faire »). */
function Tab({ to, label, icon, dot }: { to: string; label: string; icon: ReactNode; dot?: string }) {
  return (
    <NavLink to={to} end={to === '/'} aria-label={dot ? `${label}. ${dot}` : undefined} className={({ isActive }) => `flex min-h-[60px] min-w-0 flex-col items-center justify-center gap-0.5 text-[0.8235rem] leading-tight no-underline ${isActive ? 'font-bold text-primary' : 'font-semibold text-body'}`}>
      {({ isActive }) => (
        <>
          <span className={`relative flex h-[34px] w-[60px] items-center justify-center rounded-full ${isActive ? 'bg-primary-soft' : ''}`}>
            {icon}
            {dot && <span aria-hidden="true" className="absolute top-0.5 right-[13px] size-3 rounded-full border-2 border-solid border-surface bg-milestone" />}
          </span>
          <span className="max-w-full truncate">{label}</span>
        </>
      )}
    </NavLink>
  )
}

/** Les quatre onglets (T-136) : Aujourd’hui, Apprendre, Journal, Santé. */
function TabBar() {
  const { events } = useData()
  const due = lateCare(events, useToday()).length
  return (
    <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-20 border-t border-solid border-divider bg-surface px-2 pt-2 pb-[max(8px,calc(env(safe-area-inset-bottom)-8px))]">
      <div className="mx-auto grid max-w-page grid-cols-4">
        <Tab to="/" label="Aujourd’hui" icon={<HomeIcon size={24} />} />
        <Tab to="/apprendre" label="Apprendre" icon={<TargetIcon size={24} />} />
        <Tab to="/journal" label="Journal" icon={<NoteIcon size={24} />} />
        <Tab to="/sante" label="Santé" icon={<HeartIcon size={24} />} dot={due ? (due === 1 ? 'Un soin à faire' : `${due} soins à faire`) : undefined} />
      </div>
    </nav>
  )
}

/** Écrans à onglets : contenu défilant au-dessus de la barre fixe. */
export function TabLayout() {
  return (
    <>
      <main className="mx-auto max-w-page pt-[calc(env(safe-area-inset-top)+20px)] pb-[calc(env(safe-area-inset-bottom)+108px)]">
        <OfflineBanner />
        <VisitorBanner />
        {/* T-087 : tant qu’une balade est partagée en direct (app iOS). */}
        <LiveShareBanner className="mx-4 mb-3" />
        <Outlet />
      </main>
      <TabBar />
    </>
  )
}

/** Le titre d’un onglet et sa phrase. */
export function TabHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-1.5">
      <h1 className="title-screen">{title}</h1>
      {children && <p className="text-[1rem] leading-[1.4] text-body">{children}</p>}
    </header>
  )
}

const fabClass =
  'fixed right-5 bottom-[calc(env(safe-area-inset-bottom)+104px)] z-20 flex size-16 items-center justify-center rounded-full border-0 bg-primary text-white shadow-fab'

/** Action principale de l’écran, sous le pouce. */
export function Fab({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={fabClass}>
      <PlusIcon size={28} strokeWidth={2.5} />
    </button>
  )
}
