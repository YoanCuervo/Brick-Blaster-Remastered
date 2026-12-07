import type { CSSProperties } from "react";
import { HOME_ART } from "./levelArt";

interface BrickArtProps {
  /** A 640×480 level capture; the home page's by default. */
  src?: string;
  style?: CSSProperties;
}

/** A game level at the start of a round, cropped to fill its frame; decorative. */
export function BrickArt({ src = HOME_ART, style }: BrickArtProps) {
  return (
    <img
      src={src}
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
