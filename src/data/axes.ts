import type { AxisMeta, EmotionId } from "../types";

export const AXES: Record<EmotionId, AxisMeta> = {
  JOY: {
    id: "JOY",
    name: "Radość",
    en: "Joy",
    oppositeId: "SADNESS",
    accentHex: "#facc15",
    bgClass: "bg-amber-400/12 dark:bg-amber-400/12",
    borderClass: "border-amber-400/40",
    badgeClass: "bg-amber-400/20 text-amber-800 dark:text-amber-200 border-amber-400/40",
    levels: [
      { level: 1, roman: "I", label: "Pogoda ducha", targetId: "plutchik-pogoda-ducha" },
      { level: 2, roman: "II", label: "Szczęście / Radość", targetId: "szczescie" },
      { level: 3, roman: "III", label: "Euforia", targetId: "euforia" },
    ],
  },
  SADNESS: {
    id: "SADNESS",
    name: "Smutek",
    en: "Sadness",
    oppositeId: "JOY",
    accentHex: "#3b82f6",
    bgClass: "bg-blue-500/12 dark:bg-blue-500/12",
    borderClass: "border-blue-400/40",
    badgeClass: "bg-blue-500/20 text-blue-800 dark:text-blue-200 border-blue-400/40",
    levels: [
      { level: 1, roman: "I", label: "Przygnębienie / Zaduma", targetId: "przygniebienie" },
      { level: 2, roman: "II", label: "Smutek", targetId: "smutek" },
      { level: 3, roman: "III", label: "Żałoba / Depresja", targetId: "zaloba" },
    ],
  },
  TRUST: {
    id: "TRUST",
    name: "Zaufanie",
    en: "Trust",
    oppositeId: "DISGUST",
    accentHex: "#22c55e",
    bgClass: "bg-emerald-500/12 dark:bg-emerald-500/12",
    borderClass: "border-emerald-400/40",
    badgeClass: "bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 border-emerald-400/40",
    levels: [
      { level: 1, roman: "I", label: "Akceptacja", targetId: "akceptacja" },
      { level: 2, roman: "II", label: "Zaufanie", targetId: "plutchik-zaufanie" },
      { level: 3, roman: "III", label: "Podziw", targetId: "podziw" },
    ],
  },
  DISGUST: {
    id: "DISGUST",
    name: "Wstręt",
    en: "Disgust",
    oppositeId: "TRUST",
    accentHex: "#a855f7",
    bgClass: "bg-purple-500/12 dark:bg-purple-500/12",
    borderClass: "border-purple-400/40",
    badgeClass: "bg-purple-500/20 text-purple-800 dark:text-purple-200 border-purple-400/40",
    levels: [
      { level: 1, roman: "I", label: "Obojętność / Niesmak", targetId: "obojetnosc" },
      { level: 2, roman: "II", label: "Wstręt", targetId: "wstret" },
      { level: 3, roman: "III", label: "Odraza", targetId: "plutchik-odraza" },
    ],
  },
  FEAR: {
    id: "FEAR",
    name: "Strach",
    en: "Fear",
    oppositeId: "ANGER",
    accentHex: "#14b8a6",
    bgClass: "bg-teal-500/12 dark:bg-teal-500/12",
    borderClass: "border-teal-400/40",
    badgeClass: "bg-teal-500/20 text-teal-800 dark:text-teal-200 border-teal-400/40",
    levels: [
      { level: 1, roman: "I", label: "Niepokój", targetId: "niepokoj" },
      { level: 2, roman: "II", label: "Strach", targetId: "strach" },
      { level: 3, roman: "III", label: "Przerażenie", targetId: "przerazenie" },
    ],
  },
  ANGER: {
    id: "ANGER",
    name: "Gniew",
    en: "Anger",
    oppositeId: "FEAR",
    accentHex: "#ef4444",
    bgClass: "bg-rose-500/12 dark:bg-rose-500/12",
    borderClass: "border-rose-400/40",
    badgeClass: "bg-rose-500/20 text-rose-800 dark:text-rose-200 border-rose-400/40",
    levels: [
      { level: 1, roman: "I", label: "Irytacja", targetId: "irytacja" },
      { level: 2, roman: "II", label: "Złość", targetId: "zlosc" },
      { level: 3, roman: "III", label: "Wściekłość", targetId: "wscieklosc" },
    ],
  },
  SURPRISE: {
    id: "SURPRISE",
    name: "Zaskoczenie",
    en: "Surprise",
    oppositeId: "ANTICIPATION",
    accentHex: "#06b6d4",
    bgClass: "bg-cyan-500/12 dark:bg-cyan-500/12",
    borderClass: "border-cyan-400/40",
    badgeClass: "bg-cyan-500/20 text-cyan-800 dark:text-cyan-200 border-cyan-400/40",
    levels: [
      { level: 1, roman: "I", label: "Zdziwienie", targetId: "plutchik-zdziwienie" },
      { level: 2, roman: "II", label: "Zaskoczenie", targetId: "zaskoczenie" },
      { level: 3, roman: "III", label: "Zdumienie", targetId: "zdumienie" },
    ],
  },
  ANTICIPATION: {
    id: "ANTICIPATION",
    name: "Oczekiwanie",
    en: "Anticipation",
    oppositeId: "SURPRISE",
    accentHex: "#f97316",
    bgClass: "bg-orange-500/12 dark:bg-orange-500/12",
    borderClass: "border-orange-400/40",
    badgeClass: "bg-orange-500/20 text-orange-800 dark:text-orange-200 border-orange-400/40",
    levels: [
      { level: 1, roman: "I", label: "Zainteresowanie", targetId: "plutchik-zainteresowanie" },
      { level: 2, roman: "II", label: "Wyczekiwanie", targetId: "wyczekiwanie" },
      { level: 3, roman: "III", label: "Czujność", targetId: "plutchik-czujnosc" },
    ],
  },
};

/**
 * Układ 2x4 zgodny z życzeniem:
 * Poziomo: pary przeciwieństw
 * Pionowo (lewa kolumna): Radość -> Zaufanie -> Strach -> Zaskoczenie
 */
export const OPPOSITE_ROWS: [EmotionId, EmotionId][] = [
  ["JOY", "SADNESS"],
  ["TRUST", "DISGUST"],
  ["FEAR", "ANGER"],
  ["SURPRISE", "ANTICIPATION"],
];

export const ROMAN_LEVEL: Record<1 | 2 | 3, "I" | "II" | "III"> = {
  1: "I",
  2: "II",
  3: "III",
};
