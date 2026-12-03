import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Check,
  Compass,
  EyeOff,
  Flame,
  Link2,
  Target,
  X,
  Zap,
} from "lucide-react";
import { AXES, ROMAN_LEVEL } from "../data/axes";
import type { CardDetailMode, EmotionEntry } from "../types";

interface EmotionCardModalProps {
  emotion: EmotionEntry | null;
  previousEmotion: EmotionEntry | null;
  detailMode: CardDetailMode;
  allEmotions: EmotionEntry[];
  onChangeDetailMode: (mode: CardDetailMode) => void;
  onBack: () => void;
  onClose: () => void;
  onNavigateToEmotion: (id: string) => void;
}

/** Ile punktów listy widać od razu; resztę odsłania „Pokaż wszystkie”. */
const PREVIEW_COUNT = 6;

function ListSection({
  title,
  items,
  icon,
  highlight,
}: {
  title: string;
  items: string[];
  icon: React.ReactNode;
  highlight?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  if (!items || items.length === 0) return null;
  // Nie chowamy pojedynczego punktu — „Pokaż wszystkie (7)” dla jednego więcej nie ma sensu.
  const collapsible = items.length > PREVIEW_COUNT + 1;
  const visible = collapsible && !expanded ? items.slice(0, PREVIEW_COUNT) : items;

  return (
    <div
      className={`rounded-2xl border p-4 ${
        highlight ? "border-amber-500/30 bg-amber-500/5" : "border-slate-800 bg-slate-900/60"
      }`}
    >
      <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
        {icon}
        <span>{title}</span>
      </div>
      <ul className="space-y-1.5 text-sm leading-relaxed text-slate-300">
        {visible.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {collapsible && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-3 min-h-[40px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-slate-200 hover:border-slate-600"
        >
          {expanded ? "Zwiń" : `Pokaż wszystkie (${items.length})`}
        </button>
      )}
    </div>
  );
}

function ShareLinkButton({ emotion }: { emotion: EmotionEntry }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => setCopied(false), [emotion.id]);

  const handleShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${emotion.id}`;
    // Telefon: systemowe „Udostępnij” (WhatsApp, Messenger…). Komputer: kopiowanie.
    if (navigator.share) {
      try {
        await navigator.share({ title: `Kompas Emocji: ${emotion.pl}`, url });
        return;
      } catch (err) {
        if ((err as DOMException)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Skopiuj link do tej karty:", url);
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label="Udostępnij link do tej karty"
      title="Link do tej karty"
      className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-3 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
    >
      {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Link2 className="h-4 w-4" />}
      <span>{copied ? "Skopiowano" : "Link"}</span>
    </button>
  );
}

export function EmotionCardModal({
  emotion,
  previousEmotion,
  detailMode,
  allEmotions,
  onChangeDetailMode,
  onBack,
  onClose,
  onNavigateToEmotion,
}: EmotionCardModalProps) {
  const isOpen = Boolean(emotion);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  // Gdy karta jest otwarta, strona pod nią się nie przewija.
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!emotion) return null;

  const relatedEntries = (emotion.relatedIds ?? [])
    .map((rid) => allEmotions.find((x) => x.id === rid))
    .filter((x): x is EmotionEntry => Boolean(x));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={emotion.pl}
        onClick={(e) => e.stopPropagation()}
        className="safe-bottom flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-slate-800 bg-slate-950 shadow-2xl sm:rounded-3xl"
      >
        {/* Sticky header */}
        <div className="border-b border-slate-800 bg-slate-950/95 px-4 pb-3 pt-4 sm:px-6">
          {previousEmotion && (
            <button
              type="button"
              onClick={onBack}
              className="mb-2 -ml-1 flex min-h-[36px] max-w-full items-center gap-1.5 rounded-lg px-1 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span className="truncate">Wróć: {previousEmotion.pl}</span>
            </button>
          )}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                {emotion.pl}
              </h2>
              <p className="text-xs font-medium text-slate-400">
                {emotion.en} · <span className="font-mono text-slate-500">{emotion.plutchik.key}</span>
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
            <ShareLinkButton emotion={emotion} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Zamknij kartę"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            </div>
          </div>

          {/* Minimum / Maximum toggle */}
          <div className="mt-3 grid grid-cols-2 rounded-xl border border-slate-800 bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => onChangeDetailMode("minimum")}
              className={`min-h-[38px] rounded-lg text-xs font-bold transition-all ${
                detailMode === "minimum"
                  ? "bg-slate-100 text-slate-950 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Minimum (Na scenę)
            </button>
            <button
              type="button"
              onClick={() => onChangeDetailMode("maximum")}
              className={`min-h-[38px] rounded-lg text-xs font-bold transition-all ${
                detailMode === "maximum"
                  ? "bg-amber-400 text-slate-950 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Maximum (Słownik)
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div key={emotion.id} className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
          {/* Plutchik composition */}
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {emotion.plutchik.components.map((c) => {
                const meta = AXES[c.emotion];
                return (
                  <span
                    key={c.emotion}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-xs font-bold text-slate-100"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: meta.accentHex }}
                    />
                    {meta.name} · {ROMAN_LEVEL[c.level]}
                  </span>
                );
              })}
              {emotion.plutchik.hasOppositePair && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Para przeciwieństw (ambiwalencja)
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-slate-400">{emotion.plutchik.mixNote}</p>
          </div>

          {/* MINIMUM CORE: Deep Goal + Vector + Action Verbs */}
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4">
            <div className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Target className="h-4 w-4" />
              <span>Głęboki cel</span>
            </div>
            <p className="text-base font-medium leading-snug text-white">{emotion.deepGoal}</p>
          </div>

          <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-4">
            <div className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <Compass className="h-4 w-4" />
              <span>Wektor (ciało i relacja)</span>
            </div>
            <p className="text-sm font-medium leading-relaxed text-slate-100">{emotion.vector}</p>
          </div>

          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
                <Zap className="h-4 w-4" />
                <span>Czasowniki aktywne („Ja ... Ciebie”)</span>
              </div>
              <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                {emotion.actionGroup}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {emotion.actionVerbs.map((verb) => (
                <span
                  key={verb}
                  className="rounded-xl border border-rose-500/30 bg-slate-950 px-3 py-1.5 text-sm font-semibold text-slate-100"
                >
                  {verb}
                </span>
              ))}
            </div>
          </div>

          {/* MAXIMUM MODE: Thesaurus behaviors & transitions */}
          {detailMode === "maximum" && (
            <div className="space-y-3 pt-1">
              {emotion.thesaurus.definition && (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Definicja (Słownik)
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200">
                    {emotion.thesaurus.definition}
                  </p>
                </div>
              )}

              <ListSection
                title="Sygnały fizyczne i zachowania"
                items={emotion.thesaurus.physicalSignals}
                icon={<Activity className="h-4 w-4 text-sky-400" />}
              />

              <ListSection
                title="Oznaki tłumienia emocji (Podtekst)"
                items={emotion.thesaurus.suppressionSigns}
                icon={<EyeOff className="h-4 w-4 text-amber-400" />}
                highlight
              />

              <ListSection
                title="Odczucia wewnętrzne"
                items={emotion.thesaurus.internalSensations}
                icon={<Flame className="h-4 w-4 text-orange-400" />}
              />

              <ListSection
                title="Reakcje mentalne"
                items={emotion.thesaurus.mentalReactions}
                icon={<Compass className="h-4 w-4 text-violet-400" />}
              />

              <ListSection
                title="Reakcje ostre lub długotrwałe"
                items={emotion.thesaurus.acuteOrLongTerm}
                icon={<AlertTriangle className="h-4 w-4 text-rose-400" />}
              />

              {/* Transitions */}
              {(emotion.transitions.escalatesTo.length > 0 ||
                emotion.transitions.deescalatesTo.length > 0) && (
                <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  {emotion.transitions.escalatesTo.length > 0 && (
                    <div>
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                        <ArrowUpRight className="h-4 w-4" />
                        <span>Może eskalować do</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {emotion.transitions.escalatesTo.map((t) => (
                          <button
                            key={t.pl}
                            type="button"
                            disabled={!t.id}
                            onClick={() => t.id && onNavigateToEmotion(t.id)}
                            className="min-h-[34px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-emerald-400/50 hover:text-emerald-300 disabled:opacity-50"
                          >
                            {t.pl}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {emotion.transitions.deescalatesTo.length > 0 && (
                    <div>
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-400">
                        <ArrowDownRight className="h-4 w-4" />
                        <span>Może deeskalować do</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {emotion.transitions.deescalatesTo.map((t) => (
                          <button
                            key={t.pl}
                            type="button"
                            disabled={!t.id}
                            onClick={() => t.id && onNavigateToEmotion(t.id)}
                            className="min-h-[34px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-blue-400/50 hover:text-blue-300 disabled:opacity-50"
                          >
                            {t.pl}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Related Thesaurus entries for synthetic primary slots */}
              {relatedEntries.length > 0 && (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Pokrewne hasła w Słowniku
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {relatedEntries.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => onNavigateToEmotion(rel.id)}
                        className="min-h-[36px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:border-amber-400/60"
                      >
                        {rel.pl} →
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
