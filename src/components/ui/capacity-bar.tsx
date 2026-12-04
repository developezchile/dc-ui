import { cn } from "cn"

/** How full a departure is: sage while there are seats left, the accent once it's full. */
function CapacityBar({
  taken,
  capacity,
  className,
  label = "Ocupación",
}: {
  taken: number
  capacity: number
  className?: string
  label?: string
}) {
  const full = capacity > 0 && taken >= capacity
  const pct = capacity > 0 ? Math.min(100, Math.round((taken / capacity) * 100)) : 0
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={capacity}
      aria-valuenow={Math.min(taken, capacity)}
      aria-valuetext={`${taken} de ${capacity}`}
      data-slot="capacity-bar"
      className={cn("h-1.5 overflow-hidden rounded-full bg-muted", className)}
    >
      <div className={cn("h-full rounded-full", full ? "bg-primary" : "bg-sage-600")} style={{ width: `${pct}%` }} />
    </div>
  )
}

export { CapacityBar }
