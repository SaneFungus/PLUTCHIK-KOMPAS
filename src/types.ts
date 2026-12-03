export type EmotionId =
  | "JOY"
  | "TRUST"
  | "FEAR"
  | "SURPRISE"
  | "SADNESS"
  | "DISGUST"
  | "ANGER"
  | "ANTICIPATION";

export type IntensityLevel = 1 | 2 | 3;

export type AppMode = "simple" | "advanced";
export type CardDetailMode = "minimum" | "maximum";

export interface PlutchikComponent {
  emotion: EmotionId;
  level: IntensityLevel;
}

export interface TransitionLink {
  pl: string;
  id: string | null;
}

export interface ThesaurusData {
  definition: string;
  physicalSignals: string[];
  internalSensations: string[];
  mentalReactions: string[];
  acuteOrLongTerm: string[];
  suppressionSigns: string[];
}

export interface EmotionEntry {
  id: string;
  pl: string;
  en: string;
  sourceFile?: string;
  isSyntheticPrimary?: boolean;
  relatedIds?: string[];
  plutchik: {
    key: string;
    components: PlutchikComponent[];
    kind: "primary" | "dyad" | "triad" | "quad";
    hasOppositePair: boolean;
    mixNote: string;
  };
  deepGoal: string;
  vector: string;
  actionGroup: string;
  actionVerbs: string[];
  transitions: {
    escalatesTo: TransitionLink[];
    deescalatesTo: TransitionLink[];
  };
  thesaurus: ThesaurusData;
}

export interface AxisLevelInfo {
  level: IntensityLevel;
  roman: "I" | "II" | "III";
  label: string;
  targetId: string;
}

export interface AxisMeta {
  id: EmotionId;
  name: string;
  en: string;
  oppositeId: EmotionId;
  accentHex: string;
  bgClass: string;
  borderClass: string;
  badgeClass: string;
  levels: [AxisLevelInfo, AxisLevelInfo, AxisLevelInfo];
}
