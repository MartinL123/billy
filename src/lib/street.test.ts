import { describe, expect, it, vi } from 'vitest'
import { communeFromAddress, NOMINATIM_GAP_MS, nominatimTurn, placeFromNominatim, placeFromSearch, roadFromNominatim, spotFromNominatim, streetFromNominatim } from './street'

describe('nom de la rue', () => {
  it('prend la rue, puis le chemin piéton, puis le parc', () => {
    expect(streetFromNominatim({ address: { road: 'Rue de Rivoli', city: 'Paris' } })).toBe('Rue de Rivoli')
    expect(streetFromNominatim({ address: { pedestrian: 'Quai de l’Hôtel de Ville' } })).toBe('Quai de l’Hôtel de Ville')
    expect(streetFromNominatim({ address: { park: 'Square Jean XXIII', city: 'Paris' } })).toBe('Square Jean XXIII')
  })

  it('rien si inconnu', () => {
    expect(streetFromNominatim({ address: { city: 'Paris' } })).toBeUndefined()
    expect(streetFromNominatim(null)).toBeUndefined()
    expect(streetFromNominatim({ address: { road: '  ' } })).toBeUndefined()
  })
  it('nom de la commune', () => {
    expect(communeFromAddress({ address: { village: 'Bourg-en-Test', county: 'Test' } })).toBe('Bourg-en-Test')
    expect(communeFromAddress({ address: { city: 'Paris', suburb: 'Marais' } })).toBe('Paris')
    expect(communeFromAddress({ address: {} })).toBeUndefined()
  })
})

describe('T-102 : rues et lieux traversés', () => {
  it('la rue : les voies seulement, jamais le parc', () => {
    expect(roadFromNominatim({ address: { road: 'Rue des Lilas', park: 'Parc des Hirondelles' } })).toBe('Rue des Lilas')
    expect(roadFromNominatim({ address: { square: 'Place de la Fontaine' } })).toBe('Place de la Fontaine')
    expect(roadFromNominatim({ address: { park: 'Parc des Hirondelles' } })).toBeUndefined()
  })

  it('le lieu : l’objet trouvé (leisure) ou le parc qui contient le point', () => {
    expect(placeFromNominatim({ category: 'leisure', type: 'park', name: 'Square du Héron', address: {} })).toEqual({ name: 'Square du Héron', kind: 'square' })
    expect(placeFromNominatim({ category: 'leisure', type: 'dog_park', name: 'Espace canin des Saules' })).toEqual({ name: 'Espace canin des Saules', kind: 'canin' })
    expect(placeFromNominatim({ category: 'highway', type: 'residential', name: 'Rue des Lilas', address: { road: 'Rue des Lilas', park: 'Parc des Hirondelles' } })).toEqual({ name: 'Parc des Hirondelles', kind: 'parc' })
    expect(placeFromNominatim({ category: 'amenity', type: 'cafe', name: 'Le Café du Coin', address: { road: 'Rue des Lilas' } })).toBeUndefined()
  })
})

describe('file d’attente de Nominatim', () => {
  it('une requête par seconde au plus, dans l’ordre', async () => {
    vi.useFakeTimers()
    try {
      const times: number[] = []
      const ask = (n: number) => nominatimTurn(async () => (times.push(Date.now()), n))
      const all = Promise.all([ask(1), ask(2), ask(3)])
      await vi.runAllTimersAsync()
      expect(await all).toEqual([1, 2, 3])
      expect(times[1]! - times[0]!).toBeGreaterThanOrEqual(NOMINATIM_GAP_MS)
      expect(times[2]! - times[1]!).toBeGreaterThanOrEqual(NOMINATIM_GAP_MS)
    } finally {
      vi.useRealTimers()
    }
  })

  it('une tâche en échec ne bloque pas les suivantes', async () => {
    vi.useFakeTimers()
    try {
      const failed = nominatimTurn(() => Promise.reject(new Error('réseau')))
      const next = nominatimTurn(async () => 'ok')
      failed.catch(() => undefined)
      await vi.runAllTimersAsync()
      await expect(failed).rejects.toThrow('réseau')
      expect(await next).toBe('ok')
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('arrêt dans un parc (T-103)', () => {
  it('la rue et le parc, ou aucun parc', () => {
    expect(spotFromNominatim({ category: 'leisure', type: 'park', name: 'Square des Tilleuls', address: { road: 'Rue Haute' } })).toEqual({ street: 'Rue Haute', park: 'Square des Tilleuls' })
    expect(spotFromNominatim({ address: { road: 'Rue Haute' } })).toEqual({ street: 'Rue Haute', park: '' })
    // Une aire de jeux n’est pas un parc où l’on joue avec son chien.
    expect(spotFromNominatim({ category: 'leisure', type: 'playground', name: 'Aire Pivert' })).toEqual({ park: '' })
  })
})

describe('T-124 · l’adresse d’un proche', () => {
  it('la première réponse de la recherche, 5 décimales', () => {
    expect(placeFromSearch([{ lat: '47.218412345', lon: '-1.553612345' }, { lat: '1', lon: '1' }])).toEqual({ lat: 47.21841, lng: -1.55361 })
    expect(placeFromSearch([])).toBeUndefined()
    expect(placeFromSearch(null)).toBeUndefined()
  })
})
