import { useEffect, useRef, useState } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { TabLayout } from './components/TabBar'
import { ToastProvider } from './components/Toast'
import Door from './features/auth/Door'
import { Privacy } from './features/auth/Privacy'
import { Splash } from './features/auth/Splash'
import Calendar from './features/calendar/Calendar'
import EventForm from './features/calendar/EventForm'
import EntryForm from './features/journal/EntryForm'
import EntryView, { ReplayRedirect } from './features/journal/EntryView'
import TellWalk from './features/trajets/TellWalk'
import TrimWalk from './features/trajets/TrimWalk'
import WalkArrival from './features/trajets/WalkArrival'
import WatchArrivalScreen from './features/trajets/WatchArrivalScreen'
import Billy from './features/billy/Billy'
import Explorer from './features/balades/Explorer'
import LoopScreen from './features/balades/LoopScreen'
import Mission from './features/training/Mission'
import HealthEvents from './features/calendar/HealthEvents'
import HealthWeight from './features/calendar/HealthWeight'
import HealthMeals from './features/calendar/HealthMeals'
import HealthDocuments from './features/calendar/HealthDocuments'
import LiveWalk from './features/balades/LiveWalk'
import { BonesBackfill } from './features/shop/BonesBackfill'
import { FogBackfill } from './features/balades/FogBackfill'
import { StoryBackfill } from './features/balades/StoryBackfill'
import { FilesKindBackfill } from './features/profile/FilesKindBackfill'
import { MilestonesFix } from './features/calendar/MilestonesFix'
import { WatchSync } from './features/balades/WatchSync'
import { DetectedSync } from './features/detected/DetectedOutings'
import { WatchArrivalBridge } from './features/balades/WatchArrivalBridge'
import { PendingWalksSync } from './features/balades/PendingWalksSync'
import { NotificationScheduler } from './features/notifications/NotificationScheduler'
import { AppTheme } from './features/shop/Theme'
import { InstallGuide } from './features/account/Install'
import { useBack } from './lib/useBack'
import EnCours from './features/billy/EnCours'
import Skill from './features/billy/Skill'
import AllProgress from './features/billy/AllProgress'
import DaySessions from './features/billy/DaySessions'
import Noter from './features/journal/Noter'
import DocumentForm from './features/profile/DocumentForm'
import DocumentView from './features/profile/DocumentView'
import Profile, { ProfileEditScreen } from './features/profile/Profile'
import Opening from './features/start/Opening'
import Questionnaire from './features/start/Questionnaire'
import Welcome from './features/start/Welcome'
import Today from './features/today/Today'
import Exercise from './features/training/Exercise'
import { PrivateTest } from './features/auth/PrivateTest'
import { isRefused } from './firebase/access'
import { watchUser, type User } from './firebase/auth'
import { setClosingAccount } from './firebase/erase'
import { DataProvider } from './firebase/store'
import { setViewedOwner } from './firebase/paths'
import { ReadOnlyContext, useReadOnly, viewedOwnerOf } from './firebase/viewer'
import { isWriteRoute } from './lib/visitor'
import { journalPath } from './lib/mapPanel'
import Invitation from './features/visitor/Invitation'
import Mesure, { JournalOpen } from './features/mesure/Mesure'
import { SkeletonScreen } from './components/Skeleton'
import Follow from './features/live/Follow'
import { LiveShareSync } from './features/live/LiveShare'
import { ProcheNearBridge } from './features/live/ProcheNear'
import { followTokenFromHash } from './lib/liveShare'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

/**
 * L’écran d’ouverture à chaque lancement de l’app (choix de Martin, T-017) : on touche la photo du chien pour entrer.
 * Ouverte sur un écran précis (notification, lien), l’app y va directement. Une seule fois par lancement : quand une
 * nouvelle version recharge l’app (mise à jour automatique), on reste où on était (T-023).
 */
const OPENED_KEY = 'billy.ouverture-montree'
function OpenOnLogo() {
  const navigate = useNavigate()
  useEffect(() => {
    const hash = window.location.hash
    if (hash.includes('depuis=rappel')) return
    try {
      if (sessionStorage.getItem(OPENED_KEY)) return
      sessionStorage.setItem(OPENED_KEY, '1')
    } catch {
      // Stockage indisponible : l’écran d’ouverture s’affiche à chaque chargement, comme avant.
    }
    if (hash === '' || hash === '#' || hash === '#/') navigate('/ouverture', { replace: true })
    // Une seule fois, au lancement.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}

/** Visiteur (T-048) : les écrans d’ajout et de modification renvoient à l’accueil. */
function VisitorGuard() {
  const readOnly = useReadOnly()
  const { pathname } = useLocation()
  if (readOnly && isWriteRoute(pathname)) return <Navigate to="/" replace />
  return null
}

/** Les onglets : passer de l’un à l’autre se fait en fondu, pas en glissé. */
const TABS = ['/', '/territoire', '/sante']

/**
 * Transitions d’écran (T-033) : un écran ouvert glisse depuis la droite (250 ms), au retour l’écran d’avant revient
 * de la gauche, les onglets passent en fondu. Pas de transition sur l’écran d’ouverture ni au premier affichage.
 */
function Screen({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation()
  const type = useNavigationType()
  const previous = useRef<string | null>(null)
  const from = previous.current
  useEffect(() => {
    previous.current = pathname
  }, [pathname])
  let effect = ''
  if (from !== null && from !== pathname && pathname !== '/ouverture' && from !== '/ouverture') {
    if (TABS.includes(from) && TABS.includes(pathname)) effect = 'screen-fade'
    else effect = type === 'POP' ? 'screen-back' : 'screen-in'
  }
  return (
    <div key={pathname} className={effect}>
      {children}
    </div>
  )
}

/** R-110 : `/balades` (et ses anciennes adresses) : le journal de la carte, pastille « Balades », filtre gardé. */
function WalksRedirect() {
  const { search } = useLocation()
  return <Navigate to={journalPath('balades', new URLSearchParams(search).get('filtre'))} replace />
}

function InstallRoute() {
  const back = useBack('/profil')
  return <InstallGuide onBack={back} />
}

function PrivacyRoute() {
  const back = useBack('/profil')
  return <Privacy onBack={back} />
}

export default function App() {
  // undefined = session en cours de restauration
  const [user, setUser] = useState<User | null>()
  useEffect(
    () =>
      watchUser((next) => {
        // Compte supprimé ou déconnecté : le prochain compte repart normalement.
        if (!next) setClosingAccount(false)
        setUser(next)
      }),
    [],
  )

  // Le compte regardé : le sien, ou celui qui a invité ce compte en visiteur (T-048). undefined = on le cherche.
  const [owner, setOwner] = useState<string | null>()
  useEffect(() => {
    if (!user) return
    let alive = true
    setOwner(undefined)
    viewedOwnerOf(user.uid)
      .catch(() => undefined)
      .then((found) => {
        if (!alive) return
        setViewedOwner(found ?? null)
        setOwner(found ?? null)
      })
    return () => {
      alive = false
    }
  }, [user])

  // T-127 : app de test privée. En arrière-plan, pour ne pas ralentir l’ouverture ni gêner le hors ligne.
  const [refused, setRefused] = useState(false)
  useEffect(() => {
    setRefused(false)
    if (!user) return
    let alive = true
    void isRefused(user.uid).then((value) => alive && setRefused(value))
    return () => {
      alive = false
    }
  }, [user])

  // T-087 : « Suivre » une balade partagée en direct s’ouvre sans compte (le jeton du lien est la clé).
  const [followToken, setFollowToken] = useState(() => followTokenFromHash(window.location.hash))
  useEffect(() => {
    const read = () => setFollowToken(followTokenFromHash(window.location.hash))
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  if (followToken !== undefined) return <Follow token={followToken} />
  if (user === undefined || (user && owner === undefined)) return <Splash />
  if (!user) return <Door />
  if (refused) return <PrivateTest />
  const visitor = Boolean(owner)

  return (
    <ReadOnlyContext.Provider value={visitor}>
    <DataProvider
      key={`${user.uid}:${owner ?? ''}`}
      fallback={(offline) =>
        offline ? (
          <Splash title="Pas de réseau">Le tout premier lancement a besoin d’Internet pour préparer votre espace.</Splash>
        ) : (
          // Les données arrivent : la forme de l’écran plutôt qu’un écran vide (T-033).
          <SkeletonScreen />
        )
      }
    >
      <ToastProvider>
        <AppTheme />
        {/* Un visiteur ne fait rien partir : ni rattrapages, ni Watch, ni rappels. */}
        {!visitor && (
          <>
            {/* Gelé (T-072) : CommunitySync (publication du profil dans la meute à chaque ouverture) n’est plus monté. */}
            <BonesBackfill />
            <FogBackfill />
            <StoryBackfill />
            <FilesKindBackfill />
            <JournalOpen />
            <MilestonesFix />
          </>
        )}
        <HashRouter>
          <OpenOnLogo />
          <VisitorGuard />
          {!visitor && (
            <>
              <WatchSync />
              <DetectedSync />
              <WatchArrivalBridge />
              <PendingWalksSync />
              <NotificationScheduler />
              <LiveShareSync />
              <ProcheNearBridge />
            </>
          )}
          <ScrollToTop />
          <Screen>
          <Routes>
            <Route element={<TabLayout />}>
              <Route index element={<Today />} />
              <Route path="sante" element={<Calendar />} />
              <Route path="billy" element={<Billy />} />
              {/* Gelé (T-072) : routes de la meute et de la boutique retirées ; les écrans restent dans features/meute et features/shop. */}
              <Route path="territoire" element={<Explorer />} />
              <Route path="journal" element={<WalksRedirect />} />
              <Route path="carnet" element={<WalksRedirect />} />
            </Route>
            <Route path="ouverture" element={<Opening />} />
            <Route path="invitation/:code" element={<Invitation />} />
            {/* T-066 : la mesure, sans lien dans l’app (journal privé ; « journal » est une ancienne adresse). */}
            <Route path="mesure" element={<Mesure />} />
            <Route path="questionnaire" element={<Questionnaire />} />
            <Route path="bienvenue" element={<Welcome />} />
            <Route path="noter" element={<Noter />} />
            <Route path="raconter" element={<Navigate to="/noter" replace />} />
            <Route path="competence/:id" element={<Skill />} />
            <Route path="en-cours" element={<EnCours />} />
            {/* T-104 : le fil complet de ses progrès, et les séances d’un jour de « Sa semaine ». */}
            <Route path="billy/progres" element={<AllProgress />} />
            <Route path="billy/jour/:date" element={<DaySessions />} />
            {/* R-110 : un seul journal, celui de la carte ; « Ses balades » n’existe plus, l’adresse reste. */}
            <Route path="balades" element={<WalksRedirect />} />
            <Route path="exploration" element={<Navigate to="/territoire" replace />} />
            <Route path="ajouter-balade" element={<Navigate to="/territoire" replace />} />
            {/* R-115 : plus d’import Strava / GPX ; ImportStrava et ImportResult restent gelés (non branchés). */}
            <Route path="importer" element={<Navigate to="/territoire" replace />} />
            <Route path="importer/resultat" element={<Navigate to="/territoire" replace />} />
            <Route path="balade-en-cours" element={<LiveWalk />} />
            <Route path="boucle/:id" element={<LoopScreen />} />
            <Route path="installer" element={<InstallRoute />} />
            <Route path="confidentialite" element={<PrivacyRoute />} />
            <Route path="profil" element={<Profile />} />
            <Route path="profil/modifier" element={<ProfileEditScreen />} />
            {/* Anciennes adresses : rien n’est perdu, tout a une nouvelle place. */}
            <Route path="calendrier" element={<Navigate to="/sante" replace />} />
            <Route path="dressage" element={<Navigate to="/billy" replace />} />
            <Route path="boss/:id" element={<Navigate to="/billy" replace />} />
            <Route path="exposition" element={<Navigate to="/noter" replace />} />
            <Route path="evenement/nouveau" element={<EventForm />} />
            <Route path="evenement/:id" element={<EventForm />} />
            <Route path="souvenir/nouveau" element={<Navigate to="/noter" replace />} />
            <Route path="souvenir/:id" element={<EntryView />} />
            <Route path="souvenir/:id/modifier" element={<EntryForm />} />
            <Route path="souvenir/:id/raconter" element={<TellWalk />} />
            <Route path="souvenir/:id/recadrer" element={<TrimWalk />} />
            <Route path="souvenir/:id/revoir" element={<ReplayRedirect />} />
            <Route path="balade/recap/:id" element={<WalkArrival />} />
            <Route path="balade/arrivee" element={<WatchArrivalScreen />} />
            <Route path="exercice" element={<Exercise />} />
            <Route path="mission" element={<Mission />} />
            <Route path="sante/evenements" element={<HealthEvents />} />
            <Route path="sante/poids" element={<HealthWeight />} />
            <Route path="sante/repas" element={<HealthMeals />} />
            <Route path="sante/documents" element={<HealthDocuments />} />
            <Route path="seance" element={<Navigate to="/exercice" replace />} />
            <Route path="document/nouveau" element={<DocumentForm />} />
            <Route path="document/:id" element={<DocumentView />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Screen>
        </HashRouter>
      </ToastProvider>
    </DataProvider>
    </ReadOnlyContext.Provider>
  )
}
