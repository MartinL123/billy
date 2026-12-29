import { DocumentsSection } from '../profile/DocumentsSection'
import { useData } from '../../firebase/store'
import { SubScreen } from './SubScreen'

/** Carnet de santé, ordonnances, comptes rendus. */
export default function HealthDocuments() {
  const count = useData().documents.length
  return (
    <SubScreen title="Documents" info={count > 0 && <p className="text-size-medium text-body">{`${count} document${count > 1 ? 's' : ''}`}</p>}>
      <DocumentsSection />
    </SubScreen>
  )
}
