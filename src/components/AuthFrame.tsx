import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import ThemeToggle from "@/components/ThemeToggle";
import { SITE_NAME } from "@/lib/site";

/**
 * The frame of the sign-in screens (login, sign-up, password reset, email verification): the
 * background with its two soft violet patches, the mark on top and the form's card centred.
 */
export default function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-bg relative flex min-h-dvh flex-1 flex-col items-center justify-center gap-6 px-4 py-10">
      <ThemeToggle className="absolute top-3 right-3" />
      <Link
        href="/"
        className="flex items-center gap-2.5 rounded-full font-display text-2xl font-extrabold tracking-[-0.02em] text-ink"
      >
        <BrandMark />
        {SITE_NAME}
      </Link>
      <div className="w-full max-w-md animate-fade-up">{children}</div>
    </div>
  );
}
