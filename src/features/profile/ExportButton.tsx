import { useState } from 'react'
import { useToast } from '../../components/Toast'
import { readAccount } from '../../firebase/exportAll'
import { loadFile } from '../../firebase/files'
import { useData } from '../../firebase/store'
import { buildArchive } from '../../lib/exportArchive'
import { exportSnapshot } from '../../lib/exportData'
import { shareFiles } from '../../lib/share'

/**
 * T-140 : « Exporter mes données ». Un .zip avec tout le compte : textes, photos, documents. Rien n’est envoyé ailleurs.
 * iPhone : la feuille de partage ne s’ouvre que juste après un toucher, et préparer les photos prend plus longtemps.
 * D’où deux temps : préparer, puis « Enregistrer le fichier ». Ailleurs, le téléchargement part seul.
 */
export function ExportButton() {
  const data = useData()
  const toast = useToast()
  const [progress, setProgress] = useState<string>()
  const [ready, setReady] = useState<File>()

  const save = async (file: File) => {
    const outcome = await shareFiles([file], file.name)
    if (outcome === 'cancelled') return
    setReady(undefined)
    if (outcome === 'downloaded') toast('Fichier enregistré dans Téléchargements')
  }

  const prepare = async () => {
    setProgress('Préparation…')
    try {
      const now = new Date()
      const { blob, missing } = await buildArchive(
        data,
        {
          all: await readAccount(),
          measure: exportSnapshot(data as unknown as Parameters<typeof exportSnapshot>[0], now),
          load: loadFile,
          onProgress: (done, total) => setProgress(`Fichier ${done} sur ${total}…`),
        },
        now,
      )
      const file = new File([blob], `flair-export-${now.toISOString().slice(0, 10)}.zip`, { type: 'application/zip' })
      if (navigator.canShare?.({ files: [file] })) setReady(file)
      else await save(file)
      if (missing) toast(missing > 1 ? `${missing} fichiers n’ont pas pu être ajoutés. Réessayez avec du réseau.` : '1 fichier n’a pas pu être ajouté. Réessayez avec du réseau.')
    } catch (error) {
      console.error('Export impossible', error)
      toast('L’export n’a pas marché. Réessayez avec du réseau.')
    } finally {
      setProgress(undefined)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={() => (ready ? void save(ready) : void prepare())} disabled={Boolean(progress)} className={`btn ${ready ? 'btn-primary' : 'btn-secondary'}`}>
        <span aria-live="polite">{progress ?? (ready ? 'Enregistrer le fichier' : 'Exporter mes données')}</span>
      </button>
      <p className="text-[0.9412rem] leading-snug text-muted">Un fichier avec vos textes, vos photos et vos documents. Gardez-le pour vous.</p>
    </div>
  )
}
