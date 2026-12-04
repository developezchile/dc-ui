import { Loader2Icon } from "lucide-react";

/** Placeholder while the session is restored or a page loads: the ground with a quiet spinner. */
export default function PageSkeleton() {
  return (
    <div className="flex min-h-dvh flex-1 items-center justify-center bg-background">
      <Loader2Icon className="size-7 animate-spin text-primary" aria-label="Loading" />
    </div>
  );
}
