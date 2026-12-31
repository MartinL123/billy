import { useId, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react'
import { pickerText } from '../lib/dates'
import { Terrain } from './Terrain'

interface FormScreenProps {
  title: string
  submitLabel: string
  onCancel: () => void
  onSubmit: () => void
  busy?: boolean
  children: ReactNode
  /** À partir de l’iPad : la colonne de droite, au-dessus du bouton. Sur téléphone, à la suite. */
  side?: ReactNode
  /** Formulaire long : à partir de l’iPad, le bouton est en haut à droite, toujours visible en arrivant. */
  long?: boolean
}

/** La barre du haut d’un formulaire : « Annuler », aligné sur les champs, et le titre centré ; à partir de l’iPad, le titre en grand dessous. */
export function FormBar({ title, onCancel }: { title: string; onCancel: () => void }) {
  return (
    <header className="screen-bar flex items-center justify-between px-5 md:px-page md:flex-col md:items-start md:gap-1 [.texte-grand_&]:gap-2 [.texte-tres-grand_&]:flex-col [.texte-tres-grand_&]:items-start">
      <button type="button" onClick={onCancel} className="btn-text -ml-1 min-w-[76px] shrink-0 justify-start">
        Annuler
      </button>
      <h1 className="min-w-0 text-center text-size-large leading-tight font-bold md:text-left md:title-screen [.texte-tres-grand_&]:text-left">{title}</h1>
      <div className="w-[76px] md:hidden [.texte-tres-grand_&]:hidden" />
    </header>
  )
}

/** Formulaire plein écran : « Annuler » en haut à gauche, titre centré, bouton fixé en bas ; à partir de l’iPad, deux colonnes et le bouton à la suite. */
export function FormScreen({ title, submitLabel, onCancel, onSubmit, busy, children, side, long }: FormScreenProps) {
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!busy) onSubmit()
  }
  return (
    <form onSubmit={submit} noValidate className="relative mx-auto max-w-page">
      <FormBar title={title} onCancel={onCancel} />
      <Terrain />
      <main className="flex flex-col gap-5 px-5 pt-2 pb-safe-30 md:px-page md:pt-6 md:pb-10">
        <div className="cols">
          <div className="col">{children}</div>
          <div className="col">
            {side}
            <div className={`dock ${long ? 'md:absolute md:inset-x-auto md:top-safe-12 md:right-(--gutter) md:bottom-auto md:w-60' : ''}`}>
              <div className="dock-in">
                <button type="submit" disabled={busy} aria-busy={busy || undefined} className="btn btn-main w-full">
                  {submitLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </form>
  )
}

export function Optional() {
  return <span className="font-normal text-muted"> (facultatif)</span>
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: ReactNode
  error?: string
}

export function TextField({ label, error, className = '', ...input }: TextFieldProps) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-size-regular font-semibold">
        {label}
      </label>
      {input.type === 'date' || input.type === 'time' ? (
        <NativePickerInput id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-err` : undefined} className={`field ${error ? 'border-danger' : ''} ${className}`} {...input} type={input.type as 'date' | 'time'} value={String(input.value ?? '')} />
      ) : (
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className={`field ${error ? 'border-danger' : ''} ${className}`}
          {...input}
        />
      )}
      {error && (
        <div id={`${id}-err`} role="alert" className="text-sm font-medium text-danger">
          {error}
        </div>
      )}
    </div>
  )
}

interface SegmentedProps<T extends string> {
  legend: ReactNode
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  hint?: ReactNode
}

/** Choix exclusif court (récurrence, catégorie). */
export function Segmented<T extends string>({ legend, options, value, onChange, hint }: SegmentedProps<T>) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-2.5 p-0 text-size-regular font-semibold">{legend}</legend>
      {/* Texte agrandi : un choix par ligne, sinon les mots se chevauchent (R-056). */}
      <div className="grid gap-1 rounded-field bg-placeholder p-1 [.texte-tres-grand_&]:grid-cols-1! max-[359px]:[.texte-grand_&]:grid-cols-2!" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((option) => {
          const active = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`min-h-12 rounded-[10px] border-0 px-1 text-size-large ${active ? 'bg-primary font-bold text-white' : 'bg-transparent font-semibold text-body'}`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {hint && <div className="mt-2 text-size-caption text-muted">{hint}</div>}
    </fieldset>
  )
}

interface NativePickerInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value'> {
  type: 'date' | 'time'
  value: string
  /** Texte affiché sans valeur. */
  placeholder?: string
}

/**
 * Un champ date ou heure (R-050, R-051) : le sélecteur natif (la roue de l'iPhone) reste, mais invisible, posé sur un
 * affichage à la française (« 19 h 30 », « 19 octobre 2026 »), quelle que soit la langue de l'appareil.
 */
export function NativePickerInput({ type, value, placeholder, className = '', ...input }: NativePickerInputProps) {
  const shown = pickerText(type, value, placeholder ?? (type === 'time' ? 'Choisir une heure' : 'Choisir une date'))
  return (
    <span className={`relative flex items-center overflow-hidden focus-within:ring-2 focus-within:ring-primary ${className}`}>
      <span aria-hidden="true" className={`pointer-events-none truncate ${value ? '' : 'text-muted'}`}>
        {shown}
      </span>
      <input {...input} type={type} value={value} className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0" />
    </span>
  )
}

/** Interrupteur natif de Safari (17.4 et plus) : `<input type="checkbox" switch>`, que React et TypeScript ne connaissent pas encore. */
export const SWITCH = { switch: '' } as Record<string, string>
