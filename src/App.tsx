import { useCallback, useMemo, useState } from "react";
import { Compass } from "lucide-react";
import rawEmotions from "./data/emotions.json";
import { AxisGrid } from "./components/AxisGrid";
import {
  MixSearchPanel,
  type ComponentFilters,
  type FilterValue,
  type KindFilter,
} from "./components/MixSearchPanel";
import { EmotionCardModal } from "./components/EmotionCardModal";
import { useCardRoute } from "./useCardRoute";
import type {
  AppMode,
  CardDetailMode,
  EmotionEntry,
  EmotionId,
  IntensityLevel,
} from "./types";

const EMOTIONS = rawEmotions as EmotionEntry[];
const EMOTION_IDS = new Set(EMOTIONS.map((e) => e.id));

export function App() {
  const [appMode, setAppMode] = useState<AppMode>("simple");
  const [selectedAxis, setSelectedAxis] = useState<EmotionId | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<IntensityLevel>(2);
  const [cardDetailMode, setCardDetailMode] = useState<CardDetailMode>("minimum");

  // Advanced mode search states
  const [filters, setFilters] = useState<ComponentFilters>({});
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");

  const isValidId = useCallback((id: string) => EMOTION_IDS.has(id), []);
  const card = useCardRoute(isValidId);

  const activeEmotion = useMemo(
    () => EMOTIONS.find((e) => e.id === card.activeId) ?? null,
    [card.activeId]
  );
  const previousEmotion = useMemo(
    () => EMOTIONS.find((e) => e.id === card.previousId) ?? null,
    [card.previousId]
  );

  const handleSelectTile = (axisId: EmotionId) => {
    if (selectedAxis === axisId) {
      setSelectedAxis(null);
    } else {
      setSelectedAxis(axisId);
      setSelectedLevel(2);
    }
  };

  const handleFilterByComponent = (axisId: EmotionId, level: IntensityLevel) => {
    setAppMode("advanced");
    setFilters((prev) => ({ ...prev, [axisId]: level }));
    setTimeout(() => {
      document.getElementById("mix-search-panel")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  const handleToggleFilterEmotion = (id: EmotionId) => {
    setFilters((prev) => {
      const next = { ...prev };
      if (next[id] !== undefined) {
        delete next[id];
      } else {
        next[id] = "any";
      }
      return next;
    });
  };

  const handleSetFilterLevel = (id: EmotionId, level: FilterValue) => {
    setFilters((prev) => ({ ...prev, [id]: level }));
  };

  const handleClearFilters = () => {
    setFilters({});
    setQuery("");
    setKindFilter("all");
  };

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400 border border-amber-400/30">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight text-white sm:text-base">
                Kompas Emocji
              </h1>
              <p className="text-[11px] text-slate-400">Plutchik × Actioning</p>
            </div>
          </div>

          {/* Simple / Advanced toggle */}
          <div
            role="group"
            aria-label="Tryb aplikacji"
            className="grid grid-cols-2 rounded-xl border border-slate-800 bg-slate-900 p-1"
          >
            <button
              type="button"
              onClick={() => setAppMode("simple")}
              className={`min-h-[34px] rounded-lg px-3 text-xs font-bold transition-all ${
                appMode === "simple"
                  ? "bg-slate-100 text-slate-950 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Prosty
            </button>
            <button
              type="button"
              onClick={() => setAppMode("advanced")}
              className={`min-h-[34px] rounded-lg px-3 text-xs font-bold transition-all ${
                appMode === "advanced"
                  ? "bg-amber-400 text-slate-950 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Zaawansowany
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-2xl space-y-5 px-4 py-4 pb-12">
        <AxisGrid
          mode={appMode}
          selectedAxis={selectedAxis}
          selectedLevel={selectedLevel}
          onSelectTile={handleSelectTile}
          onSelectLevel={setSelectedLevel}
          onOpenEmotionById={card.open}
          onFilterByComponent={handleFilterByComponent}
        />

        {appMode === "simple" ? (
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-4 text-xs leading-relaxed text-slate-400">
            <p className="font-semibold text-slate-200 mb-1">Jak korzystać na sali prób?</p>
            <p>
              Wybierz emocję z pary przeciwieństw, wskaż natężenie <strong className="text-slate-200">I–III</strong> i otwórz kartę. W trybie{" "}
              <strong className="text-slate-200">Minimum</strong> dostajesz cel, wektor i czasowniki aktywne; w trybie{" "}
              <strong className="text-amber-300">Maximum</strong> — pełne zachowania ze Słownika. Przełącz na{" "}
              <button
                type="button"
                onClick={() => setAppMode("advanced")}
                className="font-bold text-amber-400 underline underline-offset-2"
              >
                Tryb Zaawansowany
              </button>
              , aby przeszukiwać wszystkie {EMOTIONS.length} stanów po składnikach miksu.
            </p>
          </div>
        ) : (
          <MixSearchPanel
            emotions={EMOTIONS}
            filters={filters}
            query={query}
            kindFilter={kindFilter}
            onToggleFilterEmotion={handleToggleFilterEmotion}
            onSetFilterLevel={handleSetFilterLevel}
            onClearFilters={handleClearFilters}
            onQueryChange={setQuery}
            onKindFilterChange={setKindFilter}
            onOpenEmotion={(entry) => card.open(entry.id)}
          />
        )}
      </main>

      {/* Emotion Detail Card Modal */}
      <EmotionCardModal
        emotion={activeEmotion}
        detailMode={cardDetailMode}
        allEmotions={EMOTIONS}
        onChangeDetailMode={setCardDetailMode}
        previousEmotion={previousEmotion}
        onBack={card.back}
        onClose={card.close}
        onNavigateToEmotion={card.open}
      />
    </div>
  );
}

export default App;
