"use client";

import { useRouter } from "next/navigation";
import { ChevronDownIcon, KeyRoundIcon, LogOutIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AuthUser } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { signInPathFor } from "@/lib/nav";

const ROLE_LABELS: Record<string, string> = { OWNER: "Dueño", SITTER: "Cuidador", ADMIN: "Admin" };

/** The account's menu in the top bar: who is signed in, their roles, Mi cuenta and the way out. */
export default function AccountMenu({ user }: { user: AuthUser }) {
  const { logout } = useAuth();
  const router = useRouter();

  function signOut() {
    const target = signInPathFor(user);
    logout();
    router.replace(target);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Cuenta de ${user.username}`}
        className="flex min-h-11 shrink-0 items-center gap-2 rounded-full py-0 pr-3 pl-0 text-sm font-semibold text-gray-700 outline-none hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800"
        >
          {user.username.slice(0, 2).toUpperCase()}
        </span>
        <span className="hidden max-w-40 truncate sm:inline">{user.username}</span>
        <ChevronDownIcon className="size-4 text-gray-500" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="space-y-0.5 px-2.5 py-2">
            <span className="block truncate text-sm font-semibold text-ink">{user.username}</span>
            <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
            <span className="mt-1.5 flex flex-wrap gap-1">
              {(user.roles ?? []).map((role) => (
                <span key={role} className="inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                  {ROLE_LABELS[role] ?? role}
                </span>
              ))}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/cuenta")}>
          <KeyRoundIcon />
          Mi cuenta y contraseña
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={signOut}>
          <LogOutIcon />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
