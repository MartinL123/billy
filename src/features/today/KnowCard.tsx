import { Link } from 'react-router-dom'
import { useData } from '../../firebase/store'
import { place } from '../../lib/garden'
import { essentialsDone, essentialsLeft, nextPart, partComplete, PARTS } from '../../lib/questionnaire'
import { dogName } from '../../lib/dogName'

/**
 * « Faisons connaissance » (V5, T-050), tant que le questionnaire n’est pas fini : la prochaine partie, 5 petits points
 * (sans chiffre) et « Répondre ». Remplace la carte « Compléter son profil ».
 */
export function KnowCard() {
  const { dog } = useData()
  const part = nextPart(dog.questionnaire)
  const starting = !essentialsDone(dog.questionnaire)
  const left = starting ? essentialsLeft(dog.questionnaire) : part?.remaining
  const to = starting || !part ? '/questionnaire' : `/questionnaire?partie=${part.part}`
  const done = PARTS.map((_, i) => partComplete(dog.questionnaire, i + 1))
  const count = done.filter(Boolean).length
  return (
    <section aria-label="Faisons connaissance" className="card flex flex-col gap-2.5 p-[18px]">
      {/* T-072 : plus de « +15 os » par partie, ces os n’étaient donnés que par DressageAwards (retiré). */}
      <span className="text-primary surtitre">Faisons connaissance · 2{'\u00a0'}min</span>
      <h2 className="title-section">{starting ? 'Les questions du départ' : place(PARTS[(part?.part ?? 1) - 1]!)}</h2>
      <p className="text-[0.8824rem] leading-snug text-[#3F4946]">{left ? `${left} petite${left > 1 ? 's' : ''} question${left > 1 ? 's' : ''}. Ses missions seront choisies pour ${dogName(dog)}.` : 'Quelques questions pour finir.'}</p>
      <div className="flex items-center gap-3">
        <span role="img" aria-label={`${count} partie${count > 1 ? 's' : ''} sur ${PARTS.length} faite${count > 1 ? 's' : ''}`} className="flex gap-1.5">
          {done.map((ok, i) => (
            <span key={i} className={`size-2.5 rounded-full ${ok ? 'bg-primary' : 'bg-[#DFE4E1]'}`} />
          ))}
        </span>
        <Link to={to} className="btn btn-tertiary ml-auto min-h-11 px-[18px] text-[0.9412rem]">
          Répondre
        </Link>
      </div>
    </section>
  )
}
