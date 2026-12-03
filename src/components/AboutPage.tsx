import { CircleHelp } from "lucide-react";
import { PageSection, PageSheet } from "./PageSheet";

// Teksty strony „O aplikacji” — napisane przez Claude’a, do przejrzenia przez autora.

export function AboutPage({
  emotionCount,
  onClose,
}: {
  emotionCount: number;
  onClose: () => void;
}) {
  return (
    <PageSheet title="O aplikacji" icon={<CircleHelp className="h-5 w-5" />} onClose={onClose}>
      <section className="rounded-2xl border border-l-4 border-heading/40 border-l-heading bg-heading/10 p-4">
        <h3 className="text-2xl font-extrabold tracking-tight text-ink">Kompas Emocji</h3>
        <p className="mt-2 text-base leading-relaxed text-ink">
          Podręczne narzędzie dla aktorek i aktorów do pracy z emocjami na scenie. Łączy koło
          emocji Roberta Plutchika z techniką Actioning: przy każdej emocji podpowiada, czego
          postać chce, jak to widać w ciele i jakimi działaniami wpływa na partnera.
        </p>
      </section>

      <PageSection title="Jak to działa">
        <p>
          <strong className="text-ink">Tryb Prosty.</strong> Osiem emocji podstawowych ułożonych
          w pary przeciwieństw (np. Radość – Smutek). Dotknij emocję, wybierz natężenie od I
          (słabe) do III (silne) i naciśnij „Otwórz opis”.
        </p>
        <p>
          <strong className="text-ink">Karta emocji</strong> ma dwa widoki:
        </p>
        <ul className="ml-5 list-disc space-y-1.5">
          <li>
            <strong className="text-ink">Minimum (Na scenę)</strong> — skład emocji, głęboki
            cel postaci, wektor (kierunek ciała i relacji) oraz czasowniki aktywne „Ja … Ciebie”.
          </li>
          <li>
            <strong className="text-ink">Maximum (Słownik)</strong> — definicja, sygnały
            fizyczne, oznaki tłumienia emocji (podtekst), odczucia wewnętrzne, reakcje mentalne
            oraz emocje, do których dany stan może przejść.
          </li>
        </ul>
        <p>
          <strong className="text-ink">Tryb Zaawansowany.</strong> Wyszukiwarka wszystkich{" "}
          {emotionCount} stanów: po składnikach (np. Gniew + Smutek), natężeniu, rodzaju
          (proste, mieszanki, ambiwalencja) i po słowach.
        </p>
      </PageSection>

      <PageSection title="Zastosowania">
        <ul className="ml-5 list-disc space-y-1.5">
          <li>przygotowanie roli i sceny: cel, ciało, działania wobec partnera,</li>
          <li>na próbie: szybka podpowiedź czasowników aktywnych,</li>
          <li>improwizacja: wybór emocji i jej przemiany (eskalacja, deeskalacja) jako łuk sceny,</li>
          <li>praca z podtekstem: jak postać ukrywa to, co czuje,</li>
          <li>po intensywnej pracy: zakładka Relaks — wyjście z emocji i spokojny oddech.</li>
        </ul>
      </PageSection>

      <PageSection title="Przydatne funkcje">
        <ul className="ml-5 list-disc space-y-1.5">
          <li>
            <strong className="text-ink">Link do karty</strong> — przycisk „Link” w karcie
            pozwala wysłać grupie konkretną emocję.
          </li>
          <li>
            <strong className="text-ink">Bez internetu</strong> — po pierwszym otwarciu
            aplikacja działa także bez zasięgu.
          </li>
          <li>
            <strong className="text-ink">Na ekranie telefonu</strong> — Android (Chrome): menu ⋮
            → „Zainstaluj aplikację”. iPhone (Safari): „Udostępnij” → „Do ekranu początkowego”.
          </li>
          <li>
            <strong className="text-ink">Tryb jasny i ciemny</strong> — przełącznik w
            nagłówku.
          </li>
        </ul>
      </PageSection>

      <PageSection title="Autor">
        <p>
          <strong className="text-ink">Oskar Hamerski</strong> — koncepcja i opracowanie.
        </p>
        <p>
          Aplikacja powstała na potrzeby zajęć z improwizacji w Akademii Teatralnej im.
          Aleksandra Zelwerowicza w Warszawie.
        </p>
      </PageSection>

      <PageSection title="Podstawy">
        <ul className="ml-5 list-disc space-y-1.5">
          <li>koło emocji Roberta Plutchika (emocje podstawowe, natężenia, mieszanki),</li>
          <li>technika Actioning (czasowniki aktywne),</li>
          <li>Alba Emoting Susany Bloch (wyjście z emocji w zakładce Relaks).</li>
        </ul>
      </PageSection>

      <PageSection title="Strona zajęć">
        <p>
          <a
            href="https://sanefungus.github.io/impro/"
            className="font-semibold text-accent-ink underline underline-offset-2"
          >
            Pracownia Improwizacji
          </a>{" "}
          — sylabus, ćwiczenia i materiały do zajęć.
        </p>
      </PageSection>
    </PageSheet>
  );
}
