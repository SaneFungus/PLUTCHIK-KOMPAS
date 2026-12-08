import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CircleHelp, Compass, Moon, Sun, Wind } from "lucide-react";
import pkg from "../package.json";
import rawEmotions from "./data/emotions.json";
import { AxisGrid } from "./components/AxisGrid";
import {
  MixSearchPanel,
  type ComponentFilters,
  type FilterValue,
  type KindFilter,
} from "./components/MixSearchPanel";
import { EmotionCardModal } from "./components/EmotionCardModal";
import { AboutPage } from "./components/AboutPage";
import { RelaxPage } from "./components/RelaxPage";
import {
  initReviewerOverlay,
  type ReviewerAppContext,
} from "./dev/reviewer-overlay";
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
// Strony z własnym adresem (#o-aplikacji, #relaks), obok kart emocji.
const PAGE_ABOUT = "o-aplikacji";
const PAGE_RELAX = "relaks";
const PAGE_IDS = new Set([PAGE_ABOUT, PAGE_RELAX]);

type Motyw = "ciemny" | "jasny";
const KLUCZ_MOTYWU = "kompas-motyw";
// Kolor paska przeglądarki w telefonie = kolor tła strony (patrz index.css).
const KOLOR_PASKA: Record<Motyw, string> = { ciemny: "#020617", jasny: "#f1f5f9" };

const odczytajMotyw = (): Motyw =>
  document.documentElement.dataset.motyw === "jasny" ? "jasny" : "ciemny";

let reviewerInitialized = false;

export function App() {
  const [appMode, setAppMode] = useState<AppMode>("simple");
  const [selectedAxis, setSelectedAxis] = useState<EmotionId | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<IntensityLevel>(2);
  const [cardDetailMode, setCardDetailMode] = useState<CardDetailMode>("minimum");
  const [motyw, setMotyw] = useState<Motyw>(odczytajMotyw);

  // Tryb ciemny jest domyślny; wybór jasnego zapamiętujemy w telefonie.
  useEffect(() => {
    const html = document.documentElement;
    if (motyw === "jasny") html.dataset.motyw = "jasny";
    else delete html.dataset.motyw;
    try {
      localStorage.setItem(KLUCZ_MOTYWU, motyw);
    } catch {
      /* tryb prywatny: bez zapamiętywania */
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", KOLOR_PASKA[motyw]);
  }, [motyw]);

  // Tryb Prosty = większa czcionka (html[data-tryb="prosty"] w index.css).
  useEffect(() => {
    document.documentElement.dataset.tryb = appMode === "simple" ? "prosty" : "zaawansowany";
  }, [appMode]);

  // Advanced mode search states
  const [filters, setFilters] = useState<ComponentFilters>({});
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");

  const isValidId = useCallback((id: string) => EMOTION_IDS.has(id) || PAGE_IDS.has(id), []);
  const card = useCardRoute(isValidId);

  const activeEmotion = useMemo(
    () => EMOTIONS.find((e) => e.id === card.activeId) ?? null,
    [card.activeId]
  );
  const previousEmotion = useMemo(
    () => EMOTIONS.find((e) => e.id === card.previousId) ?? null,
    [card.previousId]
  );

  // Kontekst dla trybu recenzenta (rev-mode) — zawsze aktualny bez ponownej inicjalizacji.
  const reviewerContextRef = useRef<ReviewerAppContext>({});
  reviewerContextRef.current = {
    view:
      card.activeId === PAGE_ABOUT
        ? PAGE_ABOUT
        : card.activeId === PAGE_RELAX
          ? PAGE_RELAX
          : appMode,
    subview: activeEmotion
      ? `${activeEmotion.pl} (${activeEmotion.id}) · ${cardDetailMode}`
      : selectedAxis
        ? `${selectedAxis}:${selectedLevel}`
        : undefined,
    modals: activeEmotion
      ? [`emotion:${activeEmotion.id}`]
      : card.activeId
        ? [`page:${card.activeId}`]
        : [],
    theme: motyw,
    mode: appMode,
    cardMode: cardDetailMode,
  };

  useEffect(() => {
    if (typeof window === "undefined" || reviewerInitialized) return;
    reviewerInitialized = true;
    initReviewerOverlay({
      appName: "Kompas Emocji",
      appVersion: pkg.version,
      storagePrefix: "kompas_rev",
      triggerSelector: "#app-version-btn",
      getAppContext: () => reviewerContextRef.current,
    });
  }, []);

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
    <div className="min-h-dvh bg-page text-ink">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-line/80 bg-page/90 backdrop-blur-md">
        {/* Telefon: tytuł i motyw w 1. rzędzie, przełącznik trybu na całą szerokość w 2. */}
        <div className="mx-auto flex max-w-2xl flex-wrap items-center gap-x-2 gap-y-2.5 px-4 py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="hidden h-9 w-9 shrink-0 min-[400px]:flex items-center justify-center rounded-xl bg-accent/15 text-accent-ink border border-accent/30">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold leading-tight tracking-tight text-ink">
                Kompas Emocji
              </h1>
              <p className="text-xs text-muted">Plutchik × Actioning</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => card.open(PAGE_RELAX)}
            title="Relaks: wyjście z emocji i oddech 4 × 4"
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-2 text-sm font-bold text-ink-2 hover:bg-raised hover:text-ink"
          >
            <Wind className="h-5 w-5 shrink-0" />
            Relaks
          </button>
          <button
            type="button"
            onClick={() => card.open(PAGE_ABOUT)}
            aria-label="O aplikacji"
            title="O aplikacji"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink-2 hover:bg-raised hover:text-ink"
          >
            <CircleHelp className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setMotyw((m) => (m === "ciemny" ? "jasny" : "ciemny"))}
            aria-label={motyw === "ciemny" ? "Włącz tryb jasny" : "Włącz tryb ciemny"}
            title={motyw === "ciemny" ? "Tryb jasny" : "Tryb ciemny"}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink-2 hover:bg-raised hover:text-ink"
          >
            {motyw === "ciemny" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          </div>

          {/* Simple / Advanced toggle */}
          <div
            role="group"
            aria-label="Tryb aplikacji"
            className="order-last grid w-full grid-cols-2 rounded-xl border border-line bg-surface p-1 sm:order-none sm:w-auto"
          >
            <button
              type="button"
              onClick={() => setAppMode("simple")}
              className={`min-h-[34px] rounded-lg px-3 text-xs font-bold transition-all ${
                appMode === "simple"
                  ? "bg-ink text-page shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              Prosty
            </button>
            <button
              type="button"
              onClick={() => setAppMode("advanced")}
              className={`min-h-[34px] rounded-lg px-3 text-xs font-bold transition-all ${
                appMode === "advanced"
                  ? "bg-accent text-on-accent shadow-sm"
                  : "text-muted hover:text-ink"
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
          <div className="rounded-2xl border border-line/80 bg-surface/40 p-4 text-xs leading-relaxed text-muted">
            <p className="font-semibold text-ink-2 mb-1">Jak korzystać na sali prób?</p>
            <p>
              Wybierz emocję z pary przeciwieństw, wskaż natężenie <strong className="text-ink-2">I–III</strong> i otwórz kartę. W trybie{" "}
              <strong className="text-ink-2">Minimum</strong> dostajesz cel, wektor i czasowniki aktywne; w trybie{" "}
              <strong className="text-accent-ink">Maximum</strong> — pełne zachowania ze Słownika. Przełącz na{" "}
              <button
                type="button"
                onClick={() => setAppMode("advanced")}
                className="font-bold text-accent-ink underline underline-offset-2"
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

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 py-4 text-center text-sm text-muted">
          <span>© 2026 Oskar Hamerski · Materiał edukacyjny do użytku na zajęciach akademickich</span>
          <button
            id="app-version-btn"
            type="button"
            aria-label={`Wersja aplikacji ${pkg.version}`}
            className="inline-flex min-h-[44px] min-w-[44px] select-none touch-manipulation items-center justify-center rounded-lg px-2 font-mono text-xs text-muted/80 hover:text-ink-2"
          >
            v{pkg.version}
          </button>
        </div>
      </footer>

      {card.activeId === PAGE_ABOUT && (
        <AboutPage emotionCount={EMOTIONS.length} onClose={card.close} />
      )}
      {card.activeId === PAGE_RELAX && <RelaxPage onClose={card.close} />}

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
