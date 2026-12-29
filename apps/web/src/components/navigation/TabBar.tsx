// apps/web/src/components/navigation/TabBar.tsx
// Mobile bottom navigation. This is the primary navigation, not a fallback: roughly half of
// phone use is one-handed and the bottom strip is the only region a thumb reaches without
// regripping, so the app's top-level moves belong here rather than in a header.

import { Link, useLocation } from "react-router";

import { NAV_ITEMS } from "./navItems";

const MOBILE = NAV_ITEMS.filter((i) => !i.railOnly);

function TabBar() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {MOBILE.map(({ to, label, Glyph }) => {
        const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
        return (
          <Link
            key={to}
            to={to}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-overline transition-colors ${
              active ? "text-ink" : "text-muted"
            }`}
          >
            <Glyph size="md" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export default TabBar;
