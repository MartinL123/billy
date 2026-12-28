import { useState } from 'react'
import { Sheet } from '../../components/Sheet'
import { updateDog } from '../../firebase/db'
import { mealLabel, resizeMeals, sortMeals, validMeals, type Feeding, type Meal } from '../../lib/feeding'
import { MealFields } from './MealFields'

/** « Modifier ses repas » : combien par jour, à quelles heures, et combien de grammes. */
export function MealsSheet({ feeding, onClose, onSaved }: { feeding?: Feeding; onClose: () => void; /** `moved` : les heures ou le nombre de repas ont changé. */ onSaved?: (moved: boolean) => void }) {
  const before = sortMeals(feeding?.meals ?? [])
  const [grams, setGrams] = useState(feeding?.gramsPerDay ? String(feeding.gramsPerDay) : '')
  const [meals, setMeals] = useState<Meal[]>(() => (before.length ? before : resizeMeals([], 2, mealLabel)))
  const title = before.length ? 'Modifier ses repas' : 'Indiquer ses repas'

  const save = () => {
    const kept = validMeals(meals)
    updateDog({ feeding: { gramsPerDay: Number(grams) || 0, meals: kept } })
    onSaved?.(kept.map((m) => m.time).join() !== before.map((m) => m.time).join())
    onClose()
  }

  return (
    <Sheet label={title} onClose={onClose}>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <h2 className="title-section">{title}</h2>
        <MealFields grams={grams} onGrams={setGrams} meals={meals} onMeals={setMeals} />
        <button type="submit" className="btn btn-main">
          Enregistrer
        </button>
      </form>
    </Sheet>
  )
}
