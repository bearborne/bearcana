# What does a birth chart show?

Type: grilling
Label: wayfinder:grilling
Status: resolved
Blocked by: none
Map: ../map.md

## Question

Which bodies and points (planets, Chiron, nodes, Lilith, asteroids, angles), which house system and zodiac, which aspects and how wide their orbs are, and which of these can the user switch?

Already settled in ticket 04: the chosen source can offer the mean node, mean Lilith, angles and Placidus houses, but not true Lilith.

## Answer

Settled with the user, 2026-12-27:

- **Points (15)**: Sun to Pluto, Chiron, Ascendant, Midheaven (MC), mean North Node, mean Lilith. No asteroids and no South Node.
- **Zodiac and houses**: tropical and Placidus, with no setting. Where Placidus fails (far north or south), Porphyry houses, with one line saying so.
- **Main aspects**: conjunction 0, sextile 60, square 90, trine 120, opposition 180.
- **Smaller aspects**: semisextile 30, semisquare 45, quintile 72, sesquiquadrate 135, biquintile 144, quincunx 150.
- **Orbs**, not changeable in the app:

| Aspect | Two planets (Sun and Moon included) | Either point is Chiron, North Node, Lilith, Ascendant or MC |
|---|---|---|
| 0, 90, 120, 180 | 8 degrees | 3 degrees |
| 60 | 5 degrees | 3 degrees |
| All smaller ones | 2 degrees | 1 degree |

- **Left out**: the Ascendant-MC pair. Both still make aspects with every other point.
- **What is listed**: the wheel; points (sign, degree and minute, house, retrograde); the 12 house starts; aspects (two points, angle, distance from exact). No element or other totals.
- **Smaller aspects on screen**: always listed, in their own group below the main ones. One switch shows their lines on the wheel; it starts off and is remembered. It is the only setting on a chart.
- **Unknown birth time**: no Ascendant, MC, houses or their aspects. The Moon's aspects still show, marked approximate.

Not checked: which orbs astro-charts.com uses, so its aspect list may differ. The guess of about 20 main and 10 smaller aspects per chart is an estimate, not a count.

Changed 2026-12-27 by [What does the Astrology page look like?](09-astrology-page-prototype.md): the smaller-aspects switch is dropped, and the wheel shows only the tapped planet's main aspect lines.
