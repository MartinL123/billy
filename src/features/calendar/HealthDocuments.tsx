import { DocumentsSection } from '../profile/DocumentsSection'
import { useData } from '../../firebase/store'
import { SubScreen } from './SubScreen'

/** Carnet de santé, ordonnances, comptes rendus. */
export default function HealthDocuments() {
  const count = useData().documents.length
  return (
    <SubScreen title="Documents" info={count > 0 && <p className="text-[0.9412rem] text-body">{`${count} document${count > 1 ? 's' : ''}`}</p>}>
      <DocumentsSection />
    </SubScreen>
  )
}
