# San Ramonte

Italiaans leren in een bergdorp, voor de iPad aan de muur (Safari 14) en de telefoons. Bereikbaar via de hamsa in de Gedichten.

| Bestand | Wat |
|---|---|
| `verhaal.js` | Alle zinnen, uitspraken, voorwerpen en vertalingen |
| `spel.js` | Het spel: gesprekken, rugzak, wijnglas, oefenen, delen via Google |
| `tekening.js` | De tekening met alle klikplekken, als code (onzichtbaar sinds 4.0) |
| `schilderij.js`, `doek.js`, `beeld/` | Het geschilderde beeld en alles wat beweegt |
| `stemmen.js` | Alle stemmen, gemaakt door `gereedschap/stemmen.py` |

## Hoe het spel werkt
- **Tempo:** elke regel wacht op een tik. Alleen `['snel', wie, uitspraak]` loopt door (de herder, don Piero 's avonds).
- **Plekken:** in `verhaal.js` staat bij `plekken` alles wat je kunt aantikken, met een gedachte voor Guarda (g), Prendi (p) en Parla (t). Wat belangrijk is voor het verhaal staat in `spel.js`, als `DOE['h-deur:t']`.
- **Voorwerpen:** `dingen` (namen), `grap` (foute combinaties), `combineer` en `gebruik2` in `spel.js` (goede combinaties). Weg is altijd zichtbaar: kapot, op of ergens in vastgezet.
- **Hulp:** alleen op verzoek, in drie stapjes. `wat()` bepaalt de volgende stap, de teksten staan bij `hulp`.
- **Glas:** acht goede zinnen maken het vol. Elk hoofdstuk heeft één vast wonder; daarna is een vol glas om met iemand te delen.
- **Hoofdstukken:** 1 De klok, 2 De eerste avond, 3 De juf, 4 Vijf stemmen, 5 Het feest, 6 De eerste schooldag en de hut. `hs()` zegt welk hoofdstuk het is. `HOOFD` is wat er na elk hoofdstuk gebeurd is (voor 'Opnieuw vanaf hoofdstuk …'): zet nieuwe vlaggen daar ook in.
- **Vanaf hoofdstuk 3:** `vanaf3('c-gino:t', f)` legt een nieuw gesprek over het oude; geeft `f` false terug, dan geldt het oude. Voorwerpen staan in `gebruik3`, de volgende stap voor Hulp in `wat3`, beeld in `ververs3`. `verder()` pakt een scène op die door afsluiten halverwege bleef steken.
- **Lessen:** `lessen` onderaan `verhaal.js`. Na het verhaal te volgen bij Lucia; een les toevoegen is een regel erbij.

## Een Italiaanse zin veranderen
1. Pas `verhaal.js` aan.
2. Maak de stemmen. Alleen nieuwe zinnen worden gemaakt; met `--alles` erachter allemaal. Nodig: `pip install sherpa-onnx==1.13.8 numpy`, ffmpeg, node en van de releases van k2-fsa/sherpa-onnx: `vits-piper-it_IT-paola-medium`, `vits-piper-it_IT-riccardo-x_low` en (voor de controle) `sherpa-onnx-whisper-base`.
   `python3 san-ramonte/gereedschap/stemmen.py san-ramonte <map paola> <map riccardo> <map whisper>`
3. Hoog de versie in `sw.js` op.

## Voortgang
Staat op het apparaat en in de scripteigenschappen `RAMONTE_STAND_0`, `_1`, … (Apps Script van de Gedichten). Het tabblad San Ramonte is een leesbaar overzicht.
Wat gehaald is blijft gehaald, dus apparaten samenvoegen kan altijd. Opnieuw beginnen verhoogt de ronde.
Deze repo is openbaar: geen privégegevens in deze map.

## Testen
`node tests/topo/server.js`, en dan `node tests/san-ramonte/rooktest.js`.

## De geschilderde beelden (sinds versie 4.0)
`tekening.js` is nog steeds de baas over wat er te zien is: die tekening staat onzichtbaar over het beeld en levert de klikplekken. `schilderij.js` zet daar de geschilderde beelden onder en doet na wat er aan, uit of verschoven wordt (`v-<id>` hoort bij `<id>`). Ook het lopen, draaien, kijken en praten van de poppetjes zit daar. Alleen `transform` en `opacity` bewegen, voor de oude iPad.
Welk gezicht iemand bij welke zin trekt staat in `schilderij.js` bij `uitleg`.
`beeld/*.webp` en `doek.js` zijn gemaakt met `gereedschap/schilder/`. Opnieuw maken, vanuit een kopie van die map met daarin `f/BerkshireSwash.ttf` en lege mappen `w/` en `x/`, met python (numpy, scipy, opencv-python-headless, resvg_py, pillow):
1. `PWM=<pad naar playwright> node haal.js <pad naar san-ramonte>` haalt de vormen uit `tekening.js`
2. `plein.py`, `figuren.py`, `leven.py wolk klein voor` (plein), `pad.py`, `kamers.py stal ochtend trat albergo albergodag toren torennacht scuola scuolanacht rifugio`, `feest.py`
3. `wij.py` (Ramon en Sanne, vijf kijkrichtingen), `bewoners.py 1`, `2` en `3`
4. `voorwerp.py piazza pad stal trat albergo toren scuola rifugio` (alle losse voorwerpen)
5. `inpakspel.py <pad naar san-ramonte>` knipt en pakt alles
Verandert er iets in `tekening.js`, dan dus stap 1, 4 en 5 opnieuw, en `CACHE` in `sw.js` ophogen.
