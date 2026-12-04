import * as React from "react"
import { cn } from "cn"

/**
 * One figure with its label, the figure in the display face. `tone="alert"` turns it the accent colour, for the number
 * that needs somebody's attention (overdue payments, no-shows).
 */
function StatCard({
  label,
  value,
  hint,
  tone = "default",
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  label: React.ReactNode
  value: React.ReactNode
  hint?: React.ReactNode
  tone?: "default" | "alert"
}) {
  const alert = tone === "alert"
  return (
    <div
      data-slot="stat-card"
      data-tone={tone}
      className={cn(
        "flex min-w-0 flex-col gap-0.5 rounded-card border px-[18px] py-3.5",
        alert ? "border-brand-200 bg-brand-50" : "border-line bg-card",
        className
      )}
      {...props}
    >
      <span className={cn("text-[13px]", alert ? "text-brand-800" : "text-ink-muted")}>{label}</span>
      <span
        className={cn(
          "truncate font-display text-[30px] leading-tight font-semibold tabular-nums",
          alert ? "text-brand-700" : "text-ink"
        )}
      >
        {value}
      </span>
      {hint && <span className={cn("text-xs", alert ? "text-brand-800" : "text-muted-foreground")}>{hint}</span>}
    </div>
  )
}

export { StatCard }
