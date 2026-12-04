import { HomeIcon, LayoutDashboardIcon, SearchIcon, ShieldIcon, UserRoundIcon, type LucideIcon } from "lucide-react";
import type { AuthUser, Role } from "@/lib/api";

export type NavItem = { href: string; label: string; icon: LucideIcon; role: Role };

/** The top bar's tabs: one per area, shown to the roles that can open it. */
const NAV_ITEMS: NavItem[] = [
  { href: "/home", label: "My pets", icon: HomeIcon, role: "OWNER" },
  { href: "/cuidadores", label: "Buscar cuidadores", icon: SearchIcon, role: "OWNER" },
  { href: "/dashboard", label: "Sitter dashboard", icon: LayoutDashboardIcon, role: "SITTER" },
  { href: "/cuidador/perfil", label: "Mi perfil público", icon: UserRoundIcon, role: "SITTER" },
  { href: "/admin", label: "Admin", icon: ShieldIcon, role: "ADMIN" },
];

export function navItemsFor(user: AuthUser): NavItem[] {
  return NAV_ITEMS.filter((item) => user.roles?.includes(item.role));
}

export function homeFor(user: AuthUser): string {
  return navItemsFor(user)[0]?.href ?? "/";
}

export function isNavItemActive(href: string, pathname: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function signInPathFor(user: AuthUser | null): string {
  return user?.roles?.includes("ADMIN") ? "/admin/login" : "/login";
}
