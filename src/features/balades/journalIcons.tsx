const STROKE = { fill: 'none', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** Les icônes du journal de la carte (traits, comme le reste de l’app). */
export const ICONS = {
  progres: (
    <svg width="24" height="24" viewBox="0 0 24 24" stroke="#1E5A50" {...STROKE} aria-hidden="true">
      <path d="M12 22V12" />
      <path d="M12 12c0-4 3-7 7-7 0 4-3 7-7 7z" />
      <path d="M12 15c0-3-2.5-5.5-6-5.5 0 3 2.5 5.5 6 5.5z" />
    </svg>
  ),
  balades: (
    <svg width="24" height="24" viewBox="0 0 24 24" stroke="#2559A8" {...STROKE} aria-hidden="true">
      <path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" />
      <path d="M9 4v14" />
      <path d="M15 6v14" />
    </svg>
  ),
  sante: (
    <svg width="24" height="24" viewBox="0 0 24 24" stroke="#B34A10" {...STROKE} aria-hidden="true">
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
    </svg>
  ),
  souvenirs: (
    <svg width="24" height="24" viewBox="0 0 24 24" stroke="#8A6514" {...STROKE} aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="M21 16l-5-5-8 8" />
    </svg>
  ),
}
