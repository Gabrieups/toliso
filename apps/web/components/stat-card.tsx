import type { LucideIcon } from "lucide-react"
import { formatCurrency } from "@toliso/core"

interface StatCardProps {
  label: string
  value: number
  icon: LucideIcon
  tone?: "positive" | "negative" | "neutral"
  /** Prefixo do valor, ex.: `+` em pagamentos. */
  sign?: "+" | "-" | ""
  caption?: string
  compact?: boolean
}

const TONE_CLASSES = {
  positive: { text: "text-primary", chip: "bg-primary/[.12] text-primary" },
  negative: { text: "text-destructive", chip: "bg-destructive/[.12] text-destructive" },
  neutral: { text: "text-foreground", chip: "bg-foreground/[.08] text-muted-foreground" },
} as const

/**
 * Bloco de destaque numérico.
 *
 * O rótulo vem em maiúsculas e pequeno, o valor domina o cartão e a legenda
 * explica o recorte — a leitura acontece na ordem certa mesmo de relance.
 */
export function StatCard({ label, value, icon: Icon, tone = "neutral", sign = "", caption, compact }: StatCardProps) {
  const classes = TONE_CLASSES[tone]

  return (
    <div className={compact ? "min-w-0 bg-card p-3 sm:px-5 sm:py-4" : "glass min-w-0 rounded-lg p-4 sm:p-5"}>
      <div className="flex items-center justify-between gap-1.5">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <span aria-hidden className={`flex size-7 shrink-0 items-center justify-center rounded-full ${classes.chip}`}>
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>

      <p className={`tabular mt-1 break-words font-semibold leading-tight tracking-[-0.045em] ${compact ? "text-lg text-foreground sm:text-[1.75rem]" : `text-2xl sm:text-[1.75rem] ${classes.text}`}`}>
        {sign}
        {formatCurrency(value)}
      </p>

      {caption ? <p className="mt-1 text-xs text-muted-foreground">{caption}</p> : null}
    </div>
  )
}
