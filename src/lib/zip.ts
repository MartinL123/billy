// T-140 : un fichier .zip sans compression (photos et PDF le sont déjà), pour « Exporter mes données ».
// Format : https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT, noms en UTF-8.

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

export function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff
  for (const byte of bytes) c = TABLE[(c ^ byte) & 0xff]! ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

/** Des champs de 2 ou 4 octets, petit bout d’abord. */
function record(...parts: [size: 2 | 4, value: number][]): Uint8Array {
  const out = new DataView(new ArrayBuffer(parts.reduce((sum, [size]) => sum + size, 0)))
  let at = 0
  for (const [size, value] of parts) {
    if (size === 2) out.setUint16(at, value, true)
    else out.setUint32(at, value, true)
    at += size
  }
  return new Uint8Array(out.buffer)
}

const UTF8 = 0x0800

/** Ajoute les fichiers un par un (un seul en mémoire à la fois), puis `finish` donne le .zip. */
export function zipBuilder(now: Date) {
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()
  const body: BlobPart[] = []
  const index: BlobPart[] = []
  const used = new Set<string>()
  let offset = 0
  let indexSize = 0

  /** « photo.jpg » déjà pris : « photo (2).jpg ». */
  const free = (path: string): string => {
    const dot = path.lastIndexOf('.')
    let name = path
    for (let n = 2; used.has(name.toLowerCase()); n++) name = `${path.slice(0, dot)} (${n})${path.slice(dot)}`
    used.add(name.toLowerCase())
    return name
  }

  return {
    async add(path: string, content: Blob | string): Promise<string> {
      const blob = typeof content === 'string' ? new Blob([content]) : content
      const crc = crc32(new Uint8Array(await blob.arrayBuffer()))
      const name = free(path)
      const nameBytes = new TextEncoder().encode(name)
      const common: [2 | 4, number][] = [[2, 20], [2, UTF8], [2, 0], [2, time], [2, date], [4, crc], [4, blob.size], [4, blob.size], [2, nameBytes.length], [2, 0]]
      const head = record([4, 0x04034b50], ...common)
      const entry = record([4, 0x02014b50], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset])
      body.push(head as BlobPart, nameBytes as BlobPart, blob)
      index.push(entry as BlobPart, nameBytes as BlobPart)
      offset += head.length + nameBytes.length + blob.size
      indexSize += entry.length + nameBytes.length
      return name
    },
    finish(): Blob {
      const end = record([4, 0x06054b50], [2, 0], [2, 0], [2, used.size], [2, used.size], [4, indexSize], [4, offset], [2, 0])
      return new Blob([...body, ...index, end as BlobPart], { type: 'application/zip' })
    },
  }
}
