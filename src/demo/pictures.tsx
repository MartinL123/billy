import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Dog, Person } from '../features/training/dessin'
import { Bytes } from './firestore'
import type { osloDocs } from './oslo'

// T-159 : les « photos » d’Oslo sont des dessins, faits avec le chien et le maître de l’app. Un chien inventé n’a pas de
// vraie photo, et aucune ne ment sur ce qu’elle montre.

type Docs = ReturnType<typeof osloDocs>

const GROUND = 122
const Tree = ({ x, size = 1 }: { x: number; size?: number }) => (
  <g transform={`translate(${x} 104) scale(${size})`}>
    <rect x="-3" y="-30" width="6" height="32" fill="#8A5A30" />
    <circle cy="-46" r="24" fill="#2F8F6B" />
    <circle cx="-14" cy="-34" r="15" fill="#2A7F60" />
  </g>
)
const Outside = ({ children, sky = '#CFE3EE', grass = '#A9CDB0' }: { children: ReactNode; sky?: string; grass?: string }) => (
  <>
    <rect width="200" height="150" fill={sky} />
    <path d="M0 100Q50 92 100 99T200 96V150H0Z" fill={grass} />
    {children}
  </>
)

/** Un dessin par souvenir, dans leur ordre (voir `STORIES` dans oslo.ts). */
const MEMORIES: ReactNode[] = [
  <Outside key="nez">
    <Tree x={160} />
    <Tree x={24} size={0.7} />
    <Dog pose="flaire" x={82} y={GROUND} />
  </Outside>,
  <Outside key="bus" grass="#D3D9D6">
    <path d="M66 44H186Q192 44 192 50V98H60V50Q60 44 66 44Z" fill="#2559A8" />
    <path d="M70 54H94V74H70ZM100 54H124V74H100ZM130 54H154V74H130ZM160 54H184V74H160Z" fill="#E3EAF8" />
    <circle cx="86" cy="99" r="8" fill="#18201E" />
    <circle cx="166" cy="99" r="8" fill="#18201E" />
    <Dog pose="assis" x={50} y={GROUND + 12} />
  </Outside>,
  <Outside key="rappel" sky="#FCEFD3">
    <Tree x={30} size={0.8} />
    <Tree x={100} size={0.6} />
    <Dog pose="marche" x={66} y={GROUND} />
    <Person x={158} y={GROUND} hand={[138, 88]} bend={3} />
  </Outside>,
  <g key="sieste">
    <rect width="200" height="150" fill="#FBE6D4" />
    <path d="M0 112H200V150H0Z" fill="#E3B48C" />
    <ellipse cx="100" cy="124" rx="78" ry="12" fill="#35556F" />
    <Dog pose="dort" x={96} y={GROUND} />
  </g>,
  <Outside key="nala">
    <Tree x={102} />
    <Dog pose="debout" x={48} y={GROUND} />
    <Dog pose="debout" x={154} y={GROUND} flip friend />
  </Outside>,
]

const PORTRAIT = (
  <>
    <rect width="150" height="150" fill="#F7D58A" />
    <g transform="translate(4 44) scale(1.9)">
      <Dog pose="assis" x={18} y={62} />
    </g>
  </>
)

/** Un dessin, enregistré comme l’app enregistre une photo. */
function picture(id: string, width: number, drawing: ReactNode): Docs[number] {
  const svg = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} 150`} width={width * 6} height={900}>
      {drawing}
    </svg>,
  )
  const bytes = new TextEncoder().encode(svg)
  return [`files/${id}`, { mimeType: 'image/svg+xml', size: bytes.length, data: Bytes.fromUint8Array(bytes), kind: 'photo' }]
}

/** Oslo avec son portrait et un dessin par souvenir ; les lieux n’ont pas de nom. */
export function withPictures(docs: Docs): Docs {
  const files = [picture('portrait', 150, PORTRAIT), ...MEMORIES.map((drawing, i) => picture(`dessin-${i}`, 200, drawing))]
  let n = 0
  const dressed = docs.map(([path, data]): Docs[number] => {
    if (path === 'dog/billy') return [path, { ...data, photoFileId: 'portrait', photoThumbFileId: 'portrait' }]
    if (path.startsWith('entries/souvenir-') && n < MEMORIES.length) {
      const fileId = `dessin-${n++}`
      return [path, { ...data, photos: [{ fileId, thumbFileId: fileId }] }]
    }
    return [path, { ...data, commune: undefined }]
  })
  return [...dressed, ...files]
}
