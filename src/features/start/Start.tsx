import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useData } from '../../firebase/store'
import { essentialsDone } from '../../lib/questionnaire'
import Depart from './Depart'
import Questionnaire from './Questionnaire'

/** `/questionnaire` : les trois questions du départ tant qu’elles ne sont pas faites (T-136), sinon le questionnaire complet. */
export default function Start() {
  const { dog } = useData()
  const [params] = useSearchParams()
  // Choisi à l’ouverture : terminer le départ ne fait pas apparaître le questionnaire complet derrière.
  const [starting] = useState(() => !params.has('partie') && !params.has('etape') && !essentialsDone(dog.questionnaire))
  return starting ? <Depart /> : <Questionnaire />
}
