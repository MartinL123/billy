import type { ReactNode } from 'react'
import { BackLink } from '../../components/BackLink'
import { Terrain } from '../../components/Terrain'
import { useBack } from '../../lib/useBack'

/** Un écran de détail de Santé : « ‹ Santé », le titre sur le terrain, le contenu. */
export function SubScreen({ title, children, action, info }: { title: string; children: ReactNode; /** À droite du titre, à partir de l’iPad. */ action?: ReactNode; /** À droite du titre, une ligne discrète (« 3 documents »). */ info?: ReactNode }) {
  const back = useBack('/sante')
  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-4 md:px-page">
        <BackLink label="Santé" onClick={back} />
      </header>
      <main className="flex flex-col gap-5 px-5 pt-1 pb-[calc(env(safe-area-inset-bottom)+120px)] md:px-page md:pb-10">
        <Terrain>
          <div className={`flex items-end justify-between gap-x-6 gap-y-1 ${action ? '' : 'flex-wrap'}`}>
            <h1 className="title-screen">{title}</h1>
            {info}
            {action && <div className="hidden shrink-0 md:flex">{action}</div>}
          </div>
        </Terrain>
        {children}
      </main>
    </div>
  )
}
