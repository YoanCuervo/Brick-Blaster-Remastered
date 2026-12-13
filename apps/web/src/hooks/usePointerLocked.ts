import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void): () => void {
  document.addEventListener("pointerlockchange", onChange);
  return () => document.removeEventListener("pointerlockchange", onChange);
}

/** Whether the game holds the mouse: its canvas is the only element of the site that locks it. */
export function usePointerLocked(): boolean {
  return useSyncExternalStore(subscribe, () => document.pointerLockElement !== null);
}
