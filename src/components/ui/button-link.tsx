import Link from "next/link";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

type ButtonLinkProps = Omit<ComponentProps<typeof Button>, "render" | "nativeButton"> & {
  href: ComponentProps<typeof Link>["href"];
};

/**
 * A link that looks like a button. It stays a real `<a>`, so middle-click, "open in new tab" and
 * the status bar preview all work — a `<button>` that navigates with JavaScript has none of that.
 *
 * <p>Exists because Base UI's `Button` assumes `nativeButton` is true and warns when `render`
 * replaces it with something that isn't a `<button>`. Setting that flag in one place beats
 * repeating it at every call site and forgetting it at the next one.
 */
export default function ButtonLink({ href, ...props }: ButtonLinkProps) {
  return <Button render={<Link href={href} />} nativeButton={false} {...props} />;
}
