// apps/web/src/routes/CreditsRoute.tsx
// Where everything in this app came from. The words live in packages/core (credits.ts), because the photographs' licences require them and the phone app must say the same.

import { useMemo, type ReactNode } from "react";
import { Link } from "react-router";

import { CREDITS_INTRO, CREDIT_SECTIONS, PORTRAITS_INTRO, portraitCreditLine, portraitCredits, type CreditText } from "@acharyasongs/core";
import { loadComposers, loadPerformers, useAsync } from "@acharyasongs/client";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-h1 text-ink">{title}</h2>
      <div className="mt-3 flex max-w-prose flex-col gap-3 text-body leading-relaxed text-translation-ink">{children}</div>
    </section>
  );
}

function Linked({ parts }: { parts: readonly CreditText[] }) {
  return parts.map((part, i) =>
    typeof part === "string" ? part : (
      <a key={i} href={part.url} target="_blank" rel="noopener noreferrer" className="text-ink underline">{part.text}</a>
    ),
  );
}

function CreditsRoute() {
  const performers = useAsync(loadPerformers, []);
  const composers = useAsync(loadComposers, []);
  const portraits = useMemo(
    () => portraitCredits(performers.status === "ready" ? performers.data : [], composers.status === "ready" ? composers.data : []),
    [performers, composers],
  );

  return (
    <div className="px-4 pb-32 pt-8">
      <h1 className="text-hero text-ink">Credits</h1>
      <p className="mt-2 max-w-prose text-body text-muted">{CREDITS_INTRO}</p>

      {CREDIT_SECTIONS.map(({ title, paragraphs }) => (
        <Section key={title} title={title}>
          {paragraphs.map((parts, i) => <p key={i}><Linked parts={parts} /></p>)}
        </Section>
      ))}

      {portraits.length > 0 && (
        <Section title="Portraits">
          <p>{PORTRAITS_INTRO}</p>
          <ul className="flex list-none flex-col gap-3 p-0">
            {portraits.map((p) => (
              <li key={p.id}>
                <Link to={p.to} className="text-ink underline">{p.name}</Link> — <Linked parts={portraitCreditLine(p.credit)} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

export default CreditsRoute;
