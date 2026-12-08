import { ArrowRight, Filter, Sparkles } from "lucide-react";
import { AXES, OPPOSITE_ROWS } from "../data/axes";
import type { AppMode, EmotionId, IntensityLevel } from "../types";

interface AxisGridProps {
  mode: AppMode;
  selectedAxis: EmotionId | null;
  selectedLevel: IntensityLevel;
  onSelectTile: (axisId: EmotionId) => void;
  onSelectLevel: (level: IntensityLevel) => void;
  onOpenEmotionById: (id: string) => void;
  onFilterByComponent: (axisId: EmotionId, level: IntensityLevel) => void;
}

export function AxisGrid({
  mode,
  selectedAxis,
  selectedLevel,
  onSelectTile,
  onSelectLevel,
  onOpenEmotionById,
  onFilterByComponent,
}: AxisGridProps) {
  const activeAxisMeta = selectedAxis ? AXES[selectedAxis] : null;
  const activeLevelInfo = activeAxisMeta
    ? activeAxisMeta.levels.find((l) => l.level === selectedLevel) ?? activeAxisMeta.levels[1]
    : null;

  return (
    <section aria-label="Siatka 8 emocji podstawowych Plutchika" className="space-y-2.5">
      <div className="flex items-center justify-between px-1 text-xs text-muted">
        <span>Dotknij emocję, aby wybrać natężenie (I–III)</span>
        <span className="hidden sm:inline">Poziomo: pary przeciwieństw</span>
      </div>

      <div className="space-y-2.5">
        {OPPOSITE_ROWS.map(([leftId, rightId]) => {
          const left = AXES[leftId];
          const right = AXES[rightId];
          const rowHasSelection = selectedAxis === leftId || selectedAxis === rightId;

          return (
            <div key={`${leftId}-${rightId}`}>
              <div className="grid grid-cols-2 gap-x-2.5">
                {[left, right].map((axis) => {
                  const isSelected = selectedAxis === axis.id;
                  // Wspólna ramka „zakładki”: wybrany kafelek nie ma dolnej krawędzi
                  // i zachodzi 3 px na rozwinięcie, zakrywając jego górną krawędź.
                  // Kafelek obok dostaje odstęp od rozwinięcia (mb-2), a wybrany
                  // rozciąga się w siatce do tej samej wysokości + 3 px.
                  const tileShape = isSelected
                    ? "relative z-10 -mb-[3px] rounded-b-none border-[3px] border-b-0"
                    : `border border-l-[6px] border-line hover:border-line-strong active:scale-[0.98] ${
                        rowHasSelection ? "mb-2.5" : ""
                      }`;
                  const tileBg = `color-mix(in srgb, ${axis.accentHex} ${isSelected ? 18 : 10}%, var(--color-surface))`;
                  const isLeftTile = axis.id === leftId;
                  return (
                    <button
                      key={axis.id}
                      type="button"
                      onClick={() => onSelectTile(axis.id)}
                      aria-pressed={isSelected}
                      className={`group relative flex min-h-[80px] flex-col justify-between rounded-2xl p-3.5 text-left transition-colors ${
                        isSelected ? "" : "overflow-hidden"
                      } ${tileShape}`}
                      style={{
                        // Pasek z lewej w kolorze emocji + delikatne podbarwienie tła.
                        // Wybrany kafelek: ramka w kolorze emocji, wspólna z rozwinięciem.
                        ...(isSelected
                          ? { borderColor: axis.accentHex }
                          : { borderLeftColor: axis.accentHex }),
                        backgroundColor: tileBg,
                      }}
                    >
                      {isSelected && (
                        /* Wklęsły łuk (fillet) łączący zakładkę z panelem natężenia */
                        <svg
                          aria-hidden="true"
                          width="13"
                          height="13"
                          viewBox="0 0 13 13"
                          className={`pointer-events-none absolute bottom-0 overflow-visible ${
                            isLeftTile ? "left-full" : "right-full -scale-x-100"
                          }`}
                        >
                          <path
                            d="M -1 0 L 1.5 0 A 11.5 11.5 0 0 0 13 11.5 L 13 14 L -1 14 Z"
                            style={{ fill: tileBg }}
                          />
                          <path
                            d="M 1.5 -0.5 L 1.5 0 A 11.5 11.5 0 0 0 13 11.5 L 13.5 11.5"
                            fill="none"
                            strokeWidth="3"
                            style={{ stroke: axis.accentHex }}
                          />
                        </svg>
                      )}
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="emo-dot mt-0.5 h-3.5 w-3.5"
                          style={{ backgroundColor: axis.accentHex }}
                        />
                        <span className="text-xs font-medium uppercase tracking-wider text-muted">
                          {axis.en}
                        </span>
                      </div>
                      <div className="mt-1.5">
                        <div className="text-base font-bold tracking-tight text-ink">
                          {axis.name}
                        </div>
                        <div className="text-xs leading-snug text-muted">
                          {axis.levels.map((l) => l.label.split(" / ")[0]).join(" · ")}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {rowHasSelection && activeAxisMeta && activeLevelInfo && (
                <div
                  className={`rounded-2xl border-[3px] p-3.5 shadow-lg ${
                    selectedAxis === leftId ? "rounded-tl-none" : "rounded-tr-none"
                  }`}
                  style={{
                    borderColor: activeAxisMeta.accentHex,
                    backgroundColor: `color-mix(in srgb, ${activeAxisMeta.accentHex} 18%, var(--color-surface))`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="emo-dot h-3 w-3"
                        style={{ backgroundColor: activeAxisMeta.accentHex }}
                      />
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                        {activeAxisMeta.name} — natężenie
                      </span>
                    </div>
                    <span className="text-xs text-muted">
                      przeciwieństwo: {AXES[activeAxisMeta.oppositeId].name}
                    </span>
                  </div>

                  {/* 3-level selector */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {activeAxisMeta.levels.map((lvl) => {
                      const active = lvl.level === selectedLevel;
                      return (
                        <button
                          key={lvl.level}
                          type="button"
                          onClick={() => onSelectLevel(lvl.level)}
                          className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center transition-all active:scale-[0.97] ${
                            active
                              ? "border-ink bg-ink text-page font-bold shadow-sm"
                              : "border-line bg-page/70 text-ink-2 hover:border-line-strong"
                          }`}
                        >
                          <span className="text-xs font-extrabold">{lvl.roman}</span>
                          <span className="text-xs leading-tight mt-0.5">
                            {lvl.label.split(" / ")[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected state preview + actions */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-sm text-ink-2">
                      <span className="text-muted">{activeAxisMeta.name}</span>{" "}
                      <span className="text-muted">→</span>{" "}
                      <span className="font-semibold text-ink">{activeLevelInfo.roman}</span>{" "}
                      <span className="text-muted">→</span>{" "}
                      <span className="font-bold text-ink">
                        {activeLevelInfo.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {mode === "advanced" && (
                        <button
                          type="button"
                          onClick={() =>
                            onFilterByComponent(activeAxisMeta.id, activeLevelInfo.level)
                          }
                          className="flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-raised/80 px-3 py-2 text-sm font-semibold text-ink-2 hover:bg-raised active:scale-[0.98]"
                        >
                          <Filter className="h-3.5 w-3.5" />
                          Szukaj w miksach
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenEmotionById(activeLevelInfo.targetId)}
                        className="flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold shadow-sm transition-all active:scale-[0.98]"
                        style={{
                          backgroundColor: activeAxisMeta.accentHex,
                          color: activeAxisMeta.onAccentHex,
                          // obwódka: przycisk widoczny nawet, gdy kolor emocji ≈ tło (granat w trybie ciemnym)
                          boxShadow: "0 0 0 1.5px color-mix(in srgb, var(--color-ink) 45%, transparent)",
                        }}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Otwórz opis
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
