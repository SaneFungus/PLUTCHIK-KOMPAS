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
      <div className="flex items-center justify-between px-1 text-xs text-slate-400">
        <span>Dotknij emocję, aby wybrać natężenie (I–III)</span>
        <span className="hidden sm:inline">Poziomo: pary przeciwieństw</span>
      </div>

      <div className="space-y-2.5">
        {OPPOSITE_ROWS.map(([leftId, rightId]) => {
          const left = AXES[leftId];
          const right = AXES[rightId];
          const rowHasSelection = selectedAxis === leftId || selectedAxis === rightId;

          return (
            <div key={`${leftId}-${rightId}`} className="space-y-2">
              <div className="grid grid-cols-2 gap-2.5">
                {[left, right].map((axis) => {
                  const isSelected = selectedAxis === axis.id;
                  return (
                    <button
                      key={axis.id}
                      type="button"
                      onClick={() => onSelectTile(axis.id)}
                      className={`group relative flex min-h-[76px] flex-col justify-between rounded-2xl border p-3.5 text-left transition-all active:scale-[0.98] ${
                        axis.bgClass
                      } ${
                        isSelected
                          ? `${axis.borderClass} ring-2 ring-offset-2 ring-offset-slate-950`
                          : "border-slate-800/80 hover:border-slate-700"
                      }`}
                      style={
                        isSelected
                          ? ({ "--tw-ring-color": axis.accentHex } as React.CSSProperties)
                          : undefined
                      }
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="inline-block h-2.5 w-2.5 shrink-0 rounded-full mt-1"
                          style={{ backgroundColor: axis.accentHex }}
                        />
                        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                          {axis.en}
                        </span>
                      </div>
                      <div className="mt-1.5">
                        <div className="text-base font-bold tracking-tight text-slate-100">
                          {axis.name}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {axis.levels.map((l) => l.label.split(" / ")[0]).join(" · ")}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {rowHasSelection && activeAxisMeta && activeLevelInfo && (
                <div
                  className="rounded-2xl border border-slate-800 bg-slate-900/95 p-3.5 shadow-xl transition-all"
                  style={{ borderColor: `${activeAxisMeta.accentHex}55` }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: activeAxisMeta.accentHex }}
                      />
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {activeAxisMeta.name} — natężenie
                      </span>
                    </div>
                    <span className="text-xs text-slate-500">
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
                              ? "border-slate-200 bg-slate-100 text-slate-950 font-bold shadow-sm"
                              : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700"
                          }`}
                        >
                          <span className="text-xs font-extrabold">{lvl.roman}</span>
                          <span className="text-[11px] leading-tight line-clamp-1 mt-0.5">
                            {lvl.label.split(" / ")[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected state preview + actions */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-sm text-slate-300">
                      <span className="text-slate-400">{activeAxisMeta.name}</span>{" "}
                      <span className="text-slate-500">→</span>{" "}
                      <span className="font-semibold text-white">{activeLevelInfo.roman}</span>{" "}
                      <span className="text-slate-500">→</span>{" "}
                      <span
                        className="font-bold"
                        style={{ color: activeAxisMeta.accentHex }}
                      >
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
                          className="flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 active:scale-[0.98]"
                        >
                          <Filter className="h-3.5 w-3.5" />
                          Szukaj w miksach
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenEmotionById(activeLevelInfo.targetId)}
                        className="flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-slate-950 shadow-sm transition-all active:scale-[0.98]"
                        style={{ backgroundColor: activeAxisMeta.accentHex }}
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
