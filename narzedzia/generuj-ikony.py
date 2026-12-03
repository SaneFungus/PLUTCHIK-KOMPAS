"""Generuje ikony aplikacji (public/ikony/): koło 8 emocji Plutchika w kolorach z src/data/axes.ts.

Rysuje bezpośrednio przez Pillow (bez przeglądarki i internetu).

Użycie:  python narzedzia/generuj-ikony.py          (tabela planowanych plików, nic nie zapisuje)
         python narzedzia/generuj-ikony.py --zapisz (rysuje i zapisuje)
"""
import os
import sys

from PIL import Image, ImageDraw

KORZEN = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KATALOG = os.path.join(KORZEN, "public", "ikony")

TLO = "#0f172a"
SRODEK = "#020617"
# Kolejność na kole Plutchika (przeciwieństwa leżą naprzeciw siebie).
# Kolory jak w aplikacji (src/data/axes.ts). Sprawdzone i odrzucone: pastelowe
# kolory pierwszego stopnia z oryginalnego koła (Wikimedia Commons, Plutchik-wheel.svg).
KOLORY = [
    "#facc15",  # Radość
    "#22c55e",  # Zaufanie
    "#14b8a6",  # Strach
    "#06b6d4",  # Zaskoczenie
    "#3b82f6",  # Smutek
    "#a855f7",  # Wstręt
    "#ef4444",  # Gniew
    "#f97316",  # Oczekiwanie
]

# (plik, rozmiar, maskable) — maskable: Android przycina ikonę do koła,
# więc rysunek mieści się w środkowych 80%.
PLIKI = [
    ("ikona-192.png", 192, False),
    ("ikona-512.png", 512, False),
    ("ikona-maskable-512.png", 512, True),
    ("apple-touch-icon.png", 180, True),
    ("favicon-32.png", 32, False),
]


def rysuj(rozmiar, maskable):
    skala = 4  # rysujemy większe i zmniejszamy — gładkie krawędzie
    r = rozmiar * skala
    obraz = Image.new("RGB", (r, r), TLO)
    d = ImageDraw.Draw(obraz)
    c = r / 2
    zewn = r * (0.36 if maskable else 0.46)
    wewn = zewn * 0.34
    przerwa = 3  # stopnie odstępu między płatkami
    for i, kolor in enumerate(KOLORY):
        start = -90 - 22.5 + i * 45 + przerwa / 2
        d.pieslice([c - zewn, c - zewn, c + zewn, c + zewn], start, start + 45 - przerwa, fill=kolor)
    d.ellipse([c - wewn, c - wewn, c + wewn, c + wewn], fill=SRODEK)
    return obraz.resize((rozmiar, rozmiar), Image.LANCZOS)


print("%-50s %-9s %s" % ("plik", "rozmiar", "maskable"))
for nazwa, rozm, mask in PLIKI:
    sciezka = os.path.join(KATALOG, nazwa)
    stan = "(nadpisze)" if os.path.exists(sciezka) else "(nowy)"
    print("%-50s %-9s %-8s %s" % (os.path.relpath(sciezka, KORZEN), "%dx%d" % (rozm, rozm), "tak" if mask else "nie", stan))

if "--podglad" in sys.argv:
    # Podgląd do wskazanego folderu — nie rusza public/ikony/.
    cel = sys.argv[sys.argv.index("--podglad") + 1]
    os.makedirs(cel, exist_ok=True)
    for nazwa, rozm, mask in PLIKI:
        rysuj(rozm, mask).save(os.path.join(cel, nazwa))
    sys.exit("Podgląd zapisany w: " + cel)

if "--zapisz" not in sys.argv:
    sys.exit("Dry-run. Dodaj --zapisz, aby wygenerować.")

os.makedirs(KATALOG, exist_ok=True)
for nazwa, rozm, mask in PLIKI:
    sciezka = os.path.join(KATALOG, nazwa)
    rysuj(rozm, mask).save(sciezka, optimize=True)
    print("Zapisano " + os.path.relpath(sciezka, KORZEN))
