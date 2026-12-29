import { useState } from 'react'
import { NativePickerInput } from '../../components/Form'
import { ConfirmSheet, Sheet } from '../../components/Sheet'
import { DangerButton } from '../../components/Buttons'
import { useToast } from '../../components/Toast'
import { deleteWeight, newId, saveWeight } from '../../firebase/db'
import type { Weight, WithId } from '../../firebase/types'
import { formatShort, isValidISO, type ISODate } from '../../lib/dates'

export const formatKg = (kg: number) => kg.toFixed(1).replace('.', ',')

function parseKg(raw: string): number | undefined {
  const kg = Number(raw.trim().replace(',', '.'))
  return raw.trim() && Number.isFinite(kg) && kg > 0 && kg < 150 ? Math.round(kg * 100) / 100 : undefined
}

interface WeightSheetProps {
  today: ISODate
  weights: WithId<Weight>[]
  /** Pesée à corriger ; absente pour une nouvelle pesée. */
  editing?: WithId<Weight>
  onClose: () => void
}

/** Ajout rapide d’une pesée : poids (clavier numérique) + date. */
export function WeightSheet({ today, weights, editing, onClose }: WeightSheetProps) {
  const [raw, setRaw] = useState(editing ? formatKg(editing.kg) : '')
  const [date, setDate] = useState(editing?.date ?? today)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const toast = useToast()

  const previous = weights.find((w) => w.id !== editing?.id && w.date <= date)
  const kg = parseKg(raw)
  const delta = kg !== undefined && previous ? Math.round((kg - previous.kg) * 100) / 100 : undefined

  const save = () => {
    if (kg === undefined) return setError('Entrez un poids en kilos, par exemple 11,8.')
    if (!isValidISO(date) || date > today) return setError('Choisissez une date, aujourd’hui ou avant.')
    // Le champ montre un seul chiffre après la virgule : sans changement, la pesée garde sa valeur exacte (11,85 kg).
    saveWeight(editing?.id ?? newId('weights'), { date, kg: editing && raw === formatKg(editing.kg) ? editing.kg : kg })
    onClose()
  }

  return (
    <Sheet label={editing ? 'Modifier la pesée' : 'Ajouter une pesée'} onClose={onClose}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="title-section">{editing ? 'Modifier la pesée' : 'Nouvelle pesée'}</h2>
          {previous && <span className="text-sm text-muted">Dernière : {formatKg(previous.kg)} kg</span>}
        </div>

        <div className="flex gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <label htmlFor="kg" className="text-size-regular font-semibold">
              Poids
            </label>
            <div className="flex h-16 items-center gap-2 rounded-field border-2 border-primary bg-surface px-4">
              <input
                id="kg"
                type="text"
                inputMode="decimal"
                autoFocus
                autoComplete="off"
                placeholder="0,0"
                value={raw}
                onChange={(e) => {
                  setRaw(e.target.value.replace(/[^\d.,]/g, ''))
                  setError('')
                }}
                aria-invalid={error ? true : undefined}
                className="min-h-[52px] min-w-0 flex-1 border-0 bg-transparent px-5 text-center font-display text-size-large font-bold text-text outline-none"
              />
              <span className="text-size-large font-semibold text-muted">kg</span>
            </div>
          </div>
          <div className="flex w-[150px] flex-col gap-1.5">
            <label htmlFor="kg-date" className="text-size-regular font-semibold">
              Date
            </label>
            <NativePickerInput id="kg-date" type="date" max={today} value={date} onChange={(e) => setDate(e.target.value)} className="field h-16 px-3" />
          </div>
        </div>

        {error ? (
          <div role="alert" className="text-sm font-medium text-danger">
            {error}
          </div>
        ) : (
          delta !== undefined &&
          previous && (
            <div className="text-sm font-semibold text-primary">
              {delta > 0 ? '+ ' : delta < 0 ? '− ' : ''}
              {formatKg(Math.abs(delta))} kg depuis le {formatShort(previous.date)}
            </div>
          )
        )}

        <button type="submit" className="btn btn-main">
          Enregistrer
        </button>
        {editing && <DangerButton onClick={() => setConfirmDelete(true)}>Supprimer cette pesée</DangerButton>}
      </form>
      {editing && confirmDelete && (
        // T-106 : confirmé avant d’agir ; R-063 : la suppression se rattrape encore (« Annuler » remet la pesée).
        <ConfirmSheet
          title={'Supprimer cette pesée\u00a0?'}
          message={`${formatKg(editing.kg)} kg le ${formatShort(editing.date)}.`}
          confirmLabel="Supprimer"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            const removed = { date: editing.date, kg: editing.kg }
            deleteWeight(editing.id)
            toast('Pesée supprimée', { label: 'Annuler', run: () => saveWeight(editing.id, removed) })
            setConfirmDelete(false)
            onClose()
          }}
        />
      )}
    </Sheet>
  )
}
