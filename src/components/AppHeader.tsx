"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AccountMenu from "@/components/AccountMenu";
import BrandMark from "@/components/BrandMark";
import ThemeToggle from "@/components/ThemeToggle";
import type { AuthUser } from "@/lib/api";
import { homeFor, isNavItemActive, navItemsFor } from "@/lib/nav";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

const tabClass =
  "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-gray-700 outline-none transition-colors hover:bg-gray-100 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring";
const activeTabClass = "bg-ink text-cream hover:bg-ink hover:text-cream";

/** The signed-in top bar: the mark, one tab per area the user's roles open, light/dark and the account. */
export default function AppHeader({ user }: { user: AuthUser }) {
  const pathname = usePathname();
  const items = navItemsFor(user);

  return (
    <header className="border-b border-line bg-card">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2.5 sm:px-8">
        <Link
          href={homeFor(user)}
          className="flex min-w-0 items-center gap-2.5 rounded-full font-display text-lg font-semibold text-ink"
        >
          <BrandMark />
          <span className="truncate">{SITE_NAME}</span>
        </Link>

        <nav aria-label="Secciones" className="order-last flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto sm:flex-1">
          {items.length > 1 &&
            items.map((item) => {
              const active = isNavItemActive(item.href, pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(tabClass, active && activeTabClass)}
                >
                  <item.icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:ml-0">
          <ThemeToggle />
          <AccountMenu user={user} />
        </div>
      </div>
    </header>
  );
}
