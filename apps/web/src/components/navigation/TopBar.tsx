// apps/web/src/components/navigation/TopBar.tsx
// A thin sticky bar carrying search. Search used to be a nav destination, which spent one of
// four precious tab-bar slots on something that is really an action rather than a place —
// and left the app with no way to browse songs at all. It now lives here, reachable from every
// page, and the slot it freed became Songs.

import { Link, useLocation } from "react-router";

import { SearchIcon } from "../icons";

function TopBar() {
  const { pathname } = useLocation();
  // On the search page itself the field is right there, so the button would be a dead control.
  const onSearch = pathname.startsWith("/search");

  return (
    <div className="sticky top-0 z-30 flex h-14 items-center justify-end gap-2 bg-canvas/90 px-4 backdrop-blur">
      {!onSearch && (
        <Link
          to="/search"
          className="flex h-10 items-center gap-2 rounded-full bg-surface px-4 text-h3 text-muted transition-colors hover:bg-surface-hover hover:text-ink"
        >
          <SearchIcon size="md" />
          <span className="hidden sm:inline">Search</span>
          <span className="sr-only sm:hidden">Search</span>
        </Link>
      )}
    </div>
  );
}

export default TopBar;
