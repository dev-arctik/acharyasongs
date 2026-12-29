// apps/web/src/features/song/TrackListSkeleton.tsx
// Placeholder rows shaped like TrackRow, for a song list whose data is still on its way, so the section never shows an empty heading.

import Skeleton from "../../components/communication/Skeleton";

function TrackListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <ul aria-hidden="true" className="mt-2 flex list-none flex-col gap-3 px-4 pb-8">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="flex items-center gap-3">
          <Skeleton variant="thumb" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton width={`${70 - (i % 3) * 12}%`} />
            <Skeleton width="35%" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default TrackListSkeleton;
