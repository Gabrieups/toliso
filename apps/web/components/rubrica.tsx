const outline = "M34 35H149A37 37 0 0 1 186 72V162A15 15 0 0 0 201 177H221A15 15 0 0 1 236 192V206A15 15 0 0 1 221 221H188A44 44 0 0 1 144 177V92A13 13 0 0 0 131 79H118A13 13 0 0 0 105 92V206A15 15 0 0 1 90 221H77A15 15 0 0 1 62 206V91A12 12 0 0 0 50 79H34A15 15 0 0 1 19 64V50A15 15 0 0 1 34 35Z"

export function Rubrica({ className, animated = false }: { className?: string; animated?: boolean }) {
  return (
    <svg viewBox="0 0 256 256" aria-hidden="true" focusable="false" className={className}>
      <path className={animated ? "rubrica-fill" : undefined} d={outline} fill="currentColor" />
      {animated && (
        <path
          className="rubrica-trace"
          d={outline}
          fill="none"
          stroke="currentColor"
          strokeWidth={14}
          strokeLinejoin="round"
          strokeLinecap="round"
          pathLength={1}
        />
      )}
    </svg>
  )
}

export function RubricaLoading({ className = "size-14", label = "Carregando" }: { className?: string; label?: string }) {
  return (
    <div role="status" className="text-primary">
      <Rubrica animated className={className} />
      <span className="sr-only">{label}</span>
    </div>
  )
}
