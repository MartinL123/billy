import { APP_NAME } from '../../appName'
import { loadFile } from '../../firebase/files'
import { cover, fitText, loadImage } from '../../lib/canvas'
import { POSTCARD_H as H, POSTCARD_W as W } from '../../lib/postcard'
import { wrapLines } from '../../lib/souvenirCard'

/**
 * Le dessin de la carte souvenir (T-143, maquette « Partager un souvenir ») : 1080 × 1350. En haut la photo (sans photo,
 * la phrase en grand sur le terrain du Journal), la colline et sa piste, puis le nom du chien, la phrase, la date et
 * « Flair ». Aucun lieu n’est ajouté.
 */

export const DISPLAY = '"Bricolage Grotesque Variable", system-ui, sans-serif'
export const SANS = '"Figtree Variable", system-ui, sans-serif'
/** Les couleurs du style « La piste » ; un canvas ne lit pas les variables CSS. */
export const C = { text: '#18201E', discret: '#4A5551', primary: '#1E5A50', paper: '#FFFFFF', ciel: '#B7D2E8', encre: '#1B4585' }
export const LEFT = 72
export const WIDTH = W - 2 * LEFT
const FOOT = H - 72

export interface SouvenirInput {
  /** La photo en pleine définition ; absente, la phrase prend sa place. */
  photoFileId?: string
  /** La phrase à écrire ; vide si on ne la montre pas. */
  phrase: string
  title: string
  dateLine: string
}

export async function photoOf(fileId: string): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(await loadFile(fileId))
  try {
    return await loadImage(url)
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** La colline : tout ce qui est sous elle devient blanc, et la piste en pointillés la suit (même tracé que `Terrain`). */
export function crest(ctx: CanvasRenderingContext2D, top: number, height: number) {
  const x = (v: number) => (v * W) / 390
  const y = (v: number) => top + (v * height) / 40
  ctx.beginPath()
  ctx.moveTo(0, y(34))
  ctx.bezierCurveTo(x(60), y(12), x(120), y(12), x(200), y(28))
  ctx.bezierCurveTo(x(280), y(44), x(335), y(42), W, y(16))
  ctx.lineTo(W, H)
  ctx.lineTo(0, H)
  ctx.closePath()
  ctx.fillStyle = C.paper
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(0, y(22))
  ctx.bezierCurveTo(x(60), y(0), x(120), y(0), x(200), y(16))
  ctx.bezierCurveTo(x(280), y(32), x(335), y(30), W, y(4))
  ctx.strokeStyle = C.encre
  ctx.lineWidth = 11
  ctx.lineCap = 'round'
  ctx.setLineDash([0.1, 32])
  ctx.stroke()
  ctx.setLineDash([])
}

/** La patte de Flair (celle de l’icône), dans un carré de `size`. */
function paw(ctx: CanvasRenderingContext2D, left: number, top: number, size: number) {
  ctx.save()
  ctx.translate(left, top)
  ctx.scale(size / 24, size / 24)
  for (const [cx, cy, rx, ry] of [[7, 8, 1.8, 2.3], [12, 6, 1.8, 2.3], [17, 8, 1.8, 2.3], [4.6, 12.6, 1.6, 2], [19.4, 12.6, 1.6, 2]] as const) {
    ctx.beginPath()
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fill(new Path2D('M12 11c-3 0-5.5 3.2-5.5 5.6 0 1.8 1.4 2.6 2.8 2.6 1.1 0 1.8-.6 2.7-.6s1.6.6 2.7.6c1.4 0 2.8-.8 2.8-2.6C17.5 14.2 15 11 12 11z'))
  ctx.restore()
}

/** Une image vierge de 1080 × 1350, et les polices de l’app prêtes (sinon le canvas prend celle du système). */
export async function newCard(): Promise<{ canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }> {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas indisponible')
  await Promise.all([`700 100px ${DISPLAY}`, `500 56px ${SANS}`].map((font) => document.fonts?.load(font).catch(() => undefined)))
  ctx.fillStyle = C.paper
  ctx.fillRect(0, 0, W, H)
  return { canvas, ctx }
}

/** Le bas de l’image : une ligne à gauche (la date), « Flair » à droite. */
export function footer(ctx: CanvasRenderingContext2D, line: string) {
  ctx.font = `700 58px ${DISPLAY}`
  const mark = ctx.measureText(APP_NAME).width
  ctx.fillStyle = C.primary
  ctx.fillText(APP_NAME, W - LEFT - mark, FOOT)
  paw(ctx, W - LEFT - mark - 78, FOOT - 54, 66)
  ctx.fillStyle = C.discret
  ctx.fillText(fitText(ctx, line, 500, SANS, 50, 36, WIDTH - mark - 120), LEFT, FOOT)
}

export const toJpeg = (canvas: HTMLCanvasElement) => new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('image vide'))), 'image/jpeg', 0.9))

export async function drawSouvenir(input: SouvenirInput): Promise<Blob> {
  const { canvas, ctx } = await newCard()
  // Une photo qui ne se charge pas arrête tout : jamais de carte sans la photo attendue.
  const photo = input.photoFileId ? await photoOf(input.photoFileId) : undefined

  const measure = (t: string) => ctx.measureText(t).width
  let y: number
  if (photo) {
    // La phrase tient sur deux lignes au plus ; la photo prend toute la place qui reste.
    ctx.font = `500 56px ${SANS}`
    const lines = wrapLines(input.phrase, WIDTH, 2, measure)
    const crestTop = 868 - Math.max(0, lines.length - 1) * 74 + (lines.length ? 0 : 74)
    cover(ctx, photo, 0, 0, W, crestTop + 100)
    crest(ctx, crestTop, 100)
    y = crestTop + 220
    ctx.fillStyle = C.text
    ctx.font = `500 56px ${SANS}`
    lines.forEach((line, i) => ctx.fillText(line, LEFT, y + 88 + i * 74))
  } else {
    const crestTop = 868
    ctx.fillStyle = C.ciel
    ctx.fillRect(0, 0, W, crestTop + 100)
    crest(ctx, crestTop, 100)
    ctx.fillStyle = C.text
    // Une phrase courte en très grand ; une longue plus petit, pour tenir.
    let size = 124
    let lines: string[] = []
    for (; size >= 72; size -= 4) {
      ctx.font = `700 ${size}px ${DISPLAY}`
      lines = wrapLines(input.phrase, WIDTH, Math.floor(700 / (size * 1.1)), measure)
      if (!lines.at(-1)?.endsWith('…')) break
    }
    if (size < 72) size = 72
    ctx.font = `700 ${size}px ${DISPLAY}`
    const step = size * 1.1
    const start = 450 - ((lines.length - 1) * step) / 2 + size * 0.35
    lines.forEach((line, i) => ctx.fillText(line, LEFT, start + i * step))
    y = crestTop + 230
  }

  ctx.fillStyle = C.text
  ctx.fillText(fitText(ctx, input.title, 700, DISPLAY, 100, 60, WIDTH), LEFT, y)

  footer(ctx, input.dateLine)
  return toJpeg(canvas)
}
