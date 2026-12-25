# RelayLab editorial nav + light mode, 2026-12-25

DoN: "For ray lab add light mode and use this nav" with the fullscreen
editorial reference, sage overlay, huge serif links, white heavy active
word, parenthetical corners and bottom row.

Base: sweep build relaylab-sweep20261225.zip. Nav15 layer removed.

## What changed
- Light mode default, warm cream and sage, RelayLab violet pink gold
  deepened for contrast. Dark switch persisted in localStorage,
  44px circle with visible backing in both modes, moon in light,
  warm yellow sun in dark.
- Following top bar: ( Menu ) left, centred serif RelayLab brand with
  baton mark, theme switch plus ( Run* ) right.
- Fullscreen overlay, sage in light and deep navy in dark:
  ( Close ) left, brand centre, ( Run* ) right, huge serif uppercase
  Lab, Research, Tools, Proof, Plan with modern live icons, staggered
  rise in, active and hover word in white heavy sans, ( You are here )
  markers on desktop, parenthetical bottom row
  ( Baton ) ( Rubric ) ( Stress ) ( 41 Hours ).
- Scroll spy single active with click lock, instant land below the bar,
  link tap closes, Escape closes, aria-expanded and aria-hidden sync,
  body scroll locks while open, reduced motion respected.
- Baton 3D stage, orbit rings, floating chips, live pick card, scoring
  engine and strategy tools preserved untouched.
- Fixed while verifying: legacy audit-fix.js capture handler closed the
  overlay without resetting the menu label, removed. Mobile hero column
  could force wider than the phone and clip text, fixed.

## Verified locally, Playwright
- Mobile 390x844 and desktop 1440x950, no page errors.
- Light default rgb(245,243,236), overlay sage rgb(201,203,192),
  dark rgb(10,10,31) with yellow sun toggle, stored preference.
- 5 links, 5 icons, 0 missing anchors, no horizontal overflow,
  header pinned at deep scroll, overlay true fullscreen,
  Tools tap lands and closes with single active #tools.
- Hero score 84.1 computed, 3D rings baton chips present.
- node test.mjs 8 passed. Admission and nav15 scan clean, no em dash.

## Deploy, parent browser action
Deploy relaylab-editorial.zip to Cryptdon80/relay-lab with the extract
workflow, delete old nav15.css, nav15.js, menu-close-fix.js and
audit-fix.js from the repo if present. Verify live
https://cryptdon80.github.io/relay-lab/ mobile: light first screen,
menu opens fullscreen sage, links land and close, dark switch visible
and back to light, 3D baton first screen. Then email
stillj046@gmail.com with the live link.
