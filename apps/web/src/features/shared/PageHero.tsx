// apps/web/src/features/shared/PageHero.tsx
// The header every collection page opens with: cover, what kind of thing this is, its name,
// a line of context, and the actions. One component so a singer, an acarya, a book and a song
// all announce themselves the same way.

import type { ReactNode } from "react";

import type { SongTheme } from "@acharyasongs/core";

import CoverArt from "../../components/containment/CoverArt";

interface Props {
  id: string;
  kind: string;
  artKind?: "song" | "person" | "book";
  photoUrl?: string;
  theme?: SongTheme;
  title: string;
  meta?: ReactNode;
  /** A short paragraph about the subject, directly under the name where it belongs. */
  description?: ReactNode;
  shape?: "square" | "circle";
  actions?: ReactNode;
  serifTitle?: boolean;
}

function PageHero({ id, kind, title, meta, description, shape = "square", actions, serifTitle = false, artKind = "book", theme, photoUrl }: Props) {
  return (
    <header className="relative overflow-hidden px-4 pb-6 pt-8">
      {/* A wash behind the cover, so each page feels like its own place rather than a template. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-40 blur-3xl"
        style={{ backgroundImage: "radial-gradient(60% 60% at 30% 0%, var(--color-accent), transparent 70%)" }}
      />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
        <CoverArt id={id} label={title} shape={shape} size="xl" kind={artKind} theme={theme} photoUrl={photoUrl} className="shadow-raised" />
        <div className="min-w-0">
          <p className="text-overline uppercase tracking-wide text-muted">{kind}</p>
          <h1 className={`mt-1 text-hero text-ink ${serifTitle ? "font-verse" : ""}`}>{title}</h1>
          {meta && <p className="mt-2 text-body text-muted">{meta}</p>}
          {description && <div className="mt-3 max-w-prose">{description}</div>}
        </div>
      </div>
      {actions && <div className="mt-6 flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

export default PageHero;
