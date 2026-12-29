import { cover, fitText } from '../../lib/canvas'
import { POSTCARD_W as W } from '../../lib/postcard'
import { C, crest, DISPLAY, footer, LEFT, newCard, photoOf, SANS, toJpeg, WIDTH } from './souvenirImage'

/** Le haut de l’image (px), et le trait blanc entre deux photos. */
const TOP = 968
const GAP = 10

/** Où va chaque photo : une seule en grand, deux côte à côte, trois dont une haute, quatre en carré. */
export function mosaic(n: number): { x: number; y: number; w: number; h: number }[] {
  const w = (W - GAP) / 2
  const h = (TOP - GAP) / 2
  const right = w + GAP
  const low = h + GAP
  if (n <= 1) return [{ x: 0, y: 0, w: W, h: TOP }]
  if (n === 2) return [{ x: 0, y: 0, w, h: TOP }, { x: right, y: 0, w, h: TOP }]
  if (n === 3) return [{ x: 0, y: 0, w, h: TOP }, { x: right, y: 0, w, h }, { x: right, y: low, w, h }]
  return [{ x: 0, y: 0, w, h }, { x: right, y: 0, w, h }, { x: 0, y: low, w, h }, { x: right, y: low, w, h }]
}

/**
 * « Le mois de Billy » en image (T-143) : jusqu’à quatre photos, le mois, ses chiffres et « Flair ». Sans photo, les
 * chiffres prennent la place. Aucun lieu.
 */
export async function drawMonth({ photoFileIds, title, facts, ageLine }: { photoFileIds: string[]; title: string; facts: string[]; ageLine: string }): Promise<Blob> {
  const { canvas, ctx } = await newCard()
  const loaded = (await Promise.allSettled(photoFileIds.slice(0, 4).map(photoOf))).flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
  // Une photo perdue ne bloque pas le mois ; aucune qui se charge, c’est le réseau : on le dit.
  if (photoFileIds.length && !loaded.length) throw new Error('photos indisponibles')

  if (loaded.length) {
    mosaic(loaded.length).forEach((box, i) => cover(ctx, loaded[i]!, box.x, box.y, box.w, box.h))
  } else {
    ctx.fillStyle = C.ciel
    ctx.fillRect(0, 0, W, TOP)
    ctx.fillStyle = C.text
    facts.forEach((fact, i) => ctx.fillText(fitText(ctx, fact, 700, DISPLAY, 124, 72, WIDTH), LEFT, 470 - (facts.length - 1) * 75 + i * 150))
  }
  crest(ctx, TOP - 100, 100)

  ctx.fillStyle = C.text
  ctx.fillText(fitText(ctx, title, 700, DISPLAY, 100, 56, WIDTH), LEFT, TOP + 112)
  if (loaded.length && facts.length) {
    ctx.fillStyle = C.text
    ctx.fillText(fitText(ctx, facts.join(', '), 500, SANS, 54, 36, WIDTH), LEFT, TOP + 200)
  }
  footer(ctx, ageLine)
  return toJpeg(canvas)
}
