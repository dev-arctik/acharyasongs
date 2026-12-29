// apps/web/src/components/communication/ExpandableText.tsx
// A paragraph that shows a few lines and expands on request.
//
// The toggle only appears when the text is actually clipped, measured after layout rather than
// guessed from character count — the same string wraps to three lines on a phone and two on a
// desktop, so a length threshold would show "Show more" on text that is already fully visible.

import { useEffect, useRef, useState, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  /** Lines shown before expanding. */
  lines?: number;
  className?: string;
}

function ExpandableText({ children, lines = 3, className = "" }: Props) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [clipped, setClipped] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      // Only meaningful while collapsed; once expanded there is nothing left to clip.
      if (expanded) return;
      setClipped(el.scrollHeight > el.clientHeight + 1);
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children, expanded]);

  return (
    <div className={className}>
      <p
        ref={ref}
        className="text-body leading-relaxed text-translation-ink"
        style={expanded ? undefined : { display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" }}
      >
        {children}
      </p>
      {(clipped || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-1 text-caption font-semibold text-muted hover:text-ink"
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
}

export default ExpandableText;
