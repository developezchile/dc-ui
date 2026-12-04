import { Loader2Icon } from "lucide-react";
import { cn } from "@/lib/utils";

/** A small spinner for buttons and inline loading states. */
export default function Spinner({ className }: { className?: string }) {
  return <Loader2Icon className={cn("size-4 animate-spin", className)} aria-hidden="true" />;
}
