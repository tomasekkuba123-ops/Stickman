# Bob, Klik a Lili: hotové 3D postavy (Blender / Python)

Odpovídej česky. Uživatel pracuje jen z telefonu, výsledky mu posílej jako obrázky nebo MP4.

## Pravidla
- Postavy NEMODELUJ znovu a neměň jejich vzhled. Vždy je stav z `characters.py`. Předlohy jsou v `reference/`.
- Nepoužívej placené kredity (vidIQ apod.) bez svolení a uvedení ceny.

## Instalace
`pip install bpy numpy scipy scikit-image pillow` (vyzkoušeno s bpy 5.3.1 a Pythonem 3.13)

## Soubory
- `characters.py`: `BUILD['bob'|'klik'|'lili']()` postaví postavu a vrátí kořenový objekt. `rig(jmeno, koren)` přidá kostru.
- `group.py`: vzor použití. Postaví všechny tři, nastaví pózy, vyrenderuje `out/group.jpg` a uloží `out/postavy.blend`.
- `render_sheet.py` a pak `sheet.py`: pohledy zepředu, z boků a zezadu pro kontrolu s předlohou.

## Osy a měřítko
Předek postavy je -Y, nahoru je +Z. 1 jednotka = 50 cm. Bob 90 cm, Klik 65 cm, Lili 105 cm.

## Pohyb
- `turn(rig, kost, osa, stupne)` otáčí kostí kolem osy postavy ('X' předklon, 'Y' úklon do strany, 'Z' otočení). Otočení se sčítají, proto na začátku každého snímku zavolej `rest(rig)`.
- Levá ruka nahoru: 'Y' záporně. Pravá ruka nahoru: 'Y' kladně. L je na straně +X.
- Celou postavu posouvej a otáčej kořenovým objektem.
- Kosti: Bob hips, chest, head, arm, hand, leg, foot. Klik body, eye, arm, fore, hand, leg0-2, shin0-2. Lili hips, chest, head, arm, fore, hand, thigh, shin, foot. Párové mají .L / .R.
- `use_persistent_data` nech VYPNUTÉ. Zapnuté nechává ohýbané části ve staré póze.

## Známá omezení
- Pusa je napevno otevřená a chybí víčka. Pro mluvení a mrkání je potřeba je dodělat (víčko jako polokoule přes oko, zavěšená na kost head nebo eye).
- Ruce nad asi 80 stupňů natahují podpaží. Drž se pod tím, nebo vylepši váhy v `rig()`.

## Postup u každého videa
1. Napiš krátký scénář. Akce začíná hned v prvním snímku.
2. Vyrenderuj 6-8 klíčových snímků v malém rozlišení, prohlédni je a oprav chyby (prolínání, nohy mimo zem, oříznutí).
3. Udělej levný náhled pohybu a zkontroluj ho.
4. Teprve potom renderuj celé video: 1080x1920, 24 fps, Cycles s odšuměním. Postavy nesmí být oříznuté.
5. Přidej zvuky a pošli MP4.

## Doplněno: mrkání, pusa a testovací animace
- `face.py` (po `characters.py` a `rig()`): `face(n,R,o)` přidá víčka a zavírání pusy, `characters.py` se nemění. `blink(n,k)` a `mouth(n,k)`, k = 0 původní vzhled, 1 zavřeno. `blink` bere i dvojici (pravé, levé oko).
- `python3 test_face.py bob|klik|lili` a pak `sheet_face.py`: kontrolní obrázek `out/face.jpg`.
- Animace: `build_scene.py` (jednou), `audio.py`, pak `final.sh`. Náhled: `python3 anim.py stills 324 0.4,2.5,7.4`.
- Stačí 3 vzorky na pixel s odšuměním (OIDN), 12 vzorků trvá několikrát déle a rozdíl není vidět.
