import { Link } from 'react-router-dom'
import { useData } from '../../firebase/store'
import { useToday } from '../../lib/useToday'
import { Meals } from '../today/Meals'
import { mealsNote } from '../../lib/feeding'
import { SubScreen } from './SubScreen'
import { useReadOnly } from '../../firebase/viewer'

/** Les repas du jour et la ration. */
export default function HealthMeals() {
  const readOnly = useReadOnly()
  const { dog } = useData()
  const today = useToday()
  return (
    <SubScreen title="Repas" info={dog.feeding && dog.feeding.meals.length > 0 && <p className="text-[0.9412rem] text-body">{mealsNote(dog.feeding)}</p>}>
      {dog.feeding && dog.feeding.meals.length > 0 ? (
        <div className="md:max-w-[620px]">
          <Meals dogName={dog.name} feeding={dog.feeding} today={today} />
        </div>
      ) : (
        <div className="card flex flex-col items-start gap-3 p-4 md:max-w-[620px]">
          <p className="text-[1rem] font-semibold">Ses repas ne sont pas encore renseignés.</p>
          {!readOnly && (
            <Link to="/questionnaire?etape=repas" className="btn btn-tertiary">
              Indiquer ses repas
            </Link>
          )}
        </div>
      )}
    </SubScreen>
  )
}
