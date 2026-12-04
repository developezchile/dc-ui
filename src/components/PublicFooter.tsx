import type { ReactNode } from "react";

/** The quiet strip at the bottom of the public pages. */
export default function PublicFooter({ children }: { children: ReactNode }) {
  return (
    <footer className="border-t border-line bg-card">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 text-center text-xs text-muted-foreground sm:px-8">
        {children}
      </div>
    </footer>
  );
}
