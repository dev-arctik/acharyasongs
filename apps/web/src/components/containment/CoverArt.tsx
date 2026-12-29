// apps/web/src/components/containment/CoverArt.tsx
// Cover art. The source corpus has no images at all — no covers, no photographs — so every
// picture in this app is made rather than found.
//
// For a SONG the best artwork is its own painted cover, made from a reading of that song (useSongCover in packages/client knows which songs have one).
// Until a song has one, its artwork comes from the song's own theme, derived in packages/core from the imagery in its verses and translation: a song that opens at sunrise gets dawn, a song of separation gets an empty road in mist.
// Either way the picture is a property of the text rather than decoration laid on top of it.
//
// For a SINGER or a BOOK there is no text to read, so the artwork is assigned deterministically
// from the id and the initials sit over it. These are explicitly NOT portraits: the singers are
// living people and the acaryas are revered figures with real likenesses, and inventing a face
// for either would be worse than showing none.
//
// The gradient underneath is not a placeholder to be removed — it is what remains if a theme has
// no artwork yet. For a person the monogram sits on that gradient and the photograph, when there
// is one, is painted over the top, so a card is never a blank disc while its image loads.

import { useState } from "react";

import { fallbackArt, initials, type SongTheme } from "@acharyasongs/core";
import { corpusUrl, useSongCover } from "@acharyasongs/client";


type Shape = "square" | "circle";
type Size = "sm" | "md" | "lg" | "xl";
type Kind = "song" | "person" | "book";

interface Props {
  id: string;
  label: string;
  /** A real photograph, when one has been licensed. Wins over the monogram. */
  photoUrl?: string | null;
  /** A song's own theme. Omit for people and books; one is derived from the id instead. */
  theme?: SongTheme;
  kind?: Kind;
  shape?: Shape;
  size?: Size;
  className?: string;
  /** Fill the container's width instead of taking a fixed size. */
  fill?: boolean;
  /**
   * Like fill, but fits BOTH the container's width and height, staying square. The parent must be a size container ([container-type:size]).
   * For the full player: sizing by width alone overflowed short screens and covered the title, seek bar and close button.
   */
  contain?: boolean;
}

const SIZES: Record<Size, string> = {
  sm: "size-12 text-h3",
  md: "size-16 text-h1",
  lg: "size-40 text-hero",
  xl: "size-56 text-hero",
};

function CoverArt({ id, label, photoUrl, theme, kind = "song", shape = "square", size = "md", className = "", fill = false, contain = false }: Props) {
  const [artFailed, setArtFailed] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const { hue, hue2, light, theme: fallbackTheme } = fallbackArt(id);
  const cover = useSongCover(kind === "song" ? id : null);

  const isPerson = kind === "person";
  const art = theme ?? fallbackTheme;

  // A person with a licensed photograph shows it. Otherwise a monogram — never a generated
  // face. A synthetic likeness published under a real person's name is a fake photograph of
  // that person, and these are living devotees and revered acaryas whose real images are
  // venerated; a plausible wrong face is worse than an honest letter.
  const showPhoto = Boolean(photoUrl) && !artFailed;
  // Only for a song with no cover of its own: shown beneath a cover that was still loading, it looked like the wrong picture.
  const showLandscape = !isPerson && !artFailed && (cover === null || coverFailed);

  // audit-ignore: computed per id, so it cannot be a token — 1,392 songs would need 1,392 of
  // them. The hues are a fixed, curated set. A person gets a flatter, darker disc because a
  // letter sits on it; a song's art is a backdrop and can carry more light.
  const fillGradient = isPerson
    ? `linear-gradient(160deg, oklch(0.42 0.09 ${hue}), oklch(0.30 0.07 ${hue2}))`
    : `linear-gradient(145deg, hsl(${hue} 48% ${light}%), hsl(${hue2} 38% ${light - 14}%))`;

  let sizing = SIZES[size];
  if (contain) sizing = "aspect-square w-[min(100cqw,100cqh)] text-hero";
  else if (fill) sizing = "w-full aspect-square text-hero";

  return (
    <div
      aria-hidden="true"
      className={`relative grid shrink-0 place-items-center overflow-hidden font-semibold text-white/90 ${
        shape === "circle" ? "rounded-full" : "rounded-md"
      } ${sizing} ${className}`}
      style={{ backgroundImage: fillGradient }}
    >
      {/*
        The monogram is drawn for every person, including one who has a photograph, and the
        photo is painted over it. The images are lazy, so on a long grid a card can sit for a
        moment with its picture still in flight; with the letter only rendered in the no-photo
        case, that moment showed an empty coloured disc and read as a broken card rather than a
        loading one. Keeping it underneath also covers a photo that 404s before onError fires.
        It must come first: both layers are in the same stacking context, so the absolutely
        positioned images paint over it only by being later in the DOM.
      */}
      {isPerson && (
        <span className="relative select-none tracking-tight text-white/95">{initials(label)}</span>
      )}

      {showPhoto && (
        <img
          src={corpusUrl(photoUrl!)}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setArtFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}

      {showLandscape && (
        <img
          src={corpusUrl(`art/${art}.jpg`)}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setArtFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}

      {/* The gradient shows until the cover arrives; if it fails, the theme art takes its place. */}
      {cover && !coverFailed && (
        <img
          src={cover}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setCoverFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  );
}

export default CoverArt;
