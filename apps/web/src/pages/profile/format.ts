import type { DifficultyId, WorldId } from "@brick-blaster/contracts";
import { locale, t } from "../../i18n/language";

export const WORLDS: readonly { id: WorldId }[] = [
  { id: "espace" },
  { id: "arcade" },
  { id: "limbes" },
];
export const DIFFICULTIES: readonly DifficultyId[] = [0, 1, 2];

/** 48213 → « 48 213 » (« 48,213 » in English); null → « — ». */
export const formatScore = (value: number | null): string =>
  value === null ? "—" : new Intl.NumberFormat(locale()).format(value);

/** 45600 s → « 12 h 40 »; under an hour, « 18 min ». */
export function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return t().format.minutes(minutes);
  return t().format.hours(Math.floor(minutes / 60), String(minutes % 60).padStart(2, "0"));
}

export const formatDate = (iso: string): string =>
  new Intl.DateTimeFormat(locale(), { day: "numeric", month: "short" }).format(new Date(iso));

/** « Aujourd'hui », « Hier », then the short date. */
export function formatDay(iso: string, now = new Date()): string {
  const day = new Date(iso);
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (day.getTime() >= midnight) return t().format.today;
  if (day.getTime() >= midnight - 86_400_000) return t().format.yesterday;
  return formatDate(iso);
}

export const worldName = (id: WorldId): string => t().worlds[id];
export const difficultyName = (id: DifficultyId): string => t().difficulties[id]!;
