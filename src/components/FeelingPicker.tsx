import { Face } from '../features/journal/Face'
import { FEELINGS, type Feeling } from '../lib/moment'

/** « Comment c’était ? » : trois visages, un seul choix ; un second toucher l’enlève. */
export function FeelingPicker({ value, onChange, disabled = false }: { value?: string; onChange: (feeling: Feeling | undefined) => void; disabled?: boolean }) {
  return (
    <div role="group" aria-label="Comment c’était ?" className="grid grid-cols-3 gap-2 [.texte-tres-grand_&]:grid-cols-1">
      {FEELINGS.map((f) => {
        const on = value === f.value
        return (
          <button key={f.value} type="button" aria-pressed={on} disabled={disabled} onClick={() => onChange(on ? undefined : f.value)} className={`tap flex min-h-24 flex-col items-center justify-center gap-1.5 [.texte-tres-grand_&]:min-h-14 [.texte-tres-grand_&]:flex-row [.texte-tres-grand_&]:gap-3 rounded-field border-2 border-solid px-1 text-size-medium font-bold text-text ${on ? 'border-primary bg-primary-soft' : 'border-line-strong bg-surface'}`}>
            <Face feeling={f.value} size={36} />
            {f.label}
          </button>
        )
      })}
    </div>
  )
}
