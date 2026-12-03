import { useEffect } from "react";
import { X } from "lucide-react";

/**
 * Pełnoekranowa „strona” nad aplikacją (O aplikacji, Relaks).
 * Ma własny adres (#o-aplikacji, #relaks) — obsługuje go useCardRoute,
 * więc działa link, przycisk „wstecz” w telefonie i Escape.
 */
export function PageSheet({
  title,
  icon,
  onClose,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex flex-col bg-page"
    >
      <div className="border-b border-line bg-page/95">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <h2 className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-ink">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/15 text-accent-ink">
              {icon}
            </span>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink-2 hover:bg-raised hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div className="safe-bottom flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl space-y-4 px-4 py-5">{children}</div>
      </div>
    </div>
  );
}

/** Blok treści z wyraźnym tytułem (ten sam styl co sekcje w trybie Maximum). */
export function PageSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-l-4 border-line border-l-heading bg-surface p-4">
      <h3 className="mb-3 border-b border-heading/30 pb-2 text-sm font-extrabold uppercase tracking-wide text-heading">
        {title}
      </h3>
      <div className="space-y-2.5 text-base leading-relaxed text-ink-2">{children}</div>
    </section>
  );
}
