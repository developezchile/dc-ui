"use client";

import { useEffect } from "react";
import { MoonIcon, SunIcon } from "lucide-react";
import { COLOR_SCHEME_KEY, applyColorScheme, storedColorScheme, toggleColorScheme } from "@/lib/color-scheme";
import { cn } from "@/lib/utils";

/**
 * The header's light/dark switch. It holds no state: both faces are in the markup and globals.css
 * shows the one that fits what's on screen (`.scheme-if-light` / `.scheme-if-dark`), so it's right
 * before hydration and when the device changes scheme. What a press does is in lib/color-scheme.
 */
export default function ThemeToggle({ className }: { className?: string }) {
  useEffect(() => {
    // A choice made in another tab applies here too.
    const onStorage = (e: StorageEvent) => {
      if (e.key === COLOR_SCHEME_KEY || e.key === null) applyColorScheme(storedColorScheme());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <button
      type="button"
      onClick={toggleColorScheme}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-full text-gray-700 transition-colors hover:bg-gray-100 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className,
      )}
    >
      <span className="scheme-if-light">
        <MoonIcon className="size-5" aria-hidden="true" />
        <span className="sr-only">Cambiar a modo oscuro</span>
      </span>
      <span className="scheme-if-dark">
        <SunIcon className="size-5" aria-hidden="true" />
        <span className="sr-only">Cambiar a modo claro</span>
      </span>
    </button>
  );
}
