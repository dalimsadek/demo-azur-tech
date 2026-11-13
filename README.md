# OpenCAPIF Showcase

The live demo for the ETSI SDG OpenCAPIF talk. **SignalRail**, a train-coverage app, finds and calls the rail-coverage APIs of three operators through OpenCAPIF. All data is mock data.

It uses plain HTML, CSS and JavaScript, with no build step and no dependencies apart from the Geist font.

**v3** keeps the logic of `../showcase/` but shows every component.

- **Map:** SignalRail and Operators A, B and C each have a box with their **own CCF box** next to it, as in `../showcase/`. The CCFs face the centre and are linked by interconnection (black dashed lines meeting each CCF at its middle). Data calls leave SignalRail from the top, run around the top, and never go through a CCF.
- **CA:** inside each CCF, a stamp and a key. When signing, a CSR appears in the slot, the key glows, the stamp presses, and a certificate comes out.
- **Camera:** each step has a `cam` in `js/data.js` (`all`, `S`, `A`, `B` or `C`). The map zooms on that box, and its small labels appear only when zoomed.
- **Act 1:** zoom on Operator A for config, getauth, keys and CA signing, then publish. The camera then zooms out. One click shows B and C onboarding and publishing on their own CCFs. A last click shows the three copies, one at a time, filling SignalRail's CCF catalogue (0/3 to 3/3).
- **Act 2:**
  - A direct call without CAPIF gets 401.
  - The camera zooms on SignalRail for getauth, then for keys and CA signing.
  - Discovery, zoomed on SignalRail, searches only its own catalogue: the 3 copies light up one by one.
  - SignalRail's CCF grants access (trustedInvokers, its own click).
  - Each token is issued by the operator's CCF ("Operator A's CCF issues the token") and relayed by SignalRail's CCF. Tokens take their operator's colour.
  - Finally, the data calls go direct, and each operator shows "✓ token checked" (the 401 shows "✗ no token").
- **Bottom panel:** in act 1 it appears only from click 5, and its title names whose CCF catalogue it shows.
- **Zoomed out:** each party box shows only its logo and name; each CCF box shows only the OpenCAPIF logo and "CCF".

This follows the OCF interconnection page: copies are pushed at publish time, and discovery only queries the local catalogue.
- **Explanation bubble:** a short bubble next to the step counter explains each click (`tip`).

Earlier versions: `../showcase/` (v1, one shared CAPIF) and `../showcase-v2/` (small CAPIF boxes).

## Run it

- Double-click `index.html`, or
- serve the folder: `python -m http.server 8000`, then open http://localhost:8000

Present with **→ / Space** for the next step, **← / Backspace** for the previous step, and **0–3** to jump to an act.

## Layout

```
index.html          page shell: top bar, empty regions, script tags (order matters)
assets/             OpenCAPIF logo
styles/
  tokens.css        every colour and font (re-theme here only)
  base.css          top bar, code panel, network log, results, catalogue, "Your turn"
  flow.css          the request map and the act-0 scene
js/
  data.js           THE STORY: acts, code lines, steps, calls, catalogue, help cards, links
  icons.js          catalogue logos, wire icons (CSR, cert, key, token), wallet chips
  state.js          shared state S, DOM handles UI, small helpers
  views.js          render(): header, code, network log, result panel, "Your turn"
  intro.js          act 0 "The idea" (4 beats)
  flow.js           request map: SVG boxes and paths, packet animation, wallets, CA seal
  app.js            Next / Previous / Reset, tabs, keyboard, boot
```

Data flows one way: `data.js` describes the steps, `app.js` runs a step and updates `S`, then `render()` and `flow` draw it.

## Common changes

| I want to… | Edit |
|---|---|
| Change wording, code lines or a step | `js/data.js` |
| Add or remove a click in act 1 or 2 | add or remove a step in `ACTS[...]` in `js/data.js` |
| Change colours | `styles/tokens.css` |
| Change a catalogue logo | `LOGOS` in `js/icons.js` |
| Move a box or path in the map | `flow.build()` in `js/flow.js` |
| Change the act-0 story | `js/intro.js` |

The step and call format is documented at the top of `js/data.js`.

## Relation to the Postman flow

| Act 1 click | Postman |
|---|---|
| 2 `GET /getauth` | 03 getauth |
| 3 `POST …/registrations` | 04 onboard_provider |
| 4 `POST …/service-apis` | 05 publish_api |

