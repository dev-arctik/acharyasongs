// apps/web/src/hooks/useModal.ts
// Browser plumbing for a modal dialog rendered in a portal outside #root: while it is open the app behind it is inert and does not scroll, and on close focus returns to whatever opened it.
// Inert is what keeps Tab inside the dialog (WCAG 2.4.3); the opaque overlay only hid the page, so focus used to walk out onto controls nobody could see.

import { useEffect } from "react";

export function useModal(): void {
  useEffect(() => {
    const app = document.getElementById("root");
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;

    app?.setAttribute("inert", "");
    document.body.style.overflow = "hidden";

    return () => {
      app?.removeAttribute("inert");
      document.body.style.overflow = overflow;
      // The opener may have unmounted meanwhile (a route change from inside the dialog); then there is nothing sensible to return to.
      if (opener?.isConnected) opener.focus();
    };
  }, []);
}
