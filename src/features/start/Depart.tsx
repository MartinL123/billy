import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { BackLink } from '../../components/BackLink'
import { FileImage } from '../../components/FileImage'
import { FilePicker } from '../../components/FilePicker'
import { NativePickerInput, TextField } from '../../components/Form'
import { CheckIcon, PhotoIcon } from '../../components/Icons'
import { Terrain } from '../../components/Terrain'
import { APP_NAME } from '../../appName'
import { answerQuestion, ensureMilestones, recordCare, updateDog } from '../../firebase/db'
import { errorText } from '../../firebase/errors'
import { deleteFile, saveImage } from '../../firebase/files'
import { useData } from '../../firebase/store'
import type { Dog } from '../../firebase/types'
import { isValidISO } from '../../lib/dates'
import { START_CHOICES, startSkills, type StartChoice } from '../../lib/depart'
import { dayText } from '../../lib/home'
import { lastDone } from '../../lib/health'
import { compressImage, PHOTO } from '../../lib/image'
import { LAST_CARES, type LastCareType } from '../../lib/lastCare'
import { isSenior } from '../../lib/questionnaire'
import { useToday } from '../../lib/useToday'

const STEPS = 3
const CARES = Object.keys(LAST_CARES) as LastCareType[]
const DATE_ERROR = 'Choisissez une date, aujourd’hui ou avant.'

/** Le cadre d’une question : retour, « 1 sur 3 », la question, et ses boutons toujours en bas. */
function StartStep({ step, title, text, onBack, onSubmit, submitLabel, disabled, extra, children }: { step: number; title: string; text?: string; onBack: () => void; onSubmit: () => void; submitLabel: string; disabled?: boolean; extra?: ReactNode; children: ReactNode }) {
  return (
    <form
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault()
        if (!disabled) onSubmit()
      }}
      className="md:bg-terrain"
    >
      <div className="mx-auto flex min-h-dvh max-w-page flex-col px-5 pt-safe-1 pb-safe-5 md:max-w-[760px] md:justify-center">
      <header className="flex items-center gap-3">
        <BackLink label="Retour" onClick={onBack} className="self-center" />
        <div role="progressbar" aria-label="Avancement" aria-valuemin={1} aria-valuemax={STEPS} aria-valuenow={step} aria-valuetext={`Question ${step} sur ${STEPS}`} className="flex flex-1 gap-1.5">
          {Array.from({ length: STEPS }, (_, i) => (
            <span key={i} className={`h-2 flex-1 rounded-full ${i < step ? 'bg-primary' : 'bg-white/70'}`} />
          ))}
        </div>
        <span aria-hidden="true" className="shrink-0 text-size-medium font-bold">
          {step} sur {STEPS}
        </span>
      </header>
      <main className="flex flex-1 flex-col gap-4 pt-5 md:flex-none md:gap-6">
        <div className="contents md:card md:flex md:flex-col md:gap-5 md:rounded-panel md:p-8">
          <Terrain className="terrain-tel">
            <div key={step} className="q-next flex flex-col gap-2">
              <h1 className="title-screen">{title}</h1>
              {text && <p className="text-size-large leading-[1.4] text-body">{text}</p>}
            </div>
          </Terrain>
          <div key={step} className="q-next flex flex-col gap-5">
            {children}
          </div>
        </div>
        <div className="mt-auto flex flex-col gap-2 pt-4 md:mt-0 md:flex-row-reverse md:items-center md:gap-4 md:pt-0 md:[&>.btn]:px-9">
          <button type="submit" disabled={disabled} className="btn btn-main">
            {submitLabel}
          </button>
          {extra}
        </div>
      </main>
      </div>
    </form>
  )
}

/**
 * Le départ (T-136, maquettes E-Questionnaire, E-Depart2, E-Depart3) : son nom, par quoi commencer, ses derniers soins.
 * Chaque réponse est enregistrée à « Continuer » : on peut quitter et reprendre. Le reste de son profil vient plus tard.
 */
export default function Depart() {
  const { dog, events } = useData()
  const today = useToday()
  const navigate = useNavigate()
  const answers = dog.questionnaire?.answers ?? {}
  const [step, setStep] = useState(answers.depart ? 3 : answers.nom && !dog.unnamed ? 2 : 1)
  const [name, setName] = useState(dog.unnamed ? '' : dog.name)
  const [birth, setBirth] = useState(dog.birthDate)
  const [choice, setChoice] = useState<StartChoice | undefined>(() => START_CHOICES.find((c) => c.value === answers.depart)?.value)
  const [dates, setDates] = useState<Record<LastCareType, string>>(() => ({ vaccin: lastDone(events, 'vaccin'), vermifuge: lastDone(events, 'vermifuge'), antiparasitaire: lastDone(events, 'antiparasitaire') }))
  const [errors, setErrors] = useState<{ name?: string; birth?: string; photo?: string; dates?: string }>({})
  const [sending, setSending] = useState(false)
  const birthId = useId()
  const past = (date: string) => isValidISO(date) && date <= today

  const go = (to: number) => {
    setErrors({})
    setStep(to)
    window.scrollTo(0, 0)
  }

  const choosePhoto = async (files: File[]) => {
    const file = files[0]
    if (!file) return
    setErrors({ ...errors, photo: undefined })
    setSending(true)
    try {
      const { full, thumb } = await compressImage(file, PHOTO)
      const [photoFileId, photoThumbFileId] = [await saveImage(full), await saveImage(thumb)]
      deleteFile(dog.photoFileId)
      deleteFile(dog.photoThumbFileId)
      updateDog({ photoFileId, photoThumbFileId })
    } catch (err) {
      setErrors({ ...errors, photo: errorText(err, 'Photo illisible.') })
    } finally {
      setSending(false)
    }
  }

  const saveIdentity = () => {
    const found = { ...(name.trim() ? {} : { name: 'Donnez le nom de votre chien.' }), ...(birth && !past(birth) ? { birth: DATE_ERROR } : {}) }
    setErrors(found)
    if (Object.keys(found).length) return
    answerQuestion('nom', 'ok', { name: name.trim(), birthDate: birth, 'questionnaire.answers.naissance': 'ok', 'questionnaire.answers.photo': 'ok' })
    // Ses 6 mois, son anniversaire : ajoutés à Santé, une seule fois.
    if (birth) ensureMilestones(events, name.trim(), { birth }, today)
    go(2)
  }

  const saveChoice = () => {
    if (!choice) return
    const skills = startSkills(choice, isSenior(birth, today))
    answerQuestion('depart', choice, skills ? { activeSkills: skills } : {})
    go(3)
  }

  const finish = (withDates: boolean) => {
    if (withDates && CARES.some((c) => dates[c] && !past(dates[c]))) return setErrors({ dates: DATE_ERROR })
    if (withDates)
      for (const c of CARES) {
        if (!dates[c]) continue
        recordCare(events, { type: c, title: LAST_CARES[c].title, date: dates[c], recurrence: LAST_CARES[c].recurrence })
        answerQuestion(c, 'ok')
      }
    updateDog({ 'questionnaire.essentialsAt': new Date().toISOString() } as Partial<Dog>)
    navigate('/bienvenue', { replace: true })
  }

  if (step === 1)
    return (
      <StartStep step={1} title={'Comment s’appelle votre chien\u00a0?'} onBack={() => navigate('/', { replace: true })} onSubmit={saveIdentity} submitLabel="Continuer" disabled={sending}>
        <div className="contents md:grid md:grid-cols-2 md:items-start md:gap-4">
        <TextField label="Son nom" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="off" autoCapitalize="words" />
        <div className="flex flex-col gap-1.5">
          <label htmlFor={birthId} className="text-size-regular font-semibold">
            Sa date de naissance
          </label>
          <NativePickerInput id={birthId} type="date" max={today} value={birth} onChange={(e) => setBirth(e.target.value)} aria-describedby={`${birthId}-aide`} className={`field ${errors.birth ? 'border-danger' : ''}`} />
          <p id={`${birthId}-aide`} className={`text-size-regular ${errors.birth ? 'font-medium text-danger' : 'text-muted'}`}>
            {errors.birth ?? 'Une date approximative convient.'}
          </p>
        </div>
        </div>
        <FilePicker accept="image/*" multiple={false} onFiles={(files) => void choosePhoto(files)} className="tap card flex min-h-20 items-center gap-3.5 p-4 text-left md:self-start md:border-2 md:border-dashed md:border-line-strong md:pr-8 md:shadow-none">
          <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-soft text-primary">{dog.photoThumbFileId ? <FileImage fileId={dog.photoThumbFileId} alt="" className="size-full" eager /> : <PhotoIcon size={24} />}</span>
          <span className="flex flex-col gap-0.5">
            <span className="text-size-large font-bold">{sending ? 'Un instant…' : dog.photoThumbFileId ? 'Changer sa photo' : 'Ajouter sa photo'}</span>
            <span className="text-size-regular text-muted">Facultatif</span>
          </span>
        </FilePicker>
        {errors.photo && (
          <p role="alert" className="text-size-regular font-medium text-danger">
            {errors.photo}
          </p>
        )}
      </StartStep>
    )

  if (step === 2)
    return (
      <StartStep step={2} title={`Par quoi commencer avec ${name.trim() || dog.name}\u00a0?`} text="Ce sera sa première mission." onBack={() => go(1)} onSubmit={saveChoice} submitLabel="Continuer" disabled={!choice}>
        <div role="radiogroup" aria-label="Par quoi commencer" className="flex flex-col gap-2.5 md:grid md:grid-cols-2 md:gap-3 md:[&>:last-child]:col-span-2">
          {START_CHOICES.map(({ value, label }) => {
            const on = choice === value
            return (
              <button key={value} type="button" role="radio" aria-checked={on} onClick={() => setChoice(value)} className={`tap flex min-h-16 items-center gap-3 rounded-field border-2 border-solid px-4 py-3 text-left text-size-large leading-[1.3] font-bold text-text ${on ? 'border-primary bg-primary-soft' : 'border-line-strong bg-surface'}`}>
                <span className="flex-1">{label}</span>
                <span aria-hidden="true" className={`flex size-7 shrink-0 items-center justify-center rounded-full ${on ? 'bg-primary text-white' : 'border-2 border-solid border-line-strong'}`}>
                  {on && <CheckIcon size={16} strokeWidth={3} />}
                </span>
              </button>
            )
          })}
        </div>
      </StartStep>
    )

  return (
    <StartStep
      step={3}
      title={'Ses derniers soins\u00a0?'}
      text={`${APP_NAME} vous dira quand les refaire. Laissez vide si vous ne savez pas.`}
      onBack={() => go(2)}
      onSubmit={() => finish(true)}
      submitLabel="Terminer"
      extra={
        <button type="button" onClick={() => finish(false)} className="btn-text min-h-11 self-center px-4">
          Plus tard
        </button>
      }
    >
      {CARES.map((c) => (
        <section key={c} className="card flex items-center gap-3 px-4 py-3 md:bg-bg md:shadow-none">
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-size-large font-bold">{LAST_CARES[c].label}</span>
            <span className="text-size-regular text-muted">{LAST_CARES[c].next}</span>
          </span>
          <CareDate label={LAST_CARES[c].question} value={dates[c]} max={today} onChange={(date) => setDates({ ...dates, [c]: date })} />
        </section>
      ))}
      {errors.dates && (
        <p role="alert" className="text-size-regular font-medium text-danger">
          {errors.dates}
        </p>
      )}
      <p className="text-size-regular leading-snug text-muted">Ces dates sont des repères{'\u00a0'}: son vétérinaire a le dernier mot.</p>
    </StartStep>
  )
}

/** La pastille d’une date : « Choisir », puis « 31 juillet ». Le sélecteur natif est posé dessus. */
function CareDate({ label, value, max, onChange }: { label: string; value: string; max: string; onChange: (date: string) => void }) {
  return (
    <span className={`relative flex min-h-11 shrink-0 items-center rounded-full border-2 border-solid px-4 text-size-medium font-bold focus-within:ring-2 focus-within:ring-primary ${value ? 'border-primary bg-primary-soft text-primary-dark' : 'border-line-strong bg-surface text-primary'}`}>
      <span aria-hidden="true">{isValidISO(value) ? dayText(value, max) : 'Choisir'}</span>
      <input type="date" aria-label={label} value={value} max={max} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 size-full cursor-pointer appearance-none text-size-large opacity-0" />
    </span>
  )
}
