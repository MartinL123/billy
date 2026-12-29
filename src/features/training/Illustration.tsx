import { useState, type ReactNode } from 'react'
import { useData } from '../../firebase/store'
import { useFirstShow } from '../../lib/useFirstShow'
import { Basket, Dog, Leash, Person } from './dessin'

// Les scènes : elles montrent le geste, le texte donne le détail. Billy et son maître viennent de `dessin.tsx`
// (T-131, révision du 28 décembre 2026) ; une scène les place, avec la friandise et les flèches.

const INK = '#18201E'
const GREEN = '#1E5A50'
const BLUE = '#2559A8'
const TREAT = '#D9661F'
const GROUND = 96

const Treat = ({ x, y }: { x: number; y: number }) => <circle className="scene-friandise" cx={x} cy={y} r="2.6" fill={TREAT} style={{ transformOrigin: `${x}px ${y}px` }} />

function Arrow({ d, dashed = false, both = false }: { d: string; dashed?: boolean; both?: boolean }) {
  return <path className="scene-geste" d={d} fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" strokeDasharray={dashed ? '3 4' : undefined} markerEnd="url(#fleche)" markerStart={both ? 'url(#fleche-debut)' : undefined} />
}

const Gaze = ({ from, to }: { from: [number, number]; to: [number, number] }) => (
  <line className="scene-geste" x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={TREAT} strokeWidth="1.6" strokeDasharray="0.1 4" strokeLinecap="round" />
)

const Door = ({ x }: { x: number }) => (
  <>
    <rect x={x} y="24" width="32" height="72" rx="2" fill="#FFFFFF" stroke={GREEN} strokeWidth="1.6" />
    <circle cx={x + 26} cy="62" r="1.8" fill={GREEN} />
  </>
)

const Snow = ({ x, y }: { x: number; y: number }) => (
  <g stroke={BLUE} strokeWidth="1.6" strokeLinecap="round">
    <line x1={x - 7} y1={y} x2={x + 7} y2={y} />
    <line x1={x - 3.5} y1={y - 6} x2={x + 3.5} y2={y + 6} />
    <line x1={x + 3.5} y1={y - 6} x2={x - 3.5} y2={y + 6} />
  </g>
)

const Carrot = () => <path d="M106 92l26 -5q7 2 0 7z" fill="#BF5519" />

const SCENES: Record<string, (name: string) => ReactNode> = {
  nom: (name) => (
    <>
      <Dog pose="debout" x={56} y={GROUND} />
      <Person x={156} y={GROUND} hand={[152, 56]} />
      <path d="M94 8H134C138 8 140 10 140 14V15L146 18L140 21V23C140 27 138 29 134 29H94C90 29 88 27 88 23V14C88 10 90 8 94 8Z" fill="#FFFFFF" />
      <text x="114" y="22.6" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={GREEN}>
        {name.length > 6 ? 'Viens\u00a0!' : `${name}\u00a0!`}
      </text>
    </>
  ),
  regard: () => (
    <>
      <Dog pose="assis" x={62} y={GROUND} />
      <Person x={142} y={GROUND} hand={[137, 56]} />
      <Gaze from={[100, 38]} to={[132, 17]} />
    </>
  ),
  assis: () => (
    <>
      <Dog pose="assis" x={62} y={GROUND} />
      <Person x={140} y={GROUND} hand={[112, 33]} bend={2} />
      <Treat x={108} y={33} />
      <Arrow d="M104 20q-14 -8 -26 -1" />
    </>
  ),
  couche: () => (
    <>
      <Dog pose="couche" x={60} y={GROUND} />
      <Person x={142} y={GROUND} hand={[112, 82]} kneeling />
      <Treat x={108} y={84} />
      <Arrow d="M106 40v26" />
    </>
  ),
  'pas-bouger': () => (
    <>
      <Dog pose="assis" x={42} y={GROUND} />
      <Person x={166} y={GROUND} hand={[146, 36]} bend={6} palm />
      <Arrow d="M86 104h54" dashed both />
    </>
  ),
  stop: () => (
    <>
      <Dog pose="debout" x={42} y={GROUND} />
      <Person x={166} y={GROUND} hand={[146, 34]} bend={6} palm />
      <Arrow d="M98 104h42" dashed both />
    </>
  ),
  rappel: () => (
    <>
      <Dog pose="marche" x={56} y={GROUND} />
      <Person x={160} y={GROUND} hand={[138, 64]} bend={3} />
      <Treat x={134} y={65} />
      <Arrow d="M112 36h20" />
    </>
  ),
  laisse: () => (
    <>
      <g className="scene-avance">
        <Leash from={[134, 54]} to={[98, 54]} />
        <Dog pose="marche" x={64} y={GROUND} mene />
        <Person x={148} y={GROUND} hand={[134, 54]} bend={3} flip />
      </g>
      <Arrow d="M160 104h26" />
    </>
  ),
  pied: () => (
    <>
      <g className="scene-avance">
        <Person x={92} y={GROUND} hand={[102, 56]} bend={3} flip />
        <Dog pose="marche" x={88} y={GROUND} mene />
      </g>
      <Arrow d="M150 104h28" />
    </>
  ),
  lache: () => (
    <>
      <Dog pose="debout" x={52} y={GROUND} />
      <Person x={158} y={GROUND} hand={[136, 48]} />
      <path d="M106 51h20" stroke="#35556F" strokeWidth="5" strokeLinecap="round" />
      <Treat x={133} y={42} />
      <Arrow d="M108 28q15 -9 28 1" both />
    </>
  ),
  'pas-toucher': () => (
    <>
      <Dog pose="assis" x={44} y={GROUND} />
      <Treat x={116} y={92} />
      <circle cx="116" cy="91" r="10" fill="none" stroke="#B3261E" strokeWidth="2" />
      <line x1="109" y1="98" x2="123" y2="84" stroke="#B3261E" strokeWidth="2" strokeLinecap="round" />
      <Person x={164} y={GROUND} />
      <Gaze from={[82, 38]} to={[152, 17]} />
    </>
  ),
  attends: () => (
    <>
      <Dog pose="assis" x={40} y={GROUND} />
      <path d="M100 87h28l-4 9h-20z" fill={BLUE} />
      <Person x={166} y={GROUND} hand={[146, 36]} bend={6} palm />
    </>
  ),
  patte: () => (
    <>
      <Dog pose="patte" x={62} y={GROUND} />
      <Person x={126} y={GROUND} hand={[95, 69]} kneeling />
    </>
  ),
  manipulations: () => (
    <>
      <Dog pose="assis" x={66} y={GROUND} />
      <Person x={116} y={GROUND} hand={[86, 48]} bend={3} kneeling />
    </>
  ),
  touche: () => (
    <>
      <Dog pose="debout" x={56} y={GROUND} />
      <Person x={142} y={GROUND} hand={[112, 49]} bend={3} palm />
    </>
  ),
  tourne: () => (
    <>
      <Dog pose="debout" x={76} y={GROUND} />
      <Person x={166} y={GROUND} hand={[140, 44]} />
      <Treat x={136} y={43} />
      <Arrow d="M126 26a40 16 0 1 0 -4 40" dashed />
    </>
  ),
  dehors: () => (
    <>
      <circle cx="174" cy="24" r="10" fill="#F3CF7A" />
      <Door x={10} />
      <Dog pose="marche" x={98} y={GROUND} />
      <path d="M58 96l3 -8l3 8M166 96l3 -8l3 8M184 96l3 -8l3 8" fill="none" stroke={GREEN} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  nuit: () => (
    <>
      <path d="M168 14a12 12 0 1 0 10 20a10 10 0 0 1 -10 -20" fill="#F3CF7A" />
      <Dog pose="dort" x={92} y={GROUND - 11} />
      <Basket x={99} />
    </>
  ),
  seul: () => (
    <>
      <Door x={152} />
      <Dog pose="couche" x={66} y={GROUND - 7} />
      <Basket x={68} />
    </>
  ),
  panier: () => (
    <>
      <Dog pose="couche" x={112} y={GROUND - 7} />
      <Basket x={114} />
      <Arrow d="M12 54q22 -16 40 6" />
    </>
  ),
  chiens: () => (
    <>
      <Dog pose="debout" x={44} y={GROUND} />
      <Dog pose="debout" x={158} y={GROUND} flip friend />
    </>
  ),
  bruits: () => (
    <>
      <Dog pose="assis" x={48} y={GROUND} />
      <path d="M154 50q-10 12 0 24M165 42q-18 20 0 40M176 34q-26 28 0 56" fill="none" stroke="#B3261E" strokeWidth="2" strokeLinecap="round" />
      <Arrow d="M80 104h62" dashed both />
    </>
  ),
  voiture: () => (
    <>
      <path d="M22 86V68Q22 62 28 61L50 57L70 34Q73 31 78 31H132Q137 31 140 35L156 57L172 61Q178 63 178 69V86Z" fill={GREEN} />
      <path d="M62 57L79 38H102V57ZM108 38H130L145 57H108Z" fill="#DCEBE6" />
      <svg x="62" y="36" width="83" height="21" viewBox="62 36 83 21">
        <g transform="translate(72 90) scale(.72)">
          <Dog pose="assis" x={0} y={0} />
        </g>
      </svg>
      <path d="M102 31H108V57H102Z" fill={GREEN} />
      {[58, 144].map((x) => (
        <g key={x}>
          <circle cx={x} cy="86" r="10" fill={INK} />
          <circle cx={x} cy="86" r="4" fill="#DCEBE6" />
        </g>
      ))}
    </>
  ),
  traverse: () => (
    <>
      <path d="M118 96H240V108H118Z" fill="#8C9692" />
      <path d="M126 102h12M148 102h12M170 102h12M192 102h12" stroke="#FFFFFF" strokeWidth="2.4" />
      <Leash from={[86, 54]} to={[66, 51]} slack={8} />
      <Person x={94} y={GROUND} hand={[86, 54]} bend={3} flip />
      <Dog pose="assis" x={48} y={GROUND} />
      <Arrow d="M126 74h48" dashed />
    </>
  ),
  flair: () => (
    <>
      <Dog pose="flaire" x={58} y={GROUND} />
      <Treat x={122} y={93} />
      <Treat x={142} y={94} />
      <Treat x={166} y={93} />
    </>
  ),
  gobelets: () => (
    <>
      <Dog pose="assis" x={44} y={GROUND} />
      {[94, 126, 158].map((x) => (
        <path key={x} d={`M${x} 96l3 -26h12l3 26z`} fill={BLUE} />
      ))}
      <Treat x={135} y={56} />
      <Arrow d="M135 34v12" />
    </>
  ),
  parcours: () => (
    <>
      <Dog pose="marche" x={46} y={GROUND} />
      <rect x="104" y="87" width="24" height="9" rx="3" fill="#35556F" />
      <path d="M150 96V70H180V96" fill="none" stroke="#BF5519" strokeWidth="3.4" strokeLinejoin="round" />
      <Arrow d="M100 60q20 -20 40 -1" dashed />
    </>
  ),
  'ping-pong': () => (
    <>
      <Person x={20} y={GROUND} hand={[36, 62]} bend={3} flip />
      <Dog pose="marche" x={94} y={GROUND} />
      <Person x={178} y={GROUND} hand={[162, 62]} bend={3} />
      <Arrow d="M66 24h62" dashed both />
    </>
  ),
  macher: () => (
    <>
      <Dog pose="couche" x={66} y={GROUND} />
      <Carrot />
    </>
  ),
  'macher-froid': () => (
    <>
      <Dog pose="couche" x={66} y={GROUND} />
      <Carrot />
      <Snow x={172} y={30} />
      <Snow x={150} y={48} />
    </>
  ),
}

export const hasScene = (scene: string) => scene in SCENES

/** Illustration d’un exercice, d’un jeu ou d’une chose à mâcher. Décorative : le texte dit la même chose. */
export function Illustration({ scene, className = '' }: { scene: string; className?: string }) {
  const { dog } = useData()
  return <Scene scene={scene} name={dog.unnamed ? 'Viens' : dog.name} className={`rounded-field bg-bg ${className}`} />
}

/** La même scène posée sur un terrain (« La piste ») : sans cadre, sur un sol en pointillés qui va jusqu’aux bords. */
export function TerrainScene({ scene, className = '', clair = false }: { scene: string; className?: string; /** Sur le vert foncé de « Bravo ». */ clair?: boolean }) {
  const { dog } = useData()
  return <Scene scene={scene} name={dog.unnamed ? 'Viens' : dog.name} ground={clair ? 'rgba(255,255,255,.75)' : 'rgba(20,63,56,.32)'} className={`overflow-visible ${className}`} />
}

/**
 * Le dessin lui-même, sans rien lire des données : il sert aussi avant la connexion. `ground` : la couleur du sol en pointillés.
 * Billy vit (T-143) : il arrive en marchant la première fois, puis remue la queue et cligne des yeux, moins de 5 s en tout.
 * Le toucher le fait recommencer : un clin d’œil, jamais nécessaire, donc rien pour VoiceOver.
 */
export function Scene({ scene, name, ground, className = '' }: { scene: string; name: string; ground?: string; className?: string }) {
  const draw = SCENES[scene]
  const fresh = useFirstShow(scene)
  const [touched, setTouched] = useState(0)
  if (!draw) return null
  return (
    <svg key={touched} viewBox="0 0 200 112" aria-hidden="true" onClick={() => setTouched((n) => n + 1)} className={`scene ${fresh || touched ? 'scene-neuve' : ''} block w-full ${className}`}>
      <defs>
        <marker id="fleche" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1,1 L9,5 L1,9" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
        <marker id="fleche-debut" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M9,1 L1,5 L9,9" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>
      {ground ? <line x1="-400" y1={GROUND} x2="600" y2={GROUND} stroke={ground} strokeWidth="2" strokeLinecap="round" strokeDasharray="0.1 5" /> : <line x1="0" y1={GROUND} x2="200" y2={GROUND} stroke="#D3D9D6" strokeWidth="2" />}
      {draw(name)}
    </svg>
  )
}
