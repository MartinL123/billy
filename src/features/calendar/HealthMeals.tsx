import { useState } from 'react'
import { useData } from '../../firebase/store'
import { useToday } from '../../lib/useToday'
import { Meals } from '../today/Meals'
import { MealsSheet } from '../today/MealsSheet'
import { mealsNote } from '../../lib/feeding'
import { SubScreen } from './SubScreen'
import { useReadOnly } from '../../firebase/viewer'

/** Les repas du jour et la ration. */
export default function HealthMeals() {
  const readOnly = useReadOnly()
  const { dog } = useData()
  const today = useToday()
  const [adding, setAdding] = useState(false)
  return (
    <SubScreen title="Repas" info={dog.feeding && dog.feeding.meals.length > 0 && <p className="text-size-medium text-body">{mealsNote(dog.feeding)}</p>}>
      {dog.feeding && dog.feeding.meals.length > 0 ? (
        <div className="md:max-w-[620px]">
          <Meals dogName={dog.name} feeding={dog.feeding} today={today} />
        </div>
      ) : (
        <div className="card flex flex-col items-start gap-3 p-4 md:max-w-[620px]">
          <p className="text-size-large font-semibold">Ses repas ne sont pas encore renseignés.</p>
          {!readOnly && (
            <button type="button" onClick={() => setAdding(true)} className="btn btn-main">
              Indiquer ses repas
            </button>
          )}
          {adding && <MealsSheet onClose={() => setAdding(false)} />}
        </div>
      )}
    </SubScreen>
  )
}
