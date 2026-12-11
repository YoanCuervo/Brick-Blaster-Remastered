import { useEffect, useRef, useState } from "react";
import { ArtSlideshow } from "./ArtSlideshow";
import type { LevelArt } from "./levelArt";
import { useLanguage } from "../i18n/language";
import "./DemoScreen.css";

interface DemoScreenProps {
  /** Shown while the game loads, and instead of it if it cannot run or motion is reduced. */
  fallback: readonly LevelArt[];
}

/** The game's own demo, playing on its own, muted, cropped to fill its frame; decorative. */
export function DemoScreen({ fallback }: DemoScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [running, setRunning] = useState(false);
  const language = useLanguage();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const controller = new AbortController();
    let observer: IntersectionObserver | undefined;
    // Loaded on demand, as by GameFrame: the engine stays out of the page's own bundle.
    import("@brick-blaster/game/mount")
      .then(({ mountGame }) =>
        mountGame(canvas, {
          signal: controller.signal,
          demo: true,
          fit: "host",
          freeArt: true,
          language,
        }),
      )
      .then(
        (handle) => {
          if (controller.signal.aborted || !handle) return;
          setRunning(true);
          // A hidden tab already stops the game; scrolled out of view, it stops too.
          observer = new IntersectionObserver(([entry]) =>
            handle.setPaused(!entry!.isIntersecting),
          );
          observer.observe(canvas);
        },
        (error: unknown) => console.error(error),
      );
    return () => {
      controller.abort();
      observer?.disconnect();
    };
  }, [language]);

  return (
    <div className="demo-screen">
      {!running && <ArtSlideshow images={fallback} />}
      <canvas
        ref={canvasRef}
        className={running ? "demo-screen-canvas demo-screen-on" : "demo-screen-canvas"}
        aria-hidden="true"
      />
    </div>
  );
}
