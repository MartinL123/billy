import { formatCountdown } from '../../lib/timer'
import { DogPhoto } from '../shop/DogPhoto'

const DOTS = 45

/**
 * Le minuteur de la mission (« La piste ») : la photo du chien fait le tour du cadran, et les points s’éteignent derrière
 * elle. `left` et `total` en secondes.
 */
export function TimerRing({ left, total }: { left: number; total: number }) {
  const turn = total > 0 ? 1 - left / total : 0
  return (
    <div className="cadran relative mx-auto my-6 aspect-square w-[min(300px,74vw,42dvh)] md:w-[min(420px,40dvh)] land:w-[min(440px,60dvh)]">
      <svg viewBox="0 0 300 300" aria-hidden="true" className="absolute inset-0 size-full overflow-visible text-encre">
        <circle cx="150" cy="150" r="126" className="fill-surface" />
        {Array.from({ length: DOTS }, (_, i) => {
          const angle = (i / DOTS) * 2 * Math.PI
          return <circle key={i} cx={150 + 143 * Math.sin(angle)} cy={150 - 143 * Math.cos(angle)} r="3.2" fill="currentColor" className="transition-opacity duration-300" opacity={i / DOTS < turn ? 0.22 : 1} />
        })}
      </svg>
      <div aria-hidden="true" className="absolute inset-0 transition-transform duration-1000 ease-linear" style={{ transform: `rotate(${turn * 360}deg)` }}>
        <span className="absolute top-[2.3%] left-1/2 flex rounded-full border-3 border-solid border-surface transition-transform duration-1000 ease-linear" style={{ transform: `translate(-50%, -50%) rotate(${turn * -360}deg)` }}>
          <DogPhoto size={50} />
        </span>
      </div>
      <p role="timer" aria-live="off" className="absolute inset-0 flex items-center justify-center font-display text-[min(5.6rem,23vw,13dvh)] leading-none font-bold tracking-[-0.03em] tabular-nums">
        {formatCountdown(left)}
      </p>
    </div>
  )
}
