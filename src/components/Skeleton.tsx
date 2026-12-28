import { Terrain } from './Terrain'

/** Un bloc gris qui scintille doucement, à la place d’un contenu qui charge (T-033). */
export function Skeleton({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`skeleton block ${className}`} />
}

/** Un écran qui charge : la forme de l’accueil (le terrain, puis des blocs), sans rien de vide. */
export function SkeletonScreen() {
  return (
    <div role="status" aria-label="Chargement" className="mx-auto flex min-h-dvh max-w-page md:max-w-[760px] flex-col gap-4 px-5 pt-[calc(env(safe-area-inset-top)+24px)]">
      <Terrain className="h-[340px]">
        <div className="flex items-center gap-3">
          <Skeleton className="size-14 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-6 w-48" />
          </div>
        </div>
      </Terrain>
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-[150px] rounded-card" />
        <Skeleton className="h-[150px] rounded-card" />
        <Skeleton className="h-[150px] rounded-card" />
        <Skeleton className="h-[150px] rounded-card" />
      </div>
    </div>
  )
}

/** Une liste qui charge : quelques lignes. */
export function SkeletonList({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Chargement" className="flex flex-col gap-3 px-5">
      <Skeleton className="h-8 w-40" />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-16" />
      ))}
    </div>
  )
}
