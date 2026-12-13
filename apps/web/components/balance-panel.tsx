import { formatCurrency } from "@toliso/core"

interface BalancePanelProps {
  period: string
  label: string
  value: number
  caption?: string
}

export function BalancePanel({ period, label, value, caption }: BalancePanelProps) {
  return (
    <div className="signature-panel balance-panel rounded-2xl px-5 py-5 sm:px-7 sm:py-6">
      <div className="signature-content flex h-full min-h-[9.25rem] flex-col items-start justify-between gap-4 sm:min-h-[11.75rem]">
        <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-black/10 px-3 py-1.5 text-xs font-medium">
          <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-[var(--signature-accent)]" />
          {period}
        </span>
        <div className="w-full">
          <h2 className="text-sm font-medium text-[var(--signature-muted)]">{label}</h2>
          <p className="tabular my-1 break-words text-[clamp(1.9rem,6vw,3.875rem)] font-semibold leading-[1.04] tracking-[-0.065em]">
            {formatCurrency(value)}
          </p>
          {caption ? <p className="mt-2 text-xs text-[var(--signature-muted)] sm:text-sm">{caption}</p> : null}
        </div>
      </div>
    </div>
  )
}
