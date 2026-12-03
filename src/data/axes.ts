import type { AxisMeta, EmotionId } from "../types";

/**
 * Kolory emocji (te same w trybie jasnym i ciemnym). onAccentHex: kolor
 * tekstu na tle w kolorze emocji (czarny lub biały, wyższy kontrast).
 */
export const AXES: Record<EmotionId, AxisMeta> = {
  JOY: {
    id: "JOY",
    name: "Radość",
    en: "Joy",
    oppositeId: "SADNESS",
    accentHex: "#FCB711",
    onAccentHex: "#000000",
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
    // Granat zależy od trybu (index.css): jaśniejszy w ciemnym, oryginalny w jasnym.
    accentHex: "var(--emo-smutek)",
    onAccentHex: "#ffffff",
    levels: [
      { level: 1, roman: "I", label: "Przygnębienie / Zaduma", targetId: "przygnebienie" },
      { level: 2, roman: "II", label: "Smutek", targetId: "smutek" },
      { level: 3, roman: "III", label: "Żałoba / Depresja", targetId: "zaloba" },
    ],
  },
  TRUST: {
    id: "TRUST",
    name: "Zaufanie",
    en: "Trust",
    oppositeId: "DISGUST",
    accentHex: "#A3E500",
    onAccentHex: "#000000",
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
    accentHex: "#6460AA",
    onAccentHex: "#ffffff",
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
    accentHex: "#0DB14B",
    onAccentHex: "#000000",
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
    accentHex: "#CC004C",
    onAccentHex: "#ffffff",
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
    accentHex: "#0089D0",
    onAccentHex: "#000000",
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
    accentHex: "#F37021",
    onAccentHex: "#000000",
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
