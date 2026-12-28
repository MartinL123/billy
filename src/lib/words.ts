/**
 * Coupe un titre avant son dernier mot, sans la ponctuation qui le suit (« Ça va\u00a0? » : « Ça », « va », «\u00a0? »).
 */
export function splitLast(title: string): [string, string, string] {
  const [, core = title, tail = ''] = /^(.*?)([\s\u00a0]*[.?!:]*)$/su.exec(title) ?? []
  const at = Math.max(core.lastIndexOf(' '), core.lastIndexOf('\u00a0'))
  return [core.slice(0, at + 1), core.slice(at + 1), tail]
}
