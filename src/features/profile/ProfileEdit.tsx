import { useEffect, useState } from 'react'
import { FileImage } from '../../components/FileImage'
import { FilePicker } from '../../components/FilePicker'
import { FormScreen, Optional, TextField } from '../../components/Form'
import { TrashIcon } from '../../components/Icons'
import { saveProfile } from '../../firebase/db'
import { deleteFile, saveImage } from '../../firebase/files'
import type { Contact, Dog, WithId } from '../../firebase/types'
import { isValidISO } from '../../lib/dates'
import { sortMeals, type Meal } from '../../lib/feeding'
import { compressImage, PHOTO, type CompressedImage } from '../../lib/image'
import { useToday } from '../../lib/useToday'
import { errorText } from '../../firebase/errors'
import { ofName } from '../../lib/gender'

const contact = (name: string, phone: string): Contact | undefined => (name.trim() || phone.trim() ? { name: name.trim(), phone: phone.trim() } : undefined)

export function ProfileEdit({ dog, onClose }: { dog: WithId<Dog>; onClose: () => void }) {
  const today = useToday()
  const [name, setName] = useState(dog.unnamed ? '' : dog.name)
  const [breed, setBreed] = useState(dog.breed)
  const [birthDate, setBirthDate] = useState(dog.birthDate)
  const [adoptionDate, setAdoptionDate] = useState(dog.adoptionDate)
  const [chip, setChip] = useState(dog.chip ?? '')
  const [vetName, setVetName] = useState(dog.vet?.name ?? '')
  const [vetPhone, setVetPhone] = useState(dog.vet?.phone ?? '')
  const [trainerName, setTrainerName] = useState(dog.trainer?.name ?? '')
  const [trainerPhone, setTrainerPhone] = useState(dog.trainer?.phone ?? '')
  const [grams, setGrams] = useState(dog.feeding ? String(dog.feeding.gramsPerDay) : '')
  const [meals, setMeals] = useState<Meal[]>(() => sortMeals(dog.feeding?.meals ?? []))
  const [photo, setPhoto] = useState<(CompressedImage & { previewUrl: string }) | null>(null)
  const [errors, setErrors] = useState<{ name?: string; birthDate?: string; adoptionDate?: string; photo?: string; save?: string }>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.previewUrl)), [photo])

  const choosePhoto = async (files: File[]) => {
    const file = files[0]
    if (!file) return
    try {
      const compressed = await compressImage(file, PHOTO)
      setPhoto({ ...compressed, previewUrl: URL.createObjectURL(compressed.thumb) })
      setErrors((e) => ({ ...e, photo: undefined }))
    } catch (err) {
      setErrors((e) => ({ ...e, photo: errorText(err, 'Photo illisible.') }))
    }
  }

  const save = async () => {
    const found: typeof errors = {}
    if (!name.trim()) found.name = 'Le nom ne peut pas être vide.'
    // Les dates sont facultatives (T-136) : le départ ne demande plus celle de l’adoption.
    if (birthDate && (!isValidISO(birthDate) || birthDate > today)) found.birthDate = 'Aujourd’hui ou avant.'
    if (adoptionDate && (!isValidISO(adoptionDate) || adoptionDate > today)) found.adoptionDate = 'Aujourd’hui ou avant.'
    setErrors(found)
    if (Object.keys(found).length) return
    const gramsPerDay = Math.max(0, Math.round(Number(grams.replace(',', '.')) || 0))
    setSaving(true)
    let { photoFileId, photoThumbFileId } = dog
    if (photo) {
      try {
        photoFileId = await saveImage(photo.full)
        photoThumbFileId = await saveImage(photo.thumb)
      } catch (err) {
        // Espace plein, par exemple : on le dit, et le bouton redevient utilisable.
        setSaving(false)
        return setErrors({ save: errorText(err, 'La photo n’a pas pu être enregistrée.') })
      }
      deleteFile(dog.photoFileId)
      deleteFile(dog.photoThumbFileId)
    }
    saveProfile({
      name: name.trim(),
      breed: breed.trim(),
      birthDate,
      adoptionDate,
      chip: chip.trim() || undefined,
      vet: contact(vetName, vetPhone),
      trainer: contact(trainerName, trainerPhone),
      photoFileId,
      photoThumbFileId,
      feeding: gramsPerDay || meals.length ? { gramsPerDay, meals: sortMeals(meals.filter((m) => m.time)) } : undefined,
    })
    onClose()
  }

  return (
    <FormScreen title="Modifier le profil" submitLabel={saving ? 'Enregistrement…' : 'Enregistrer'} busy={saving} onCancel={onClose} onSubmit={() => void save()} long side={
        <>
          <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
            <legend className="mb-2.5 p-0 text-size-subtitle font-bold">Alimentation</legend>
            <TextField label="Ration par jour (grammes)" inputMode="numeric" autoComplete="off" value={grams} onChange={(e) => setGrams(e.target.value.replace(/[^\d]/g, ''))} />
            {meals.map((meal, i) => (
              <div key={i} className="grid grid-cols-[minmax(0,1fr)_130px] items-end gap-2">
                <TextField
                  label={`Repas ${i + 1}`}
                  value={meal.label}
                  autoComplete="off"
                  onChange={(e) => setMeals(meals.map((m, j) => (j === i ? { ...m, label: e.target.value } : m)))}
                />
                <TextField
                  label="Heure"
                  type="time"
                  value={meal.time}
                  className="px-3"
                  onChange={(e) => setMeals(meals.map((m, j) => (j === i ? { ...m, time: e.target.value } : m)))}
                />
                <button
                  type="button"
                  aria-label={`Retirer le repas ${i + 1}`}
                  onClick={() => setMeals(meals.filter((_, j) => j !== i))}
                  className="btn btn-tertiary col-span-2 min-h-12"
                >
                  <TrashIcon size={20} />
                  Retirer ce repas
                </button>
              </div>
            ))}
            {meals.length < 4 && (
              <button
                type="button"
                onClick={() => setMeals([...meals, { label: 'Repas', time: '12:00' }])}
                className="btn btn-tertiary"
              >
                Ajouter un repas
              </button>
            )}
            <p className="text-size-caption leading-snug text-muted">Après un changement d’heure, touchez à nouveau « Ajouter à mon calendrier » dans Santé, Repas.</p>
          </fieldset>

          <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
            <legend className="mb-2.5 p-0 text-size-subtitle font-bold">Vétérinaire</legend>
            <TextField label="Nom" value={vetName} onChange={(e) => setVetName(e.target.value)} autoComplete="off" placeholder="Dr…, clinique…" />
            <TextField label="Téléphone" type="tel" inputMode="tel" autoComplete="off" value={vetPhone} onChange={(e) => setVetPhone(e.target.value)} />
          </fieldset>

          <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
            <legend className="mb-2.5 p-0 text-size-subtitle font-bold">Éducateur</legend>
            <TextField label="Nom" value={trainerName} onChange={(e) => setTrainerName(e.target.value)} autoComplete="off" />
            <TextField label="Téléphone" type="tel" inputMode="tel" autoComplete="off" value={trainerPhone} onChange={(e) => setTrainerPhone(e.target.value)} />
          </fieldset>
          {errors.save && (
            <p role="alert" className="rounded-field bg-danger-soft px-3.5 py-3 text-sm leading-snug font-medium text-danger">
              {errors.save}
            </p>
          )}
        </>
      }
    >
      <div className="flex flex-col items-center gap-2">
        {photo ? (
          <img src={photo.previewUrl} alt="Nouvelle photo" className="size-[120px] rounded-full border-4 border-white object-cover shadow-[0_2px_8px_rgba(24,32,30,0.12)]" />
        ) : dog.photoThumbFileId ? (
          <FileImage fileId={dog.photoThumbFileId} alt={`Photo ${ofName(dog.name)}`} className="size-[120px] rounded-full border-4 border-white shadow-[0_2px_8px_rgba(24,32,30,0.12)]" eager />
        ) : (
          <div className="flex size-[120px] items-center justify-center rounded-full border-4 border-white bg-primary-soft font-display text-5xl font-semibold text-primary-dark">
            {dog.name.charAt(0).toUpperCase()}
          </div>
        )}
        <FilePicker accept="image/*" multiple={false} onFiles={(files) => void choosePhoto(files)} className="flex h-11 items-center px-3 text-base font-semibold text-primary">
          {photo || dog.photoThumbFileId ? 'Changer la photo' : 'Choisir une photo'}
        </FilePicker>
        {errors.photo && (
          <div role="alert" className="text-center text-sm font-medium text-danger">
            {errors.photo}
          </div>
        )}
      </div>

      <TextField label="Nom" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="off" />
      <TextField label="Race" value={breed} onChange={(e) => setBreed(e.target.value)} autoComplete="off" />
      <div className="grid grid-cols-2 gap-3 md:max-land:grid-cols-1 [.texte-grand_&]:grid-cols-1">
        <TextField label="Naissance" type="date" max={today} value={birthDate} onChange={(e) => setBirthDate(e.target.value)} error={errors.birthDate} className="px-3" />
        <TextField label="Adoption" type="date" max={today} value={adoptionDate} onChange={(e) => setAdoptionDate(e.target.value)} error={errors.adoptionDate} className="px-3" />
      </div>
      <TextField
        label={
          <>
            Numéro de puce
            <Optional />
          </>
        }
        inputMode="numeric"
        autoComplete="off"
        placeholder="15 chiffres"
        value={chip}
        onChange={(e) => setChip(e.target.value)}
      />
    </FormScreen>
  )
}
