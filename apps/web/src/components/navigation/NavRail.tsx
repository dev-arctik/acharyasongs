// apps/web/src/components/navigation/NavRail.tsx
// Desktop side navigation. Hidden on phones, where TabBar takes over — a rail and a tab bar are
// the same navigation at two widths, never both at once.

import { Link, useLocation } from "react-router";

import { NAV_ITEMS } from "./navItems";

function NavRail() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Main"
      className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-0.5 border-r border-border bg-surface p-3 md:flex"
    >
      <Link to="/" className="mb-5 px-3 py-2 font-verse text-h1 text-ink">
        AcharyaSongs
      </Link>
      {NAV_ITEMS.map(({ to, label, Glyph }) => {
        const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
        return (
          <Link
            key={to}
            to={to}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-h3 transition-colors ${
              active ? "bg-surface-hover text-ink" : "text-muted hover:text-ink"
            }`}
          >
            <Glyph size="md" />
            {label}
          </Link>
        );
      })}

      <Link
        to="/credits"
        className="mt-auto rounded-md px-3 py-2 text-caption text-faint transition-colors hover:text-muted"
      >
        Credits
      </Link>
    </nav>
  );
}

export default NavRail;
