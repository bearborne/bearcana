# How are birth details entered?

Type: grilling
Label: wayfinder:grilling
Status: resolved
Blocked by: 02
Map: ../map.md

## Question

How does someone enter a birth date, time and place? Includes which place lookup is used, what happens when the birth time is unknown, and how an ambiguous clock-change time or a wrong time zone is handled.

## Answer

Settled with the user, 2026-12-27:

- **Place**: a built-in list of about 50,000 towns (GeoNames `cities5000`, trimmed, credited), loaded when the birth form opens. No online search. Turkish and plain spellings both match.
- **Place not listed**: the form says "Pick the nearest town". There is no coordinates entry. Important missing districts, such as Kadıköy, are added by hand; the build starts by checking which big Istanbul, Ankara and İzmir districts are missing.
- **Date and time**: typed boxes for day, month, year, hour and minute, 24-hour clock, number keypad on phones.
- **Earliest birth year**: 1920, up to today. Earlier years get "Charts start from 1920."
- **Unknown time**: an "I don't know the time" choice. The chart uses 12:00 noon, hides the rising sign, the other angles and the houses, and marks the Moon as approximate.
- **Roughly known time**: entered as a normal time. There is no "about" setting.
- **Time zone**: worked out by the app from the browser's time zones plus a correction table for births before 1970. Shown as one line (such as "UTC+3") that can be tapped to change. Births before 1970 also show "Old record, please check".
- **Repeated clock-change time**: ask "Before or after the clocks went back?" only when it applies. "Not sure" uses the earlier one and marks the chart uncertain.
- **Skipped clock-change time**: say the time never happened and ask for a corrected one.

For the build: downloading `cities5000.zip` (5.5 MB) needs the user's OK. The list size (about 1 MB) is an estimate.
