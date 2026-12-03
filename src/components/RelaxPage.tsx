import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Wind } from "lucide-react";
import { PageSection, PageSheet } from "./PageSheet";

// Teksty strony „Relaks” — napisane przez Claude’a, do przejrzenia przez autora
// (zwłaszcza opis wyjścia z emocji w Alba Emoting).

const PHASE_MS = 4000;
const PHASES = [
  { name: "Wdech", hint: "nosem, powoli", color: "var(--color-vector)" },
  { name: "Zatrzymaj", hint: "pełne płuca", color: "var(--color-accent)" },
  { name: "Wydech", hint: "ustami, powoli", color: "var(--color-goal)" },
  { name: "Zatrzymaj", hint: "puste płuca", color: "var(--color-accent)" },
] as const;

// Kwadrat oddechu: start w lewym dolnym rogu. Wdech = w górę, zatrzymanie = w prawo,
// wydech = w dół, zatrzymanie = w lewo.
const A = 30;
const B = 210;
const CORNERS: [number, number][] = [
  [A, B],
  [A, A],
  [B, A],
  [B, B],
];
const R_SMALL = 30;
const R_BIG = 64;

const easeInOut = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

function BreathingBox() {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(0); // performance.now() odpowiadający elapsed = 0

  useEffect(() => {
    if (!running) return;
    startRef.current = performance.now() - elapsed;
    let frame = 0;
    const tick = (now: number) => {
      // Czas klatki bywa minimalnie wcześniejszy niż start — nie schodzimy poniżej 0.
      setElapsed(Math.max(0, now - startRef.current));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // elapsed celowo poza zależnościami: odczytujemy go tylko przy wznowieniu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const started = running || elapsed > 0;
  const phaseIndex = Math.max(0, Math.floor(elapsed / PHASE_MS)) % 4;
  const within = (elapsed % PHASE_MS) / PHASE_MS; // 0..1 w bieżącej fazie
  const secondsLeft = 4 - Math.floor(within * 4);
  const cycle = Math.floor(elapsed / (PHASE_MS * 4)) + 1;
  const phase = PHASES[phaseIndex];

  const [x0, y0] = CORNERS[phaseIndex];
  const [x1, y1] = CORNERS[(phaseIndex + 1) % 4];
  const dotX = x0 + (x1 - x0) * within;
  const dotY = y0 + (y1 - y0) * within;

  let radius = R_SMALL;
  if (phaseIndex === 0) radius = R_SMALL + (R_BIG - R_SMALL) * easeInOut(within);
  else if (phaseIndex === 1) radius = R_BIG;
  else if (phaseIndex === 2) radius = R_BIG - (R_BIG - R_SMALL) * easeInOut(within);
  if (!started) radius = R_SMALL + (R_BIG - R_SMALL) / 2;

  return (
    <div className="space-y-3">
      {/* Nazwa fazy nad kwadratem — duża, czytelna z odległości */}
      <p
        className="text-center text-3xl font-extrabold tracking-tight"
        style={{ color: started ? phase.color : "var(--color-ink-2)" }}
        aria-live="polite"
      >
        {started ? phase.name : "Gotowe?"}
      </p>
      <div className="relative mx-auto aspect-square w-full max-w-[300px]">
        <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
          {/* boki kwadratu: bieżący w kolorze fazy */}
          {CORNERS.map(([sx, sy], i) => {
            const [ex, ey] = CORNERS[(i + 1) % 4];
            const active = started && i === phaseIndex;
            return (
              <line
                key={i}
                x1={sx}
                y1={sy}
                x2={ex}
                y2={ey}
                strokeLinecap="round"
                strokeWidth={active ? 7 : 4}
                style={{
                  // bieżący bok przygaszony; „wypełnia się” za kropką (linia niżej)
                  stroke: active
                    ? `color-mix(in srgb, ${PHASES[i].color} 35%, transparent)`
                    : "var(--color-line)",
                  transition: "stroke 300ms",
                }}
              />
            );
          })}
          {/* przebyta część bieżącego boku */}
          {started && (
            <line
              x1={x0}
              y1={y0}
              x2={dotX}
              y2={dotY}
              strokeLinecap="round"
              strokeWidth={7}
              style={{ stroke: phase.color, filter: "brightness(1.15)" }}
            />
          )}
          {/* oddychające koło */}
          <circle
            cx={120}
            cy={120}
            r={radius}
            style={{
              fill: `color-mix(in srgb, ${started ? phase.color : "var(--color-muted)"} 22%, transparent)`,
              stroke: started ? phase.color : "var(--color-line-strong)",
              strokeWidth: 3,
            }}
          />
          {/* kropka */}
          {started && (
            <circle
              cx={dotX}
              cy={dotY}
              r={11}
              style={{ fill: phase.color, stroke: "var(--color-page)", strokeWidth: 4 }}
            />
          )}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {started ? (
            <span className="text-5xl font-extrabold tabular-nums text-ink">{secondsLeft}</span>
          ) : (
            <Play className="h-10 w-10 text-muted" />
          )}
        </div>
      </div>
      <p className="text-center text-base font-semibold text-ink-2">
        {started ? phase.hint : "Naciśnij „Start” i oddychaj za kropką"}
      </p>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="flex min-h-[48px] min-w-[140px] items-center justify-center gap-2 rounded-xl bg-accent px-5 text-base font-bold text-on-accent shadow-sm active:scale-[0.98]"
        >
          {running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          {running ? "Pauza" : started ? "Wznów" : "Start"}
        </button>
        {started && (
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setElapsed(0);
            }}
            aria-label="Zacznij od nowa"
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-base font-semibold text-ink-2 hover:bg-raised"
          >
            <RotateCcw className="h-5 w-5" />
            Od nowa
          </button>
        )}
      </div>
      {started && (
        <p className="text-center text-sm text-muted">
          Cykl {cycle} · zwykle wystarczą 4–6 cykli (ok. 1–1,5 minuty)
        </p>
      )}
    </div>
  );
}

export function RelaxPage({ onClose }: { onClose: () => void }) {
  return (
    <PageSheet title="Relaks" icon={<Wind className="h-5 w-5" />} onClose={onClose}>
      <section className="rounded-2xl border border-l-4 border-heading/40 border-l-heading bg-heading/10 p-4">
        <p className="text-base leading-relaxed text-ink">
          Po intensywnej pracy z emocjami ciało często „trzyma” emocję jeszcze długo po scenie.
          Tu znajdziesz dwa sposoby, żeby świadomie z niej wyjść i wrócić do spokoju.
        </p>
      </section>

      <PageSection title="Wyjście z emocji (Alba Emoting)">
        <p>
          W metodzie Alba Emoting (Susana Bloch) emocję wywołuje się przez określony oddech,
          postawę i wyraz twarzy. Bez świadomego wyjścia emocja potrafi zostać w ciele długo po
          ćwiczeniu — Bloch nazywa to „kacem emocjonalnym”. Dlatego każdą pracę z emocją kończy
          się <em>step-out</em>: powrotem do neutralnego stanu, spokojnego oddechu i uwagi
          skierowanej na świat wokół.
        </p>
        <ol className="ml-5 list-decimal space-y-2">
          <li>
            <strong className="text-ink">Postawa.</strong> Stań prosto, stopy równolegle na
            szerokość bioder. Twarz rozluźniona, oczy otwarte, wzrok prosto przed siebie, na
            wysokości horyzontu.
          </li>
          <li>
            <strong className="text-ink">Oddech.</strong> Wdech nosem, wydech ustami — spokojnie,
            lekko, bez forsowania. Wdech i wydech mniej więcej tej samej długości.
          </li>
          <li>
            <strong className="text-ink">Ręce z oddechem.</strong> Spleć luźno dłonie, ręce
            proste przed sobą. Z wdechem unoś je szerokim łukiem nad głowę, aż zegniesz łokcie, a
            dłonie znajdą się za karkiem. Chwila pauzy. Potem wydech przez lekko rozchylone usta
            (jak przy zdmuchiwaniu świeczki), a ręce opadają razem z wydechem do pozycji
            wyjściowej. Na końcu ruchu płuca są puste. Zrób to co najmniej 3 razy, uważnie.
          </li>
          <li>
            <strong className="text-ink">Twarz.</strong> Delikatnie pomasuj twarz obiema
            dłońmi, od środka na zewnątrz.
          </li>
          <li>
            <strong className="text-ink">Całe ciało.</strong> Potrząśnij całym ciałem i zmień
            pozycję (przejdź się, usiądź, przeciągnij się).
          </li>
        </ol>
        <p>
          Im silniejsza była emocja, tym dłużej trwa wyjście. Powtarzaj całość, aż nie zostanie
          po niej śladu.
        </p>
        <p className="text-sm text-muted">
          Według: Susana Bloch, <em>Alba Emoting: A Scientific Method for Emotional
          Induction</em>, rozdz. „The Step-Out procedure”. Jeśli po ćwiczeniu emocja nie mija
          albo czujesz się źle, powiedz o tym prowadzącemu.
        </p>
      </PageSection>

      <PageSection title="Oddech 4 × 4 (oddech po kwadracie)">
        <p>
          Cztery równe kroki po 4 sekundy: <strong className="text-ink">wdech</strong> —{" "}
          <strong className="text-ink">zatrzymanie</strong> —{" "}
          <strong className="text-ink">wydech</strong> —{" "}
          <strong className="text-ink">zatrzymanie</strong>. Równy rytm uspokaja oddech i
          tętno. Śledź kropkę: każdy bok kwadratu to jeden krok.
        </p>
        <BreathingBox />
        <p className="text-sm text-muted">
          Jeśli zakręci ci się w głowie, wróć do zwykłego oddechu.
        </p>
      </PageSection>
    </PageSheet>
  );
}
