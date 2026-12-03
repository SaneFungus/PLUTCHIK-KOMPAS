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
    <section
      className={`rounded-2xl border border-l-4 border-l-heading p-4 ${
        highlight ? "border-accent/30 bg-accent/5" : "border-line bg-surface/60"
      }`}
    >
      <h3 className="mb-3 flex items-center gap-2 border-b border-heading/30 pb-2 text-sm font-extrabold uppercase tracking-wide text-heading">
        {icon}
        <span>{title}</span>
      </h3>
      <ul className="space-y-1.5 text-sm leading-relaxed text-ink-2">
        {visible.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {collapsible && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-3 min-h-[40px] w-full rounded-xl border border-line-strong bg-page px-3 text-xs font-semibold text-ink-2 hover:border-line-strong"
        >
          {expanded ? "Zwiń" : `Pokaż wszystkie (${items.length})`}
        </button>
      )}
    </section>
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
      className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink-2 hover:bg-raised hover:text-ink"
    >
      {copied ? <Check className="h-4 w-4 text-goal" /> : <Link2 className="h-4 w-4" />}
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
        className="safe-bottom flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-line bg-page shadow-2xl sm:rounded-3xl"
      >
        {/* Sticky header */}
        <div className="border-b border-line bg-page/95 px-4 pb-3 pt-4 sm:px-6">
          {previousEmotion && (
            <button
              type="button"
              onClick={onBack}
              className="mb-2 -ml-1 flex min-h-[36px] max-w-full items-center gap-1.5 rounded-lg px-1 text-xs font-semibold text-ink-2 hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span className="truncate">Wróć: {previousEmotion.pl}</span>
            </button>
          )}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                {emotion.pl}
              </h2>
              <p className="text-xs font-medium text-muted">
                {emotion.en} · <span className="font-mono text-muted">{emotion.plutchik.key}</span>
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
            <ShareLinkButton emotion={emotion} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Zamknij kartę"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink-2 hover:bg-raised hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
            </div>
          </div>

          {/* Minimum / Maximum toggle */}
          <div className="mt-3 grid grid-cols-2 rounded-xl border border-line bg-surface p-1">
            <button
              type="button"
              onClick={() => onChangeDetailMode("minimum")}
              className={`min-h-[38px] rounded-lg text-xs font-bold transition-all ${
                detailMode === "minimum"
                  ? "bg-ink text-page shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              Minimum (Na scenę)
            </button>
            <button
              type="button"
              onClick={() => onChangeDetailMode("maximum")}
              className={`min-h-[38px] rounded-lg text-xs font-bold transition-all ${
                detailMode === "maximum"
                  ? "bg-accent text-on-accent shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              Maximum (Słownik)
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div key={emotion.id} className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
          {/* Skład emocji (Plutchik) — na początku karty w obu trybach */}
          <div className="space-y-2 rounded-2xl border border-line bg-surface/60 p-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {emotion.plutchik.components.map((c) => {
                const meta = AXES[c.emotion];
                return (
                  <span
                    key={c.emotion}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-page px-3 py-1 text-xs font-bold text-ink"
                  >
                    <span
                      className="emo-dot h-3 w-3"
                      style={{ backgroundColor: meta.accentHex }}
                    />
                    {meta.name} · {ROMAN_LEVEL[c.level]}
                  </span>
                );
              })}
              {emotion.plutchik.hasOppositePair && (
                <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/15 px-2.5 py-1 text-xs font-semibold text-accent-ink">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Para przeciwieństw (ambiwalencja)
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-muted">{emotion.plutchik.mixNote}</p>
          </div>

          {detailMode === "minimum" && (
          <>
          {/* MINIMUM CORE: Deep Goal + Vector + Action Verbs */}
          <div className="rounded-2xl border border-goal/40 bg-goal/10 p-4">
            <div className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-goal">
              <Target className="h-4 w-4" />
              <span>Głęboki cel</span>
            </div>
            <p className="text-base font-medium leading-snug text-ink">{emotion.deepGoal}</p>
          </div>

          <div className="rounded-2xl border border-vector/40 bg-vector/10 p-4">
            <div className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-vector">
              <Compass className="h-4 w-4" />
              <span>Wektor (ciało i relacja)</span>
            </div>
            <p className="text-sm font-medium leading-relaxed text-ink">{emotion.vector}</p>
          </div>

          <div className="rounded-2xl border border-verbs/40 bg-verbs/10 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-verbs">
                <Zap className="h-4 w-4" />
                <span>Czasowniki aktywne („Ja ... Ciebie”)</span>
              </div>
              <span className="rounded-md border border-line-strong bg-surface px-2 py-0.5 text-xs font-semibold text-ink-2">
                {emotion.actionGroup}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {emotion.actionVerbs.map((verb) => (
                <span
                  key={verb}
                  className="rounded-xl border border-verbs/40 bg-page px-3 py-1.5 text-sm font-semibold text-ink"
                >
                  {verb}
                </span>
              ))}
            </div>
          </div>
          </>
          )}

          {/* MAXIMUM (Słownik): nazwa + definicja, potem opis zachowań.
              Cel, wektor i czasowniki są tylko w trybie Minimum. */}
          {detailMode === "maximum" && (
            <div className="space-y-3">
              <section className="rounded-2xl border border-l-4 border-heading/40 border-l-heading bg-heading/10 p-4">
                <h3 className="text-2xl font-extrabold tracking-tight text-ink">{emotion.pl}</h3>
                {emotion.thesaurus.definition && (
                  <p className="mt-2 text-base leading-relaxed text-ink">
                    {emotion.thesaurus.definition}
                  </p>
                )}
              </section>

              <ListSection
                title="Sygnały fizyczne i zachowania"
                items={emotion.thesaurus.physicalSignals}
                icon={<Activity className="h-4 w-4 shrink-0" />}
              />

              <ListSection
                title="Oznaki tłumienia emocji (Podtekst)"
                items={emotion.thesaurus.suppressionSigns}
                icon={<EyeOff className="h-4 w-4 shrink-0" />}
                highlight
              />

              <ListSection
                title="Odczucia wewnętrzne"
                items={emotion.thesaurus.internalSensations}
                icon={<Flame className="h-4 w-4 shrink-0" />}
              />

              <ListSection
                title="Reakcje mentalne"
                items={emotion.thesaurus.mentalReactions}
                icon={<Compass className="h-4 w-4 shrink-0" />}
              />

              <ListSection
                title="Reakcje ostre lub długotrwałe"
                items={emotion.thesaurus.acuteOrLongTerm}
                icon={<AlertTriangle className="h-4 w-4 shrink-0" />}
              />

              {/* Transitions */}
              {(emotion.transitions.escalatesTo.length > 0 ||
                emotion.transitions.deescalatesTo.length > 0) && (
                <div className="space-y-3 rounded-2xl border border-line bg-surface/60 p-4">
                  {emotion.transitions.escalatesTo.length > 0 && (
                    <div>
                      <h3 className="mb-2 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-goal">
                        <ArrowUpRight className="h-4 w-4" />
                        <span>Może eskalować do</span>
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {emotion.transitions.escalatesTo.map((t) => (
                          <button
                            key={t.pl}
                            type="button"
                            disabled={!t.id}
                            onClick={() => t.id && onNavigateToEmotion(t.id)}
                            className="min-h-[34px] rounded-lg border border-line-strong bg-page px-2.5 py-1 text-xs font-semibold text-ink-2 hover:border-goal hover:text-goal disabled:opacity-50"
                          >
                            {t.pl}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {emotion.transitions.deescalatesTo.length > 0 && (
                    <div>
                      <h3 className="mb-2 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-down">
                        <ArrowDownRight className="h-4 w-4" />
                        <span>Może deeskalować do</span>
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {emotion.transitions.deescalatesTo.map((t) => (
                          <button
                            key={t.pl}
                            type="button"
                            disabled={!t.id}
                            onClick={() => t.id && onNavigateToEmotion(t.id)}
                            className="min-h-[34px] rounded-lg border border-line-strong bg-page px-2.5 py-1 text-xs font-semibold text-ink-2 hover:border-down hover:text-down disabled:opacity-50"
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
                <div className="rounded-2xl border border-l-4 border-line border-l-heading bg-surface/60 p-4">
                  <h3 className="mb-3 border-b border-heading/30 pb-2 text-sm font-extrabold uppercase tracking-wide text-heading">
                    Pokrewne hasła w Słowniku
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {relatedEntries.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => onNavigateToEmotion(rel.id)}
                        className="min-h-[36px] rounded-xl border border-line-strong bg-page px-3 py-1.5 text-xs font-semibold text-accent-ink hover:border-accent"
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
