"use client";

import type { ReactNode } from "react";
import AppHeader from "@/components/AppHeader";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

type AppShellProps = {
  title: string;
  /** A line under the title, kept short. */
  subtitle?: ReactNode;
  /** Above the title: a back link or a section's tabs. */
  above?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Layout for signed-in pages: the top bar, the page's title with its actions, then the content. */
export default function AppShell({ title, subtitle, above, actions, children, className }: AppShellProps) {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-background">
      <AppHeader user={user} />
      <main className={cn("mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-8", className)}>
        {above && <div className="mb-5">{above}</div>}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-[28px] leading-tight font-medium tracking-[-0.02em] text-ink sm:text-[34px]">
              {title}
            </h1>
            {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        {children}
      </main>
    </div>
  );
}
