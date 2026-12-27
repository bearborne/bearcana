# What counts as a transit, and when is it in effect?

Type: grilling
Label: wayfinder:grilling
Status: resolved
Blocked by: 06
Map: ../map.md

## Question

Which moving bodies are checked against which chart points, with which aspects and orbs? When does a transit start, peak and end, what separates in effect from upcoming, how far ahead does upcoming look, and what do day, week and month each list? Do sign changes, retrogrades and Moon phases belong here too?

## Answer

Settled with the user, 2026-12-27.

**What counts**

- Moving bodies: Sun to Pluto plus Chiron, against all 15 birth chart points. No moving North Node or Lilith.
- Aspects: the five main ones only.
- Orb: 1 degree for every transit, not changeable.
- Moon transits: day view only, in their own small group.
- Sign changes, retrograde starts and ends, and new and full Moons: a separate short group, "In the sky", below the transits. They are not transits.

Test behind these (3 made-up charts, 2 years, daily, moving Moon and Chiron not counted): at 1 degree about 5 main transits at any moment and about 41 new ones per 30 days; 3 degrees about 17 at once; smaller aspects add about 9 at 1 degree.

**Timing and lists**

- Starts when within 1 degree, peaks when exact, ends when it passes 1 degree again. In effect from start to end.
- Retrograde repeats: each separate time within 1 degree is its own transit, marked "1 of 3" and so on. Turning back without leaving the range keeps it one transit that lists each exact date. Turning back before exact: the peak is the closest point, marked "closest".
- Every view has two groups. In effect: active now, or at noon on another chosen day, closest to exact first. Upcoming: not started yet but peaking within the view, in date order.
- Day is midnight to midnight; week is 7 days and month 30 days from the chosen day. Arrows move back and forward, and "Today" returns. Times use the phone's time zone.
- Unknown birth time: no transits to the birth Moon (one line says why), Ascendant or MC. Dates to the birth Sun, Mercury, Venus and Mars are marked approximate.

**What shows**

- Each transit is one line: moving planet, aspect, birth chart point, peak date. Tapping opens start, peak and end with times, how far from exact it is now, retrograde or not, and which pass it is. No meanings.
- The day view's Moon group is the exception to the two groups: it lists every Moon transit that peaks that day (about 4, worked out from the Moon's speed), in time order with its time, past ones dimmed.
- "In the sky" lists every event whose moment falls inside the view, in date order: sign changes of Sun to Pluto and Chiron (the Moon's in the day view only), the day a retrograde starts or ends, and new and full Moons. No quarters, no eclipses.

**For the build**

- Speed: working out Sun to Pluto took about 0.55 ms per moment in Edge on the PC. Chiron, finding exact times and phones were not measured.
- Numbering passes ("1 of 3") means searching well outside the view, since one planet's passes can be months apart.
