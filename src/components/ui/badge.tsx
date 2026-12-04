import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

// Status colours follow the agenda app: sage is "ok", amber needs a look, red went wrong, the accent is
// the accent, ink is the strongest neutral.
const badgeVariants = cva(
  "group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 text-xs font-bold whitespace-nowrap transition-all focus-visible:ring-2 focus-visible:ring-ring has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-brand-50 text-brand-700 [a]:hover:bg-brand-100",
        secondary: "bg-gray-100 text-gray-700 [a]:hover:bg-gray-200",
        success: "bg-sage-50 text-sage-700",
        warning: "bg-amber-50 text-amber-800 ring-1 ring-amber-200 ring-inset",
        destructive: "bg-red-50 text-red-800 ring-1 ring-red-200 ring-inset [a]:hover:bg-red-100",
        ink: "bg-ink text-cream",
        outline: "border-line bg-card text-foreground [a]:hover:bg-cream",
        ghost: "hover:bg-muted hover:text-muted-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
