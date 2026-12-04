/**
 * Light or dark mode. The page follows the device (`<meta name="color-scheme" content="light dark">`)
 * unless the header's toggle pinned the opposite, kept in localStorage under COLOR_SCHEME_KEY and
 * written into that <meta>, which globals.css maps onto `color-scheme`. The layout's inline script
 * applies a stored value before the first paint.
 */
export const COLOR_SCHEME_KEY = "color-scheme";

type Scheme = "light" | "dark";

function metaTag() {
  return document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
}

function deviceScheme(): Scheme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Writes the pinned scheme into the <meta>, or hands it back to the device with null. */
export function applyColorScheme(pinned: Scheme | null) {
  const meta = metaTag();
  if (meta) meta.content = pinned ?? "light dark";
}

/** The value another tab left in storage, for keeping this one in step. */
export function storedColorScheme(): Scheme | null {
  try {
    const value = localStorage.getItem(COLOR_SCHEME_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

/**
 * Switches to the opposite of what's on screen. Going back to what the device has unpins it, so
 * the page follows the device again; anything else is stored. Whether they match is checked only
 * here: a pinned value the device later happens to match stays pinned (devices that switch with
 * the time of day would otherwise make it impossible to pin one).
 */
export function toggleColorScheme() {
  const content = metaTag()?.content;
  const onScreen: Scheme = content === "light" || content === "dark" ? content : deviceScheme();
  const target: Scheme = onScreen === "dark" ? "light" : "dark";
  const pinned = target === deviceScheme() ? null : target;
  try {
    if (pinned) localStorage.setItem(COLOR_SCHEME_KEY, pinned);
    else localStorage.removeItem(COLOR_SCHEME_KEY);
  } catch {
    // Site data blocked: the switch still applies to this page, it just isn't remembered.
  }
  applyColorScheme(pinned);
}
