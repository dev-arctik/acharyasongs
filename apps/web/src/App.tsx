// apps/web/src/App.tsx
// App shell. The listener store and the player wrap the router, and the player bar is a
// sibling of the outlet — that is what keeps audio alive across navigation.
// Navigation is a rail on desktop and a tab bar on phones: the same nav at two widths.

import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router";

import { ListenerProvider, PlayerProvider, useListener } from "@acharyasongs/client";

import Skeleton from "./components/communication/Skeleton";
import NavRail from "./components/navigation/NavRail";
import TopBar from "./components/navigation/TopBar";
import TabBar from "./components/navigation/TabBar";
import AppErrorBoundary from "./features/shared/AppErrorBoundary";
import PlayerBar from "./features/player/PlayerBar";
import ReaderPrefsProvider from "./features/reader/ReaderPrefsProvider";
import { webAudio } from "./platform/webAudio";
import { webNowPlaying } from "./platform/webNowPlaying";
import { webStorage } from "./platform/webStorage";
import HomeRoute from "./routes/HomeRoute";
import SongRoute from "./routes/SongRoute";

const SearchRoute = lazy(() => import("./routes/SearchRoute"));
const SongsRoute = lazy(() => import("./routes/SongsRoute"));
const LibraryRoute = lazy(() => import("./routes/LibraryRoute"));
const BooksRoute = lazy(() => import("./routes/BooksRoute"));
const BookRoute = lazy(() => import("./routes/BookRoute"));
const PerformersRoute = lazy(() => import("./routes/PerformersRoute"));
const PerformerRoute = lazy(() => import("./routes/PerformerRoute"));
const ComposersRoute = lazy(() => import("./routes/ComposersRoute"));
const ComposerRoute = lazy(() => import("./routes/ComposerRoute"));
const ExploreRoute = lazy(() => import("./routes/ExploreRoute"));
const MoodRoute = lazy(() => import("./routes/MoodRoute"));
const CreditsRoute = lazy(() => import("./routes/CreditsRoute"));
const UiKitRoute = lazy(() => import("./routes/UiKitRoute"));
const NotFoundRoute = lazy(() => import("./routes/NotFoundRoute"));

function RouteFallback() {
  return (
    <div className="flex flex-col gap-4 px-4 py-8">
      <Skeleton variant="title" width="60%" />
      <Skeleton />
      <Skeleton width="80%" />
    </div>
  );
}

/** Inside ListenerProvider so plays can feed the preference store. */
function Shell() {
  const { notePlayed, noteListen } = useListener();
  const { pathname } = useLocation();

  return (
    <PlayerProvider engine={webAudio} nowPlaying={webNowPlaying} onPlayed={notePlayed} onListen={noteListen}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-md focus:bg-surface-raised focus:px-4 focus:py-2"
      >
        Skip to lyrics
      </a>

      <div className="flex min-h-dvh bg-canvas">
        <NavRail />
        <main id="main" className="min-w-0 flex-1 pb-40 md:pb-28">
          <TopBar />
          <AppErrorBoundary resetKey={pathname}>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomeRoute />} />
              <Route path="/songs/:slug" element={<SongRoute />} />
              <Route path="/search" element={<SearchRoute />} />
              <Route path="/songs" element={<SongsRoute />} />
              <Route path="/library" element={<LibraryRoute />} />
              <Route path="/books" element={<BooksRoute />} />
              <Route path="/books/:bookId" element={<BookRoute />} />
              <Route path="/performers" element={<PerformersRoute />} />
              <Route path="/performers/:performerId" element={<PerformerRoute />} />
              <Route path="/composers" element={<ComposersRoute />} />
              <Route path="/composers/:composerId" element={<ComposerRoute />} />
              <Route path="/explore" element={<ExploreRoute />} />
              <Route path="/explore/:theme" element={<MoodRoute />} />
              <Route path="/credits" element={<CreditsRoute />} />
              <Route path="/ui-kit" element={<UiKitRoute />} />
              <Route path="*" element={<NotFoundRoute />} />
            </Routes>
          </Suspense>
          </AppErrorBoundary>
        </main>
      </div>

      <PlayerBar />
      <TabBar />
    </PlayerProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ReaderPrefsProvider>
        <ListenerProvider store={webStorage}>
          <Shell />
        </ListenerProvider>
      </ReaderPrefsProvider>
    </BrowserRouter>
  );
}

export default App;
