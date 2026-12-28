// Les gestes communs aux images dessinées par Flair (carte postale d’une balade, carte souvenir).

export const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('image illisible'))
    img.src = url
  })

/** Dessine l’image au format « cover » dans un rectangle. */
export function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight)
  const sw = w / scale
  const sh = h / scale
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h)
}

/** Le texte sur une ligne : la police rapetisse jusqu’à `min`, puis le texte se coupe avec « … ». */
export function fitText(ctx: CanvasRenderingContext2D, text: string, weight: number, family: string, max: number, min: number, width: number): string {
  let size = max
  ctx.font = `${weight} ${size}px ${family}`
  while (size > min && ctx.measureText(text).width > width) {
    size -= 2
    ctx.font = `${weight} ${size}px ${family}`
  }
  if (ctx.measureText(text).width <= width) return text
  let cut = text
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > width) cut = cut.slice(0, -1)
  return `${cut.trimEnd()}…`
}
