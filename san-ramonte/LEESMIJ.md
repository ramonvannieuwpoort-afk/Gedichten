# San Ramonte

Italiaans leren in een bergdorp, voor de iPad aan de muur (Safari 14) en de telefoons. Bereikbaar via de hamsa in de Gedichten.

| Bestand | Wat |
|---|---|
| `verhaal.js` | Alle zinnen, uitspraken, voorwerpen en vertalingen |
| `spel.js` | Het spel: gesprekken, rugzak, wijnglas, oefenen, delen via Google |
| `tekening.js` | Alle beelden, als code |
| `stemmen.js` | Alle stemmen, gemaakt door `gereedschap/stemmen.py` |

## Een Italiaanse zin veranderen
1. Pas `verhaal.js` aan.
2. Maak de stemmen opnieuw. Nodig: `pip install sherpa-onnx==1.13.8 numpy`, ffmpeg, node en van de releases van k2-fsa/sherpa-onnx: `vits-piper-it_IT-paola-medium`, `vits-piper-it_IT-riccardo-x_low` en (voor de controle) `sherpa-onnx-whisper-base`.
   `python3 san-ramonte/gereedschap/stemmen.py san-ramonte <map paola> <map riccardo> <map whisper>`
3. Hoog de versie in `sw.js` op.

## Voortgang
Staat op het apparaat en in de scripteigenschap `RAMONTE_STAND` (Apps Script van de Gedichten). Het tabblad San Ramonte is een leesbaar overzicht.
Wat gehaald is blijft gehaald, dus apparaten samenvoegen kan altijd. Opnieuw beginnen verhoogt de ronde.
Deze repo is openbaar: geen privégegevens in deze map.

## Testen
`node tests/topo/server.js`, en dan `node tests/san-ramonte/rooktest.js`.
