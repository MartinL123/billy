import type { ReactNode } from 'react'
import { BackLink } from '../../components/BackLink'
import { useBack } from '../../lib/useBack'

/** Un écran de détail de Santé : « ‹ Santé », un titre, le contenu. */
export function SubScreen({ title, children, action, titleInContent = false }: { title: string; children: ReactNode; /** À droite du titre, à partir de l’iPad. */ action?: ReactNode; /** Le contenu a déjà son titre visible : celui de l’écran reste pour les lecteurs d’écran. */ titleInContent?: boolean }) {
  const back = useBack('/sante')
  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-4 md:px-page">
        <BackLink label="Santé" onClick={back} />
      </header>
      <main className="flex flex-col gap-5 px-5 pt-1 pb-[calc(env(safe-area-inset-bottom)+120px)] md:px-page md:pb-10">
        <div className="flex items-center gap-6">
          <h1 className={`flex-1 ${titleInContent ? 'sr-only' : 'title-screen'}`}>{title}</h1>
          {action && <div className="hidden shrink-0 md:flex">{action}</div>}
        </div>
        {children}
      </main>
    </div>
  )
}
