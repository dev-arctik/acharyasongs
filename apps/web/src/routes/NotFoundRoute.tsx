// apps/web/src/routes/NotFoundRoute.tsx
// Unknown URL. Calm, not alarming — a mistyped link is not an error worth shouting about.

import { Link } from "react-router";

function NotFoundRoute() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="font-verse text-h1 text-ink">Not here</h1>
      <p className="mt-2 text-muted">That page is not part of the collection.</p>
      <Link to="/" className="mt-6 inline-block text-accent hover:underline">
        Back to the songs
      </Link>
    </div>
  );
}

export default NotFoundRoute;
