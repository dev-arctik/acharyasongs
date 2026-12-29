// apps/web/src/components/communication/Banner.tsx
// Inline message. Distinguishes "not there yet" from "something broke" — a reader who hits a
// song with no recordings should not see the same treatment as a failed network call.

import type { ReactNode } from "react";

type Tone = "info" | "danger";

interface Props {
  tone?: Tone;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

const TONES: Record<Tone, string> = {
  info: "bg-surface-raised border-border text-ink",
  danger: "bg-surface-danger border-danger text-ink",
};

function Banner({ tone = "info", children, action, className = "" }: Props) {
  return (
    <div
      role={tone === "danger" ? "alert" : undefined}
      className={`flex flex-wrap items-center justify-between gap-3 rounded-md border px-4 py-3 text-body ${TONES[tone]} ${className}`}
    >
      <span>{children}</span>
      {action}
    </div>
  );
}

export default Banner;
