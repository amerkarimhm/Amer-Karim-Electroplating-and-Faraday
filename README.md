# Amer Karim · Electroplating and Faraday

The charge that passes, the mass it deposits, the thickness that makes, and the time a wanted coat needs. In Arabic, for the Thanawiya electrochemistry chapter.

**Live:** https://amerkarimhm.github.io/Amer-Karim-Electroplating-and-Faraday/

## What it does

1. **The mass.** `m = (M I t)/(n F)`: the charge divided by Faraday gives the moles of electrons, and dividing by the electrons each ion takes gives the moles of metal. Two amps for half an hour passes 3600 C and deposits 1.19 g of copper, while silver gives nearly twice as much per coulomb because it only takes one electron.
2. **The thickness.** Volume from the mass and the density, then divided by the area: 1.19 g of copper on 100 cm² is 13 µm, and the same mass on twice the area is half as thick.
3. **The time.** Work backwards from a wanted thickness: mass, then charge, then time from the current. A 20 µm copper coat on 100 cm² takes about 45 minutes at 2 A, and twice the current halves it.

A current, time, mass, area or thickness of zero or below, and a metal that is not in the list, are refused in Arabic.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Plating.deposit('copper', 2, 30).massG              // 1.1855 g
Plating.thickness(1.1855, 'copper', 100).thicknessUm // 13.23 µm
Plating.timeForThickness('copper', 100, 20, 2).minutes // about 45
```

## Tests

```bash
npm test
```

Thirteen tests with the built-in `node:test` runner: the 3600 coulombs, the 1.19 g of copper with its moles, silver depositing more per coulomb with the mass ratio, chromium depositing least, the 13 µm thickness, the same mass on twice the area, the 45 minute coat, twice the current halving the time, eight refusals with their Arabic messages, the five metals, Faraday, the library in a bare `vm` context, and the page loading that same library without carrying the constants itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
