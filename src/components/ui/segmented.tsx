"use client"

import { cn } from "cn"

type SegmentedOption<T extends string | number> = { value: T; label: React.ReactNode }

/**
 * A small set of mutually exclusive choices shown all at once (3 / 6 / 12 months, Hoy / Semana).
 * Each one is a toggle button, so a screen reader hears which is on.
 */
function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  className,
  "aria-label": ariaLabel,
}: {
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
  "aria-label": string
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-slot="segmented"
      className={cn("inline-flex items-center gap-1 rounded-full border border-line bg-card p-1", className)}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-h-9 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              active ? "bg-ink text-cream" : "text-gray-600 hover:bg-gray-100 hover:text-ink"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export { Segmented, type SegmentedOption }
