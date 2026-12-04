import Link from "next/link";
import type { ReactNode } from "react";
import BrandMark from "@/components/BrandMark";
import ThemeToggle from "@/components/ThemeToggle";
import { SITE_NAME } from "@/lib/site";

/**
 * The header of the public pages (landing, about): the mark with the site's name, light/dark, and
 * whatever links the page puts on the right (sign in, create an account, back home).
 */
export default function PublicHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-card/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-2.5 sm:px-8">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-full font-display text-xl font-extrabold tracking-[-0.02em] text-ink"
        >
          <BrandMark />
          <span className="truncate">{SITE_NAME}</span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          {children}
        </div>
      </div>
    </header>
  );
}
