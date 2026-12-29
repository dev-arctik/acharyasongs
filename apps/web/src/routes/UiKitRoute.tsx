// apps/web/src/routes/UiKitRoute.tsx
// The design system showcase and the source of truth for the kit. A primitive or token appears
// here, in every state, before anything else consumes it. If this page and a component
// disagree, this page wins.

import type { ReactNode } from "react";
import { useState } from "react";

import Button from "../components/actions/Button";
import IconButton from "../components/actions/IconButton";
import Banner from "../components/communication/Banner";
import Skeleton from "../components/communication/Skeleton";
import Card from "../components/containment/Card";
import CoverArt from "../components/containment/CoverArt";
import Divider from "../components/containment/Divider";
import FlatZone from "../components/containment/FlatZone";
import Grid from "../components/containment/Grid";
import Tile from "../components/containment/Tile";
import SearchField from "../components/input/SearchField";
import Chip from "../components/selection/Chip";
import { useReaderPrefs } from "@acharyasongs/client";
import { CloseIcon, PauseIcon, PlayIcon } from "../components/icons";

const SURFACES = ["canvas", "surface", "surface-raised", "surface-hover", "surface-accent", "surface-danger"];
const INKS = ["ink", "verse-ink", "translation-ink", "muted", "faint", "on-accent"];
const ACCENTS = ["accent", "accent-hover", "playing", "danger", "focus"];
const LINES = ["border", "border-strong", "border-interactive"];

const TYPE = [
  { role: "hero", cls: "text-hero" },
  { role: "display", cls: "text-display" },
  { role: "h1", cls: "text-h1" },
  { role: "h2", cls: "text-h2" },
  { role: "h3", cls: "text-h3" },
  { role: "verse", cls: "text-verse font-verse" },
  { role: "translation", cls: "text-translation" },
  { role: "body", cls: "text-body" },
  { role: "caption", cls: "text-caption" },
  { role: "overline", cls: "text-overline uppercase tracking-wide" },
];

function Swatches({ names }: { names: string[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2">
      {names.map((name) => (
        <div key={name} className="flex items-center gap-2 rounded-md border border-border p-2">
          <span
            className="size-8 shrink-0 rounded-sm border border-border-interactive"
            style={{ background: `var(--color-${name})` }}
          />
          <code className="truncate text-caption text-muted">{name}</code>
        </div>
      ))}
    </div>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-h1 text-ink">{title}</h2>
      {note && <p className="mt-1 text-caption text-muted">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function UiKitRoute() {
  const { prefs, update } = useReaderPrefs();
  const [chip, setChip] = useState(true);

  return (
    <div className="px-4 pb-16 pt-8">
      <h1 className="text-hero text-ink">UI Kit</h1>
      <p className="mt-1 max-w-prose text-body text-muted">
        Every semantic token and primitive, in every state. Components reference the semantic layer
        only — never a primitive token, never a raw value.
      </p>
      <div className="mt-4">
        <Chip
          selected={prefs.theme === "day"}
          onClick={() => update({ theme: prefs.theme === "day" ? "night" : "day" })}
        >
          {prefs.theme === "day" ? "Day mode" : "Night mode"}
        </Chip>
      </div>

      <Section title="Surfaces" note="In elevation order. A dark UI elevates rather than sinks.">
        <Swatches names={SURFACES} />
      </Section>

      <Section
        title="Text colours"
        note="Verified against --color-surface in both themes: ink 16.9/16.2, translation 12.3/9.7, muted 7.1/5.9, faint 4.9/5.2. All clear WCAG 1.4.3."
      >
        <Swatches names={INKS} />
      </Section>

      <Section title="Accent and state" note="Playing state is always paired with a non-colour signal — WCAG 1.4.1.">
        <Swatches names={ACCENTS} />
      </Section>

      <Section
        title="Lines"
        note="border is decorative. border-interactive defines a control's boundary and reaches 3:1 — WCAG 1.4.11."
      >
        <Swatches names={LINES} />
      </Section>

      <Section title="Type scale" note="A distinguished value is an existing step plus treatment, never a new step.">
        <div className="flex flex-col gap-3">
          {TYPE.map((t) => (
            <div key={t.role} className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <code className="w-24 shrink-0 text-caption text-muted">{t.role}</code>
              <span className={`${t.cls} text-ink`}>gopī-bhartuḥ pada-kamalayor</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Spacing" note="Shown as the gap between two blocks — a bar whose width equals the value teaches nothing.">
        <div className="flex flex-col gap-2">
          {[1, 2, 3, 4, 6, 8, 12].map((n) => (
            <div key={n} className="flex items-center gap-3">
              <code className="w-24 shrink-0 text-caption text-muted">space-{n}</code>
              <div className="flex items-center">
                <span className="size-6 rounded-sm bg-surface-hover" />
                <span style={{ width: `calc(${n} * var(--spacing))` }} />
                <span className="size-6 rounded-sm bg-surface-hover" />
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Cover art" note="Generated from a hash of the id: the corpus has no images, and the same id always yields the same cover.">
        <div className="flex flex-wrap items-end gap-3">
          {["gitavali", "saranagati", "hh-radhanath-swami", "hg-agnidev-prabhu", "doyal-nitai"].map((id) => (
            <CoverArt key={id} id={id} label={id.replace(/-/g, " ")} size="md" />
          ))}
          <CoverArt id="hh-radhanath-swami" label="HH Radhanath Swami" shape="circle" size="md" />
        </div>
        {/* `contain` fits a short, wide box by its height, which is what keeps the full player's controls clear on small screens. */}
        <p className="mt-4 text-caption text-muted">contain — fits the smaller side of a size container (the full player)</p>
        <div className="mt-2 flex h-24 w-64 items-center justify-center rounded-md border border-border [container-type:size]">
          <CoverArt id="doyal-nitai" label="doyal nitai" contain />
        </div>
      </Section>

      <Section title="Actions">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="primary" disabled>Disabled</Button>
          <Button variant="secondary" size="sm">Small</Button>
          <IconButton label="Play"><PlayIcon /></IconButton>
          <IconButton label="Pause" tone="accent"><PauseIcon /></IconButton>
          <IconButton label="Disabled action" disabled><CloseIcon /></IconButton>
        </div>
      </Section>

      <Section title="Selection" note="Selected state carries a mark as well as a colour — WCAG 1.4.1.">
        <div className="flex flex-wrap items-center gap-2">
          <Chip selected={chip} onClick={() => setChip(!chip)}>Toggle me</Chip>
          <Chip selected={false}>Unselected</Chip>
          <Chip selected>Selected</Chip>
        </div>
      </Section>

      <Section title="Input">
        <SearchField label="Search" placeholder="Try krsna" className="max-w-sm" />
      </Section>

      <Section title="Communication">
        <div className="flex max-w-xl flex-col gap-3">
          <Banner>An informational message — nothing is wrong.</Banner>
          <Banner tone="danger">Something failed and the reader needs to know.</Banner>
          <div className="flex flex-col gap-2">
            <Skeleton variant="title" width="60%" />
            <Skeleton />
            <Skeleton width="80%" />
            <Skeleton variant="block" />
            <Skeleton variant="thumb" />
          </div>
        </div>
      </Section>

      <Section title="Containment" note="A Card inside a FlatZone drops its shadow, because elevation only reads against the surface it was designed for.">
        <div className="grid gap-3 sm:grid-cols-2">
          <Card className="p-4">
            <p className="text-ink">On the page background — raised.</p>
          </Card>
          <FlatZone>
            <div className="rounded-lg bg-surface-hover p-3">
              <Card className="p-4">
                <p className="text-ink">On a tinted panel — flat.</p>
              </Card>
            </div>
          </FlatZone>
        </div>
        <Divider className="my-6" />
      </Section>

      <Section title="Tiles and grid">
        <Grid>
          <Tile to="/ui-kit" id="gitavali" title="Gitavali" subtitle="52 songs" />
          <Tile to="/ui-kit" id="saranagati" title="Saranagati" subtitle="53 songs" />
          <Tile to="/ui-kit" id="hh-radhanath-swami" title="HH Radhanath Swami" subtitle="46 recordings" kind="person" />
        </Grid>
      </Section>
    </div>
  );
}

export default UiKitRoute;
