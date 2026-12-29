import type { CSSProperties, ReactNode } from 'react'

// Billy et son maître (T-131, révision du 28 décembre 2026) : profil élancé, poitrail blanc, collier bleu.
// Le sol est à y = 0. Le chien est dessiné quatre fois plus grand que la scène, puis réduit.
// Les classes `chien-…` (T-143) : ce qui bouge, dans src/index.css. Sans elles, ou avec « Réduire les animations », le dessin est le même, immobile.

interface Coat {
  fur: string
  /** Les pattes du fond. */
  shade: string
  ear: string
  light: string
  collar: string
}
const BILLY: Coat = { fur: '#C08A52', shade: '#A06C3B', ear: '#8A5A30', light: '#F6EFE4', collar: '#2559A8' }
/** L’autre chien d’une rencontre. */
const FRIEND: Coat = { fur: '#8C9692', shade: '#737D79', ear: '#5A6662', light: '#D9DEDB', collar: '#7A3408' }

const NOSE = '#1C1A18'
const MEDAL = '#F3CF7A'
const SKIN = '#B57B55'
const HAIR = '#2A211C'
const TOP = '#1E5A50'
const SLEEVE = '#2A7265'
const TROUSERS = '#22403A'
const TROUSERS_BACK = '#2B4F47'
const SHOE = '#F6EFE4'
const CARROT = '#BF5519'

/** Une partie qui tourne autour de l’articulation (`x`, `y`). */
const Joint = ({ part, x, y, children }: { part: string; x: number; y: number; children: ReactNode }) => (
  <g className={part} style={{ transformOrigin: `${x}px ${y}px` } as CSSProperties}>
    {children}
  </g>
)

function Head({ x, y, turn = 0, coat, asleep = false }: { x: number; y: number; turn?: number; coat: Coat; asleep?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <Joint part="chien-tete" x={0} y={16}>
        <path d="M-4 6C-10 -14 0 -34 22 -38C36 -40 46 -34 52 -24C62 -20 76 -18 82 -14C87 -10 86 -2 81 1C72 6 56 8 44 9C36 18 22 26 8 26C2 22 -2 14 -4 6Z" fill={coat.fur} />
        <path d="M52 -4C62 -5 76 -6 86 -8C86 -3 84 0 81 1C72 6 56 8 44 9C44 4 47 -2 52 -4Z" fill={coat.light} />
        <path d="M76 -17C82 -18 88 -15 88 -11C88 -7 83 -6 79 -8C76 -10 75 -14 76 -17Z" fill={NOSE} />
        {asleep ? (
          <path d="M39 -19Q45 -15 51 -18" fill="none" stroke={NOSE} strokeWidth="3" strokeLinecap="round" />
        ) : (
          <Joint part="chien-oeil" x={46} y={-20}>
            <path d="M41 -21C44 -24 49 -23 50 -19C47 -17 43 -17 41 -21Z" fill={NOSE} />
          </Joint>
        )}
        <Joint part="chien-oreille" x={15} y={-32}>
          <path d="M18 -36C6 -34 -4 -22 -8 -4C-10 8 -8 22 0 27C10 28 18 16 22 2C26 -12 28 -26 18 -36Z" fill={coat.ear} />
        </Joint>
      </Joint>
    </g>
  )
}

const Paw = ({ x, coat }: { x: number; coat: Coat }) => <path d={`M${x - 1} -13H${x + 18}C${x + 21} -9 ${x + 28} -8 ${x + 28} 0H${x - 1}Z`} fill={coat.light} />
const FrontLeg = ({ x, fill }: { x: number; fill: string }) => <path d={`M${x - 10} -112C${x - 7} -76 ${x - 1} -50 ${x - 1} -1H${x + 17}C${x + 17} -50 ${x + 24} -76 ${x + 30} -112Z`} fill={fill} />
const BackLeg = ({ x, fill }: { x: number; fill: string }) => (
  <path d={`M${x - 8} -134C${x - 18} -96 ${x - 2} -78 ${x - 14} -52C${x - 14} -34 ${x - 7} -20 ${x - 7} -1H${x + 11}C${x + 10} -28 ${x + 6} -40 ${x + 10} -50C${x + 34} -68 ${x + 50} -84 ${x + 54} -112Z`} fill={fill} />
)
function Collar({ from: [x, y], to: [x2, y2], coat, medal = true }: { from: [number, number]; to: [number, number]; coat: Coat; medal?: boolean }) {
  return (
    <>
      <path d={`M${x} ${y}Q${(x + x2) / 2 + 5} ${(y + y2) / 2 + 7} ${x2} ${y2}`} fill="none" stroke={coat.collar} strokeWidth="12" />
      {medal && <circle cx={x2 - 6} cy={y2 + 9} r="5.5" fill={MEDAL} />}
    </>
  )
}

/** Debout, en marche (les pattes s’écartent) ou le nez au sol. */
function Standing({ coat, walking = false, sniffing = false }: { coat: Coat; walking?: boolean; sniffing?: boolean }) {
  const step = walking ? 10 : 0
  return (
    <>
      <Joint part="chien-queue" x={-80} y={-148}>
        <path d="M-96 -132C-122 -140 -142 -160 -148 -190C-149 -199 -138 -201 -135 -194C-126 -176 -104 -166 -58 -168L-50 -130Z" fill={coat.fur} />
      </Joint>
      <Joint part="chien-pas" x={-36} y={-116}>
        <BackLeg x={-52 + step} fill={coat.shade} />
        <Paw x={-58 + step} coat={coat} />
      </Joint>
      <Joint part="chien-pas chien-pas-2" x={96} y={-108}>
        <FrontLeg x={84 + step} fill={coat.shade} />
        <Paw x={84 + step} coat={coat} />
      </Joint>
      {sniffing ? (
        <>
          <path d="M-98 -136C-98 -158 -82 -169 -56 -168C-10 -167 30 -162 66 -166C100 -168 140 -144 164 -112L134 -70C126 -84 118 -92 112 -92C100 -84 84 -81 66 -82C34 -80 4 -92 -20 -100C-50 -104 -96 -104 -98 -136Z" fill={coat.fur} />
          <path d="M134 -70C126 -84 118 -96 108 -104C98 -96 84 -84 74 -82C90 -78 104 -82 112 -90C120 -88 126 -80 130 -74Z" fill={coat.light} />
        </>
      ) : (
        <>
          <path d="M-98 -136C-98 -158 -82 -169 -56 -168C-10 -167 30 -160 66 -168C92 -174 106 -190 118 -208L146 -178C140 -152 124 -138 116 -114C110 -96 88 -84 66 -82C34 -80 4 -92 -20 -100C-50 -104 -96 -104 -98 -136Z" fill={coat.fur} />
          <path d="M141 -164C134 -146 124 -134 116 -114C110 -96 96 -85 78 -83C92 -108 104 -140 122 -160Z" fill={coat.light} />
        </>
      )}
      <Joint part="chien-pas chien-pas-2" x={-66} y={-116}>
        <BackLeg x={-82 - step} fill={coat.fur} />
        <Paw x={-88 - step} coat={coat} />
      </Joint>
      <Joint part="chien-pas" x={68} y={-108}>
        <FrontLeg x={58 - step} fill={coat.fur} />
        <Paw x={58 - step} coat={coat} />
      </Joint>
      {sniffing ? <Collar from={[142, -138]} to={[122, -88]} coat={coat} medal={false} /> : <Collar from={[105, -192]} to={[141, -161]} coat={coat} />}
      {sniffing ? <Head x={146} y={-92} turn={46} coat={coat} /> : <Head x={118} y={-198} coat={coat} />}
    </>
  )
}

function Sitting({ coat, pawUp = false }: { coat: Coat; pawUp?: boolean }) {
  return (
    <>
      <Joint part="chien-queue chien-queue-sol" x={-50} y={-8}>
        <path d="M-50 -30C-84 -22 -108 -26 -130 -13C-137 -7 -131 2 -122 1C-100 -3 -80 0 -40 0Z" fill={coat.fur} />
      </Joint>
      <path d="M10 -100C18 -70 17 -44 17 -1H36C36 -44 44 -80 52 -100Z" fill={coat.shade} />
      <Paw x={18} coat={coat} />
      <path d="M48 -206C42 -184 28 -168 8 -152C-28 -122 -68 -86 -71 -42C-72 -14 -58 0 -40 0H8C20 -28 40 -54 58 -84C76 -112 82 -142 80 -176Z" fill={coat.fur} />
      <path d="M79 -166C80 -138 74 -110 58 -84C52 -92 50 -104 53 -120C56 -138 60 -152 64 -166Z" fill={coat.light} />
      {pawUp ? (
        <Joint part="chien-donne" x={42} y={-94}>
          <path d="M34 -106C52 -100 82 -102 104 -112L112 -96C92 -80 60 -72 38 -76Z" fill={coat.fur} />
          <path d="M100 -110L108 -115C120 -120 127 -106 117 -99L108 -93Z" fill={coat.light} />
        </Joint>
      ) : (
        <>
          <path d="M14 -112C26 -76 32 -44 32 -1H51C51 -44 58 -72 66 -98Z" fill={coat.fur} />
          <Paw x={33} coat={coat} />
        </>
      )}
      <path d="M-46 -68C-20 -88 14 -72 15 -44C15 -28 6 -18 -2 -13H16C28 -12 33 -6 33 0H-40C-66 -4 -72 -46 -46 -68Z" fill={coat.fur} />
      <path d="M-20 -77C4 -78 15 -60 15 -44C15 -28 6 -18 -2 -13" fill="none" stroke={coat.shade} strokeWidth="3" strokeLinecap="round" />
      <path d="M6 -13H16C28 -12 33 -6 33 0H6Z" fill={coat.light} />
      <Collar from={[38, -190]} to={[81, -172]} coat={coat} />
      <Head x={52} y={-208} turn={-2} coat={coat} />
    </>
  )
}

function Lying({ coat, asleep = false }: { coat: Coat; asleep?: boolean }) {
  return (
    <>
      <Joint part={asleep ? '' : 'chien-queue chien-queue-sol'} x={-100} y={-10}>
        <path d="M-104 -30C-126 -26 -146 -26 -164 -14C-170 -8 -164 1 -156 0C-136 -4 -116 0 -90 0Z" fill={coat.fur} />
      </Joint>
      {asleep ? (
        <>
          <path d="M60 -20H176C188 -18 192 -8 192 0H60Z" fill={coat.shade} />
          <path d="M168 -20H176C188 -18 192 -8 192 0H168Z" fill={coat.light} />
          <Joint part="chien-souffle" x={0} y={0}>
            <path d="M-112 -30C-110 -60 -86 -78 -52 -78C-14 -78 24 -74 52 -64C72 -56 90 -44 100 -26L96 0H-88C-104 0 -114 -12 -112 -30Z" fill={coat.fur} />
          </Joint>
        </>
      ) : (
        <>
          <path d="M46 -34C78 -30 108 -24 138 -20C148 -18 154 -10 154 0H50Z" fill={coat.shade} />
          <path d="M128 -21L138 -20C148 -18 154 -10 154 0H128Z" fill={coat.light} />
          <path d="M-112 -30C-110 -60 -86 -78 -52 -78C-14 -78 18 -80 44 -98C54 -106 60 -114 66 -124L102 -100C99 -68 92 -40 74 -20C64 -8 50 0 30 0H-88C-104 0 -114 -12 -112 -30Z" fill={coat.fur} />
          <path d="M100 -86C96 -60 88 -38 74 -20C66 -24 60 -32 62 -46C66 -62 74 -76 82 -88Z" fill={coat.light} />
          <path d="M28 -34C52 -26 84 -20 116 -18C126 -17 132 -9 132 0H28C10 -4 10 -30 28 -34Z" fill={coat.fur} />
          <path d="M106 -19L116 -18C126 -17 132 -9 132 0H106Z" fill={coat.light} />
        </>
      )}
      <path d="M-88 -52C-66 -72 -30 -64 -24 -38C-22 -24 -28 -16 -34 -11H-6C4 -11 8 -5 8 0H-84C-108 -6 -108 -36 -88 -52Z" fill={coat.fur} />
      <path d="M-66 -63C-42 -66 -26 -54 -24 -38C-22 -24 -28 -16 -34 -11" fill="none" stroke={coat.shade} strokeWidth="3" strokeLinecap="round" />
      <path d="M-14 -11H-6C4 -11 8 -5 8 0H-14Z" fill={coat.light} />
      {!asleep && <Collar from={[56, -111]} to={[101, -92]} coat={coat} />}
      {asleep ? <Head x={92} y={-34} turn={14} coat={coat} asleep /> : <Head x={70} y={-122} turn={2} coat={coat} />}
    </>
  )
}

export type Pose = 'debout' | 'marche' | 'flaire' | 'assis' | 'patte' | 'couche' | 'dort'

const POSES: Record<Pose, (coat: Coat) => ReactNode> = {
  debout: (coat) => <Standing coat={coat} />,
  marche: (coat) => <Standing coat={coat} walking />,
  flaire: (coat) => <Standing coat={coat} sniffing />,
  assis: (coat) => <Sitting coat={coat} />,
  patte: (coat) => <Sitting coat={coat} pawUp />,
  couche: (coat) => <Lying coat={coat} />,
  dort: (coat) => <Lying coat={coat} asleep />,
}

/** Le chien, tourné vers la droite. `y` : le sol de la scène. `mene` : la scène avance avec lui, il n’arrive pas seul. */
export function Dog({ pose, x, y, flip = false, friend = false, mene = false }: { pose: Pose; x: number; y: number; flip?: boolean; friend?: boolean; mene?: boolean }) {
  const moves = pose === 'marche' || pose === 'flaire'
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -0.25 : 0.25} .25)`}>
      <g className={`chien chien-${pose} ${moves ? 'chien-avance' : ''} ${moves && !mene ? 'chien-arrive' : ''}`}>{POSES[pose](friend ? FRIEND : BILLY)}</g>
    </g>
  )
}

const Torso = () => (
  <>
    <path d="M-2.2 -76H4.2V-68H-2.2Z" fill={SKIN} />
    <path d="M-6 -41C-6.6 -52 -7 -61 -4.6 -67C-3.2 -70 -1.6 -71 -.6 -71.4C1 -70 3.4 -70 4.8 -71.4C7.4 -70.6 9.2 -69 9.8 -65.6C10.8 -58 10.4 -50 10.4 -41Z" fill={TOP} />
    <path d="M-5.4 -83C-5.4 -88 -2.6 -90.6 1.4 -90.6C5.6 -90.6 8 -87.4 7.8 -83C7.6 -78.6 4.8 -75 1 -75C-2.6 -75 -4.6 -77.2 -5 -79.6L-6.2 -80.3Z" fill={SKIN} />
    <path d="M-5.8 -84.8C-6.2 -90 -2.6 -93 2 -93C7.4 -93 10 -89 9.4 -84C9 -80.6 7.8 -78 5.6 -77C5.2 -80.2 4.2 -83 2.4 -85.2C-.2 -84.6 -3 -84.4 -5.8 -84.8Z" fill={HAIR} />
  </>
)

/** Le bras, de l’épaule à la main. `bend` : le coude, plus ou moins plié. */
function Arm({ x, y, bend, palm }: { x: number; y: number; bend: number; palm: boolean }) {
  const kx = (1.5 + x) / 2 + bend / 2
  const ky = (-65 + y) / 2 + bend
  const angle = Math.atan2(y - ky, x - kx)
  const at = (n: number) => Math.round(n * 10) / 10
  return (
    <>
      <path d={`M1.5 -65Q${at(kx)} ${at(ky)} ${at(x - Math.cos(angle) * 3)} ${at(y - Math.sin(angle) * 3)}`} fill="none" stroke={SLEEVE} strokeWidth="5.8" />
      <circle cx="1.5" cy="-65" r="2.9" fill={SLEEVE} />
      <g transform={`translate(${x} ${y}) rotate(${Math.round((angle * 180) / Math.PI)})`}>
        {palm ? <path d="M-2 -2.2C1 -3 5 -3 6.4 -2.4C7.4 -1.6 6.8 -.4 5.8 -.2L6.6 .6C6.8 1.6 6 2 5 2C2 2.4 -1 2.4 -2 2.2Z" fill={SKIN} /> : <ellipse rx="3.4" ry="2.3" fill={SKIN} />}
      </g>
    </>
  )
}

/**
 * Le maître, tourné vers la gauche. `hand` : sa main dans la scène (sans elle, le bras tombe). `flip` : tourné vers la
 * droite. `kneeling` : un genou à terre, à la hauteur du chien.
 */
export function Person({ x, y, hand, bend = 4, palm = false, flip = false, kneeling = false }: { x: number; y: number; hand?: [number, number]; bend?: number; palm?: boolean; flip?: boolean; kneeling?: boolean }) {
  const hx = hand ? (flip ? x - hand[0] : hand[0] - x) : -5
  const hy = hand ? hand[1] - y : -40
  return (
    <g transform={`translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}`}>
      {kneeling ? (
        <>
          <path d="M6 -24C6 -14 7 -8 10 -4.4H28" fill="none" stroke={TROUSERS} strokeWidth="8.6" strokeLinejoin="round" />
          <path d="M27 -8.6H31.4C32.6 -4 32.4 -2 32 0H27Z" fill={SHOE} />
          <path d="M4 -23.5H-13L-12 -3" fill="none" stroke={TROUSERS_BACK} strokeWidth="8" strokeLinejoin="round" />
          <path d="M-16 -4H-8V0H-20.4C-20.6 -2.2 -18.4 -3.2 -16 -4Z" fill={SHOE} />
          <g transform="translate(0 21)">
            <Torso />
            <Arm x={hx} y={hy - 21} bend={bend} palm={palm} />
          </g>
        </>
      ) : (
        <>
          <path d="M-5.4 -43C-5.6 -28 -4.4 -14 -4.6 -2.5H.6C1.4 -16 2.2 -26 2.8 -38C4 -26 5.8 -14 6.4 -2.5H11.6C11.2 -18 10.4 -32 9.4 -43Z" fill={TROUSERS} />
          <path d="M-4.7 -3.6H.8V0H-9.2C-9.4 -2 -7 -2.8 -4.7 -3.6Z" fill={SHOE} />
          <path d="M6.3 -3.6H11.8V0H1.8C1.6 -2 4 -2.8 6.3 -3.6Z" fill={SHOE} />
          <Torso />
          <Arm x={hx} y={hy} bend={bend} palm={palm} />
        </>
      )}
    </g>
  )
}

/** Le panier, posé devant le chien couché. */
export const Basket = ({ x }: { x: number }) => (
  <path d={`M${x - 50} 84C${x - 50} 80 ${x - 46} 79 ${x - 42} 80C${x - 20} 86 ${x + 20} 86 ${x + 42} 80C${x + 46} 79 ${x + 50} 80 ${x + 50} 84V90C${x + 50} 94 ${x + 47} 96 ${x + 43} 96H${x - 43}C${x - 47} 96 ${x - 50} 94 ${x - 50} 90Z`} fill="#35556F" />
)

/** La laisse, du collier à la main. `slack` : plus elle pend, plus elle est détendue. */
export const Leash = ({ from: [x, y], to: [x2, y2], slack = 12 }: { from: [number, number]; to: [number, number]; slack?: number }) => (
  <path d={`M${x} ${y}Q${(x + x2) / 2} ${Math.max(y, y2) + slack} ${x2} ${y2}`} fill="none" stroke={CARROT} strokeWidth="1.8" />
)
