import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Otwarta karta emocji zapisana w adresie strony (np. …/PLUTCHIK-KOMPAS/#zlosc).
 * Dzięki temu:
 *  - link do konkretnej karty można wysłać grupie,
 *  - przycisk „wstecz” w telefonie wraca do poprzedniej karty albo zamyka kartę,
 *  - w karcie działa „Wróć” do emocji, z której się przyszło.
 *
 * W historii przeglądarki zapisujemy ścieżkę kart (trail) i liczbę wpisów,
 * które aplikacja sama dodała (pushed) — żeby „Zamknij” cofnął się dokładnie
 * do strony głównej, a nie dalej.
 */
interface CardHistoryState {
  kompas: true;
  trail: string[];
  pushed: number;
}

const readHashId = () => {
  try {
    return decodeURIComponent(window.location.hash.replace(/^#\/?/, ""));
  } catch {
    return "";
  }
};

const urlWithoutHash = () => window.location.pathname + window.location.search;

export function useCardRoute(isValidId: (id: string) => boolean) {
  const readState = useCallback((): CardHistoryState | null => {
    const id = readHashId();
    if (!id || !isValidId(id)) return null;
    const saved = window.history.state as CardHistoryState | null;
    if (saved?.kompas && saved.trail[saved.trail.length - 1] === id) return saved;
    return { kompas: true, trail: [id], pushed: 0 };
  }, [isValidId]);

  const [state, setState] = useState<CardHistoryState | null>(readState);
  const closingRef = useRef(false);

  useEffect(() => {
    // Wejście z linku: zapamiętaj stan; nieznany adres (#coś) — wyczyść.
    const initial = readState();
    if (initial) {
      window.history.replaceState(initial, "", "#" + initial.trail[initial.trail.length - 1]);
    } else if (window.location.hash) {
      window.history.replaceState(null, "", urlWithoutHash());
    }

    const onPopState = () => {
      const next = readState();
      if (closingRef.current) {
        closingRef.current = false;
        if (next) {
          // Strona była otwarta od razu na karcie — zamknięcie czyści adres.
          window.history.replaceState(null, "", urlWithoutHash());
          setState(null);
          return;
        }
      }
      setState(next);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [readState]);

  const open = useCallback(
    (id: string) => {
      if (!isValidId(id)) return;
      const current = state;
      if (current && current.trail[current.trail.length - 1] === id) return;
      const next: CardHistoryState = current
        ? { kompas: true, trail: [...current.trail, id], pushed: current.pushed + 1 }
        : { kompas: true, trail: [id], pushed: 1 };
      window.history.pushState(next, "", "#" + id);
      setState(next);
    },
    [state, isValidId]
  );

  const back = useCallback(() => {
    if (state && state.trail.length > 1) window.history.back();
  }, [state]);

  const close = useCallback(() => {
    // closingRef: zamykanie już trwa (np. podwójne kliknięcie) — nie cofaj drugi raz.
    if (!state || closingRef.current) return;
    if (state.pushed > 0) {
      closingRef.current = true;
      window.history.go(-state.pushed);
    } else {
      window.history.replaceState(null, "", urlWithoutHash());
      setState(null);
    }
  }, [state]);

  const trail = state?.trail ?? [];
  return {
    activeId: trail.length ? trail[trail.length - 1] : null,
    previousId: trail.length > 1 ? trail[trail.length - 2] : null,
    open,
    back,
    close,
  };
}
