// apps/web/src/components/containment/Divider.tsx
// A hairline rule. Decorative by default, so it is hidden from screen readers.

function Divider({ className = "" }: { className?: string }) {
  return <hr aria-hidden="true" className={`border-0 border-t border-border ${className}`} />;
}

export default Divider;
