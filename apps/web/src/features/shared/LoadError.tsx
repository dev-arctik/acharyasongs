// apps/web/src/features/shared/LoadError.tsx
// The "something broke" state for a page or section whose data failed to load: says so plainly and offers a reload.
// Distinct from not-found on purpose: telling a reader a songbook "is not in the collection" because the network dropped is a false statement about the scripture.

import Banner from "../../components/communication/Banner";
import Button from "../../components/actions/Button";

interface Props {
  /** What failed, in reader's words: "this songbook", "this singer's songs". */
  what: string;
  className?: string;
}

function LoadError({ what, className = "" }: Props) {
  return (
    <Banner
      tone="danger"
      className={className}
      action={
        <Button size="sm" onClick={() => window.location.reload()}>
          Reload
        </Button>
      }
    >
      Could not load {what}. Check your connection and try again.
    </Banner>
  );
}

export default LoadError;
