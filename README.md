# eines

Web d'eines de Xavier Costa (XCA) per a l'equip de Fertilab: **https://xavierfertilab.github.io/eines/**

Només eines **sense dades de pacient** publicades. Tot el que porti dades reals es queda a Google amb accés restringit.

`separar-examenes` llegeix PDF de pacients, però tot passa dins del navegador: la pàgina té bloquejada qualsevol connexió (CSP `connect-src 'none'`). **No hi pugis mai cap PDF real ni de prova amb dades reals.** Com que pesa uns 6 MB, no va al fitxer sense connexió (`"offline": false` al catàleg).

## Com està muntat (el «patch panel»)

| Peça | Què és | Qui la toca |
|---|---|---|
| `catalog.json` | Llista d'apps: ordre, nom, descripció, icona, si és visible. Textos de la central. | Per afegir/treure/reordenar apps |
| `src/apps/<id>.html` | L'HTML de cada app tal com surt del seu artifact de Claude | Cada vegada que una app canvia |
| `shared/` | Fonts i logo comuns (generats) | Automàtic |
| `index.html` | La central (generada) | Automàtic |
| `apps/<id>/` | Cada app publicada, amb botó «← Menú» (generat) | Automàtic |
| `dist/eines-fertilab.html` | Tot en un sol fitxer, sense connexió (ordinador / Android) | Automàtic |
| `tools/build.py` | Genera tot l'anterior: `python3 tools/build.py` | — |

## Actualitzar

1. Copiar l'HTML nou de l'app a `src/apps/<id>.html`.
2. `python3 tools/build.py`
3. Commit i push a `main`. GitHub Pages publica en 1–2 minuts.

## Notes

- Els fitxers HTML adjunts a WhatsApp no funcionen a l'iPhone (visor sense JavaScript, des de desembre 2026): s'envia l'**enllaç**.
- Si un dia hi ha domini propi (p. ex. `eines.fertilab.org`), es configura a Settings → Pages → Custom domain; l'adreça `github.io` hi redirigeix.


## Versions anteriors

Cada eina pot tenir versions antigues disponibles a `apps/<id>/v/` (enllaç «Versiones» al peu de l'eina).
Abans de substituir `src/apps/<id>.html` per una versió nova, copia l'actual a `src/versions/<id>/<versió>.html` i executa `python3 tools/build.py`.
Per tornar enrere: copia la versió bona de `src/versions/` a `src/apps/<id>.html`, build i push.

Al catàleg, `"beta": true` mostra l'etiqueta BETA. `separar-documentos` segueix la mateixa regla que `separar-examenes`: **mai cap document real al repositori.**

`separar-documentos` es genera amb `python3 src/separar-documentos/build.py` (les llibreries surten de la v0.6 guardada a `src/versions/`), i després `python3 tools/build.py`.
