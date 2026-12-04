import { cn } from "@/lib/utils";

/**
 * Dos Colas' mark: a paw print, drawn in the current text colour (the accent by default) so it
 * follows dark mode. Decorative — the name goes in the text or aria-label of whatever holds it.
 */
export default function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      className={cn("size-8 shrink-0 text-primary", className)}
      viewBox="0 0 30 30"
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      <ellipse cx="15" cy="20" rx="6.5" ry="5.5" />
      <ellipse cx="6.5" cy="13" rx="2.8" ry="3.4" />
      <ellipse cx="11.5" cy="7.5" rx="2.8" ry="3.4" />
      <ellipse cx="18.5" cy="7.5" rx="2.8" ry="3.4" />
      <ellipse cx="23.5" cy="13" rx="2.8" ry="3.4" />
    </svg>
  );
}
