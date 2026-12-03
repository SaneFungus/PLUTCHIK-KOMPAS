import { Search, SlidersHorizontal, X } from "lucide-react";
import { AXES, ROMAN_LEVEL } from "../data/axes";
import type { EmotionEntry, EmotionId, IntensityLevel } from "../types";

export type FilterValue = IntensityLevel | "any";
export type ComponentFilters = Partial<Record<EmotionId, FilterValue>>;
export type KindFilter = "all" | "primary" | "mixed" | "opposite";

interface MixSearchPanelProps {
  emotions: EmotionEntry[];
  filters: ComponentFilters;
  query: string;
  kindFilter: KindFilter;
  onToggleFilterEmotion: (id: EmotionId) => void;
  onSetFilterLevel: (id: EmotionId, level: FilterValue) => void;
  onClearFilters: () => void;
  onQueryChange: (q: string) => void;
  onKindFilterChange: (k: KindFilter) => void;
  onOpenEmotion: (entry: EmotionEntry) => void;
}

const ORDERED_IDS: EmotionId[] = [
  "JOY",
  "TRUST",
  "FEAR",
  "SURPRISE",
  "SADNESS",
  "DISGUST",
  "ANGER",
  "ANTICIPATION",
];

export function MixSearchPanel({
  emotions,
  filters,
  query,
  kindFilter,
  onToggleFilterEmotion,
  onSetFilterLevel,
  onClearFilters,
  onQueryChange,
  onKindFilterChange,
  onOpenEmotion,
}: MixSearchPanelProps) {
  const activeFilterEntries = Object.entries(filters) as [EmotionId, FilterValue][];
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = emotions.filter((entry) => {
    // 1. Component filter: every selected emotion must be present in entry.plutchik.components
    for (const [emId, reqLevel] of activeFilterEntries) {
      const match = entry.plutchik.components.find((c) => c.emotion === emId);
      if (!match) return false;
      if (reqLevel !== "any" && match.level !== reqLevel) return false;
    }

    // 2. Kind filter
    if (kindFilter === "primary" && entry.plutchik.kind !== "primary") return false;
    if (kindFilter === "mixed" && entry.plutchik.kind === "primary") return false;
    if (kindFilter === "opposite" && !entry.plutchik.hasOppositePair) return false;

    // 3. Text query (PL, EN, deepGoal, actionVerbs)
    if (normalizedQuery) {
      const hay = [
        entry.pl,
        entry.en,
        entry.deepGoal,
        entry.vector,
        ...entry.actionVerbs,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }

    return true;
  });

  return (
    <section
      id="mix-search-panel"
      aria-label="Wyszukiwanie emocji po składnikach w miksie"
      className="space-y-4 rounded-2xl border border-line bg-surface/70 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-accent-ink" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-ink-2">
            Wyszukiwanie po składnikach miksu
          </h2>
        </div>
        {(activeFilterEntries.length > 0 || query || kindFilter !== "all") && (
          <button
            type="button"
            onClick={onClearFilters}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-muted hover:bg-raised hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
            Wyczyść
          </button>
        )}
      </div>

      {/* Text search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Szukaj emocji, celu lub czasownika (np. demaskuję)..."
          className="min-h-[44px] w-full rounded-xl border border-line bg-page pl-9 pr-3 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
        />
      </div>

      {/* Component selector chips */}
      <div className="space-y-2">
        <p className="text-xs text-muted">
          Zaznacz składniki, które mają występować w emocji:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ORDERED_IDS.map((id) => {
            const meta = AXES[id];
            const active = filters[id] !== undefined;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onToggleFilterEmotion(id)}
                className={`min-h-[36px] rounded-full border px-3 py-1 text-xs font-semibold transition-all active:scale-95 ${
                  active
                    ? "border-transparent shadow-sm"
                    : "border-line bg-page/70 text-ink-2 hover:border-line-strong"
                }`}
                style={active ? { backgroundColor: meta.accentHex, color: meta.onAccentHex, boxShadow: "0 0 0 1.5px color-mix(in srgb, var(--color-ink) 45%, transparent)" } : undefined}
              >
                {meta.name}
                {active && filters[id] !== "any" ? ` (${ROMAN_LEVEL[filters[id] as IntensityLevel]})` : ""}
              </button>
            );
          })}
        </div>

        {/* Intensity controls for active component filters */}
        {activeFilterEntries.length > 0 && (
          <div className="space-y-2 pt-1">
            {activeFilterEntries.map(([id, lvl]) => {
              const meta = AXES[id];
              return (
                <div
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-page/80 px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="emo-dot h-3 w-3"
                      style={{ backgroundColor: meta.accentHex }}
                    />
                    <span className="text-xs font-bold text-ink-2">{meta.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {(["any", 1, 2, 3] as FilterValue[]).map((opt) => (
                      <button
                        key={String(opt)}
                        type="button"
                        onClick={() => onSetFilterLevel(id, opt)}
                        className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold transition-all ${
                          lvl === opt
                            ? "bg-ink text-page"
                            : "bg-surface text-muted hover:text-ink"
                        }`}
                      >
                        {opt === "any" ? "Dowolne" : ROMAN_LEVEL[opt]}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick kind filters */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["all", "Wszystkie"],
            ["primary", "Proste (I–III)"],
            ["mixed", "Mieszanki"],
            ["opposite", "Ambiwalencja"],
          ] as [KindFilter, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => onKindFilterChange(k)}
            className={`min-h-[34px] rounded-lg border px-2.5 text-xs font-medium transition-all ${
              kindFilter === k
                ? "border-accent/60 bg-accent/15 text-accent-ink"
                : "border-line bg-page/50 text-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Results count & list */}
      <div className="space-y-2 pt-1">
        <div className="text-xs font-medium text-muted">
          Znaleziono: <span className="font-bold text-ink-2">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "emocję" : "emocji"}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">
            Brak emocji spełniających wybrane kryteria. Zmień natężenie na „Dowolne” lub usuń jeden ze składników.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {filtered.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onOpenEmotion(entry)}
                className="flex flex-col justify-between rounded-xl border border-line bg-page/80 p-3 text-left transition-all hover:border-line-strong active:scale-[0.99]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-ink">{entry.pl}</span>
                    {entry.plutchik.hasOppositePair && (
                      <span className="shrink-0 rounded-md bg-accent/15 px-1.5 py-0.5 text-xs font-semibold text-accent-ink">
                        Ambiwalencja
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {entry.plutchik.components.map((c) => {
                      const m = AXES[c.emotion];
                      return (
                        <span
                          key={c.emotion}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-1.5 py-0.5 text-xs font-medium text-ink-2"
                        >
                          <span
                            className="emo-dot h-2.5 w-2.5"
                            style={{ backgroundColor: m.accentHex }}
                          />
                          {m.name} {ROMAN_LEVEL[c.level]}
                        </span>
                      );
                    })}
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-xs text-muted">{entry.deepGoal}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
