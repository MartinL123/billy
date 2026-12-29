import { NativePickerInput, Segmented } from '../../components/Form'
import { MEAL_COUNTS, mealLabel, mealPortion, resizeMeals, type Meal } from '../../lib/feeding'

const label = 'text-size-large font-bold'
const input = 'field min-h-14 text-size-large'

interface MealFieldsProps {
  grams: string
  onGrams: (grams: string) => void
  meals: Meal[]
  onMeals: (meals: Meal[]) => void
}

/** Ses repas : la ration du jour, 1 à 4 repas (T-111), leurs heures, puis la portion de chacun. Questionnaire et « Modifier ses repas ». */
export function MealFields({ grams, onGrams, meals, onMeals }: MealFieldsProps) {
  const each = mealPortion(Number(grams), meals.length)
  return (
    <>
      <label className="flex flex-col gap-2">
        <span className={label}>Grammes par jour</span>
        <input inputMode="numeric" value={grams} onChange={(e) => onGrams(e.target.value.replace(/[^\d]/g, '').slice(0, 4))} autoComplete="off" className={input} />
      </label>
      <Segmented legend={<span className={label}>Repas par jour</span>} options={MEAL_COUNTS.map((n) => ({ value: String(n), label: String(n) }))} value={String(meals.length)} onChange={(n) => onMeals(resizeMeals(meals, Number(n), mealLabel))} />
      {meals.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className={label}>{meals.length > 1 ? 'Leurs heures' : 'Son heure'}</span>
          {meals.map((meal, i) => (
            <label key={i} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-size-large font-semibold [overflow-wrap:anywhere]">{meal.label}</span>
              <NativePickerInput aria-label={`Heure du repas ${i + 1}`} type="time" value={meal.time} onChange={(e) => onMeals(meals.map((m, j) => (j === i ? { time: e.target.value, label: mealLabel(e.target.value) } : m)))} className={`${input} min-w-0 flex-1 px-3`} />
            </label>
          ))}
        </div>
      )}
      {each !== undefined && (
        <p role="status" className="rounded-field bg-primary-soft px-4 py-3 text-size-large font-semibold text-primary-dark">
          Soit {each} g par repas
        </p>
      )}
    </>
  )
}
