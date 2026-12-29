import { useEffect, useRef, useState } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate, useNavigationType, useParams } from 'react-router-dom'
import { Shell, TabLayout } from './components/TabBar'
import { ToastProvider } from './components/Toast'
import Door from './features/auth/Door'
import { Privacy } from './features/auth/Privacy'
import { Splash } from './features/auth/Splash'
import Health from './features/calendar/Health'
import EventForm from './features/calendar/EventForm'
import EntryForm from './features/journal/EntryForm'
import EntryView, { ReplayRedirect } from './features/journal/EntryView'
import ShareEntry from './features/journal/ShareEntry'
import Journal from './features/journal/Journal'
import Month from './features/journal/Month'
import Outing from './features/journal/Outing'
import TellWalk from './features/trajets/TellWalk'
import TrimWalk from './features/trajets/TrimWalk'
import WalkArrival from './features/trajets/WalkArrival'
import WatchArrivalScreen from './features/trajets/WatchArrivalScreen'
import Learn from './features/billy/Learn'
import Games from './features/games/Games'
import GameScreen from './features/games/GameScreen'
import { WALK_MAP } from './features'
import { AutoWalkOff } from './features/autowalk/AutoWalkOff'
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
import { DailyLife, DataAccount, ShareWith } from './features/profile/ProfileScreens'
import { DailyReminder } from './features/profile/DailyReminder'
import Opening from './features/start/Opening'
import Start from './features/start/Start'
import Welcome from './features/start/Welcome'
import Today from './features/today/Today'
import Exercise from './features/training/Exercise'
import { watchUser, type User } from './firebase/auth'
import { setClosingAccount } from './firebase/erase'
import { DataProvider } from './firebase/store'
import { setViewedOwner } from './firebase/paths'
import { ReadOnlyContext, useReadOnly, findViewedOwner } from './firebase/viewer'
import { isWriteRoute } from './lib/visitor'
import { withoutMap } from './lib/mapPanel'
import Invitation from './features/visitor/Invitation'
import { TestConsentSetting, TestSync } from './features/testers/TestConsent'
import Testers from './features/testers/Testers'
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
const TABS = ['/', '/apprendre', '/journal', '/sante']

/** Les écrans qui s’ouvrent en grandissant (« La piste »). */
const OPENS = /^\/(mission|souvenir\/[^/]+|sortie\/[^/]+)$/

/**
 * Transitions d’écran (T-033) : un écran ouvert glisse depuis la droite (250 ms), au retour l’écran d’avant revient
 * de la gauche, les onglets passent en fondu ; la mission et un souvenir s’ouvrent en grandissant. Pas de transition sur l’écran d’ouverture ni au premier affichage.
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
    else if (type !== 'POP' && OPENS.test(pathname)) effect = 'screen-open'
    else effect = type === 'POP' ? 'screen-back' : 'screen-in'
  }
  return (
    <div key={pathname} className={effect}>
      {children}
    </div>
  )
}

/**
 * T-136 : sans la carte, ses anciennes adresses (liens de l’app, notifications, favoris) mènent au Journal, à la balade
 * ou à la sortie demandée. Le code de la carte reste, voir `WALK_MAP`.
 */
function MapRoute() {
  const { search, state } = useLocation()
  if (WALK_MAP) return <Explorer />
  return <Navigate to={withoutMap(new URLSearchParams(search))} replace state={state} />
}

/** Les écrans d’une balade qui montrent la carte mènent à son détail sans carte (T-136). */
function ToWalk() {
  const { id } = useParams()
  return <Navigate to={`/souvenir/${id}`} replace />
}

function InstallRoute() {
  const back = useBack('/profil')
  return <InstallGuide onBack={back} />
}

function PrivacyRoute() {
  const back = useBack('/profil')
  return (
    <Privacy onBack={back} backLabel="Profil">
      <TestConsentSetting />
      <DataAccount />
    </Privacy>
  )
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
    void findViewedOwner(user.uid, (found) => {
      if (!alive) return
      setViewedOwner(found)
      setOwner(found)
    })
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
            {WALK_MAP && (
              <>
                <FogBackfill />
                <StoryBackfill />
              </>
            )}
            <FilesKindBackfill />
            <JournalOpen />
            <TestSync />
            <MilestonesFix />
          </>
        )}
        <HashRouter>
          <OpenOnLogo />
          <VisitorGuard />
          {!visitor && (
            <>
              <WatchSync />
              <PendingWalksSync />
              <NotificationScheduler />
              {/* T-136 : hors de la première version ; le code reste (voir `WALK_MAP`). */}
              {WALK_MAP ? (
                <>
                  <DetectedSync />
                  <WatchArrivalBridge />
                  <LiveShareSync />
                  <ProcheNearBridge />
                </>
              ) : (
                <AutoWalkOff />
              )}
            </>
          )}
          <ScrollToTop />
          <Shell>
          <Screen>
          <Routes>
            <Route element={<TabLayout />}>
              <Route index element={<Today />} />
              <Route path="apprendre" element={<Learn />} />
              <Route path="journal" element={<Journal />} />
              <Route path="sante" element={<Health />} />
              {/* Hors de la première version (T-136), avec la meute et la boutique (T-072) : les écrans restent dans features/. */}
              <Route path="territoire" element={<MapRoute />} />
            </Route>
            <Route path="ouverture" element={<Opening />} />
            <Route path="invitation/:code" element={<Invitation />} />
            {/* T-066 : la mesure, sans lien dans l’app (journal privé ; « journal » est une ancienne adresse). */}
            <Route path="mesure" element={<Mesure />} />
            {/* T-139 : qui revient pendant le test privé, sans lien dans l’app ; pour Martin seul (firestore.rules). */}
            <Route path="testeurs" element={<Testers />} />
            <Route path="questionnaire" element={<Start />} />
            <Route path="bienvenue" element={<Welcome />} />
            <Route path="noter" element={<Noter />} />
            <Route path="raconter" element={<Navigate to="/noter" replace />} />
            <Route path="competence/:id" element={<Skill />} />
            <Route path="en-cours" element={<EnCours />} />
            {/* T-104 : le fil complet de ses progrès, et les séances d’un jour de « Sa semaine ». */}
            <Route path="billy/progres" element={<AllProgress />} />
            <Route path="billy/jour/:date" element={<DaySessions />} />
            {/* R-110 : un seul journal ; « Ses balades » n’existe plus, l’adresse reste. */}
            <Route path="balades" element={<Navigate to="/journal?voir=sorties" replace />} />
            <Route path="carnet" element={<Navigate to="/journal" replace />} />
            <Route path="billy" element={<Navigate to="/apprendre" replace />} />
            <Route path="exploration" element={<Navigate to="/journal" replace />} />
            <Route path="ajouter-balade" element={<Navigate to="/journal" replace />} />
            {/* R-115 : plus d’import Strava / GPX ; ImportStrava et ImportResult restent gelés (non branchés). */}
            <Route path="importer" element={<Navigate to="/journal" replace />} />
            <Route path="importer/resultat" element={<Navigate to="/journal" replace />} />
            <Route path="balade-en-cours" element={<LiveWalk />} />
            <Route path="boucle/:id" element={WALK_MAP ? <LoopScreen /> : <Navigate to="/journal" replace />} />
            <Route path="installer" element={<InstallRoute />} />
            <Route path="confidentialite" element={<PrivacyRoute />} />
            <Route path="profil" element={<Profile />} />
            <Route path="profil/modifier" element={<ProfileEditScreen />} />
            <Route path="profil/quotidien" element={<DailyLife />} />
            <Route path="profil/proches" element={<ShareWith />} />
            <Route path="profil/rappel" element={<DailyReminder />} />
            {/* Anciennes adresses : rien n’est perdu, tout a une nouvelle place. */}
            <Route path="calendrier" element={<Navigate to="/sante" replace />} />
            <Route path="dressage" element={<Navigate to="/apprendre" replace />} />
            <Route path="boss/:id" element={<Navigate to="/apprendre" replace />} />
            <Route path="exposition" element={<Navigate to="/noter" replace />} />
            <Route path="evenement/nouveau" element={<EventForm />} />
            <Route path="evenement/:id" element={<EventForm />} />
            <Route path="souvenir/nouveau" element={<Navigate to="/noter" replace />} />
            <Route path="journal/mois/:month" element={<Month />} />
            <Route path="sortie/:id" element={<Outing />} />
            <Route path="souvenir/:id" element={<EntryView />} />
            <Route path="souvenir/:id/partager" element={<ShareEntry />} />
            <Route path="souvenir/:id/modifier" element={<EntryForm />} />
            <Route path="souvenir/:id/raconter" element={WALK_MAP ? <TellWalk /> : <ToWalk />} />
            <Route path="souvenir/:id/recadrer" element={WALK_MAP ? <TrimWalk /> : <ToWalk />} />
            <Route path="souvenir/:id/revoir" element={WALK_MAP ? <ReplayRedirect /> : <ToWalk />} />
            <Route path="balade/recap/:id" element={WALK_MAP ? <WalkArrival /> : <ToWalk />} />
            <Route path="balade/arrivee" element={<WatchArrivalScreen />} />
            <Route path="exercice" element={<Exercise />} />
            <Route path="mission" element={<Mission />} />
            <Route path="jeux" element={<Games />} />
            <Route path="jeux/:id" element={<GameScreen />} />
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
          </Shell>
        </HashRouter>
      </ToastProvider>
    </DataProvider>
    </ReadOnlyContext.Provider>
  )
}
