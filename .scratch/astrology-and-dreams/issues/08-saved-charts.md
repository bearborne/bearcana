# How do saved charts work?

Type: grilling
Label: wayfinder:grilling
Status: resolved
Blocked by: 05
Map: ../map.md

## Question

What does a saved chart keep, which one is yours by default, and how are charts added, edited, switched and deleted? What happens to things that already used a chart when its birth details are edited?

## Answer

Settled with the user, 2026-12-27:

- **Whose charts**: any number, yourself and others. One can be marked "My chart", and the mark can be moved.
- **Saving**: nothing saves by itself. The chart shows first, then a small notification asks "Save chart?". Accepting it asks for a name.
- **Name box**: a name and a "This is my chart" tick, already on for the first chart saved, and it can be turned off. A name already in use is refused ("You already have an Ayşe").
- **Not saving**: the chart and its transits stay usable. Closing the notification leaves a small "Save" button on the chart. Opening another chart or closing the app drops the unsaved one.
- **Which chart opens**: "My chart" first. Switching applies to birth charts and transits together, until the app is reopened.
- **Editing**: the same birth form, filled in, with the name. "Save changes" replaces the old details, which are not kept. Leaving without it changes nothing.
- **What an edit changes**: everything that uses the chart follows the new details, including the transits shown on past dreams.
- **Dreams**: always use whichever chart is "My chart" now, never the one switched to. With no "My chart" they show no transits. Dream words and cards never change.
- **Deleting**: asks first ("Delete Ayşe's chart?"), no undo. Deleting "My chart" while others remain asks which one is yours now; "none" is allowed.

For the build: keep the birth details and any time zone the user changed, and work positions out again each time rather than saving them. What opens when there is no "My chart", and how the switcher looks, is left to [What does the Astrology page look like?](09-astrology-page-prototype.md).
