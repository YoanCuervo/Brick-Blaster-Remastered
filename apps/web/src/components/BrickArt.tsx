import type { CSSProperties } from "react";
import { useLanguage } from "../i18n/language";
import { HOME_ART, type LevelArt } from "./levelArt";

interface BrickArtProps {
  /** A 640×480 level capture, in the site's language; the home page's by default. */
  art?: LevelArt;
  style?: CSSProperties;
}

/** A game level at the start of a round, cropped to fill its frame; decorative. */
export function BrickArt({ art = HOME_ART, style }: BrickArtProps) {
  const language = useLanguage();
  return (
    <img
      src={art[language]}
      alt=""
      aria-hidden="true"
      width={640}
      height={480}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
        background: "#050505",
        ...style,
      }}
    />
  );
}
