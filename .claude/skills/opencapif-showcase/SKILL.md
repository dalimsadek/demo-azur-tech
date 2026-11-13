---
name: opencapif-showcase
description: Maintain the OpenCAPIF Showcase, the animated SignalRail demo for the ETSI OpenCAPIF talk (index.html + styles/ + js/). Use when asked to change its story, steps, code lines, colours, logos, the request-map animation, or to add an act or a click, or to fix a bug in it.
---

# OpenCAPIF Showcase: maintenance guide

A presenter clicks through 4 acts that explain OpenCAPIF (3GPP CAPIF) with a mock story. **SignalRail**, a train-coverage app, consumes rail-coverage APIs from Operators A, B and C.

- **Act 0 "The idea"** (`ACT.IDEA` = 3): the story in 4 beats.
- **Act 1 "Publish an API"** (`ACT.PUBLISH` = 0): Operator A runs getauth, then onboard (CSRs signed by the CA), then publish.
- **Act 2 "Consume APIs"** (`ACT.CONSUME` = 1): a direct call returns 401, then the app onboards, discovers, gets security tokens, and calls the 3 operators directly.
- **Act 3 "Your turn"** (`ACT.TURN` = 2): the services that answered, cards for where to contribute, and links.

The demo's message: **CAPIF is not a gateway.** OpenCAPIF handles identity, the catalogue and tokens, and data calls go straight to the operator, whose server checks the token itself.

## v3 (this folder): every party has its own CCF, with camera zoom

Keep the navbar, the page layout, the act titles and messages, and the code lines as in `../showcase/`. Explain things through animation and the one-line step `tip` only.

**Map (`flow.js`):**
- `PARTY` places 4 slots of 440 x 145. Each slot holds two boxes, as in `../showcase/`: the party box `n-k` (210 wide) and its CCF box `cf-k` (160 wide), joined by a short link. SignalRail (`S`) is on the left with its CCF on its right; A, B and C are on the right with their CCF on their left, so the CCFs face the centre.
- `partyLayout(k)` gives the x offsets. Inside a CCF: Register `rg-k` (party side), Catalogue `cat-k` (interconnection side), Core `co-k`, and the CA `forge-k`: a stamp and a key. `flow.forge()` animates CSR in the slot, then key glows, then stamp presses, then certificate.
- There are no actor pills. The name and logo sit in the middle of the party box; zoomed in, they move to a small header and the wallet shows.
- Paths:
  - `reg-k` and `ccf-k`: party box edge to its own Register or Core.
  - `cc-S`: SignalRail's Core to its Catalogue.
  - `ic-A`, `ic-B`, `ic-C`: interconnection, from the middle of the side of SignalRail's CCF to the middle of the side of each operator's CCF.
  - `d-A`, `d-B`, `d-C`: direct data, from the top edge of SignalRail's box, around the top. Keep them clear of the name.

**Camera:**
- `flow.camera(name)` animates the viewBox between `CAMERAS.all` and one party.
- The SVG gets the class `zoomed`. `.dt` text shows only when zoomed and `.ov` text only in the overview.
- The packet group is scaled by the zoom factor, so it keeps its size on screen.
- Detail text is tiny in viewBox units (about 5.5 to 8.5px), because it is read at about 2.3x zoom.

**Data:**
- Each step has `cam`. A call `t` of `reg` or `ccf` goes to the actor's own CCF; in act 1, `op:"B"` or `op:"C"` picks another operator.
- `t:"sync", from:"X"` pushes a copy of X's API to SignalRail's catalogue over `ic-X`, run in reverse. This follows the OCF docs: copies are made at publish time, and discovery only queries the local catalogue, so don't reintroduce a live search across CCFs.
- `via:"X"` on a token call goes Core S → Catalogue S → interconnection → CCF X, pauses on "X's CCF issues the token", and comes back. The provider's CCF issues the token. Token chips and cargo take the operator's colour (`tokStyle`, from the label "token X").
- Act 2 clicks: 401 · getauth (S) · keys + CA (S) · discover (S, the copies `slz-S-X` / `sl-S-X` glow one by one) · trustedInvokers (S) · 3 tokens (all) · data (all; `chk-X` shows "✓ token checked" or "✗ no token").
- The result panel is hidden in act 1 before click 5 (`publishResultHTML` returns "").
- Act 1 ends with two zoomed-out clicks: B and C onboard and publish on their own CCFs, then the 3 copies (slow, `sync`) fill SignalRail's CCF catalogue.
- Catalogue contents come from `catalogues()` in `views.js`, derived from the finished act-1 calls in `S.logs` (so Previous rebuilds them). In act 2 all of them are filled. Zoomed out, each CCF box shows catalogue slots (`sl-k-X`): one per operator CCF, three in SignalRail's with a counter `catn-S` (n/3). The result panel under the map names the CCF whose catalogue it shows.

**Zoomed out vs zoomed in:**
- Zoomed out, each party box shows only its logo (`PARTY[k].icon` and `.color`) and name, and each CCF box shows only the OCF logo and "CCF".
- Zoomed out, `flow.lit()` lights the whole `cf-k` box instead of the hidden small boxes.

**Testing:** a hidden browser pane pauses `requestAnimationFrame`. To test there, replace it with a `setTimeout` shim in the page console only, never in the files.

## Files and responsibilities

| File | Owns | Never put here |
|---|---|---|
| `js/data.js` | all content: `ACT`, `ROUTE`, `OPERATORS`, `CATALOG`, `ACTS` (steps and calls), `ARCH`, `HELP`, `LINKS` | DOM code |
| `js/icons.js` | SVG fragments: `LOGOS`, `WIRE`, `CHIPS`; helpers `logoSVG`, `wireSVG` | colours |
| `js/state.js` | `S` (mutable state), `UI` (DOM handles), `esc`, `wait`, `plural` | logic |
| `js/views.js` | `render()` and HTML builders for the head, code, lanes, results and "Your turn" | animation |
| `js/intro.js` | act 0 SVG (`introSVG`) and `renderIntro` | |
| `js/flow.js` | `flow` object: `build()` SVG, `setActor`, wallets, `play(call)`, `local(call)`, `cancel()` | content text that belongs in data |
| `js/app.js` | `runStep`, `prevStep` (via `applyInstant`), `resetAct`, `switchAct`, keyboard, boot | |
| `styles/tokens.css` | every colour and font, as custom properties | |
| `styles/base.css`, `styles/flow.css` | layout and components, using `var(--token)` only | raw hex or rgb values |

The scripts are classic `<script>` tags that share globals, loaded in this order: data, icons, state, views, intro, flow, app. Keep that order. Don't switch to ES modules: the page must open by double-clicking (`file://`), which blocks modules.

## How a click works

`app.js runStep()` takes `ACTS[S.cur].steps[S.prog[cur]]`. For each call, it pushes a log entry with the state `running`, then awaits `flow.local(c)` or `flow.play(c)`, marks the call `done` or `failed`, and runs `countHit` and `render()`. After the last call, it sets `S.results[cur] = step.result`.

**Previous** is not an undo. `applyInstant(n)` rebuilds the act from scratch, with no animation, as if steps 1 to n had run. Any new state you add must therefore be derivable from the steps, the same way wallets, logs and results are.

## Recipes

**Add or split a click (acts 1 and 2):** edit the `steps` array in `data.js`. The call fields are documented at the top of that file.
- `t` is one of `reg`, `ccf` or `op`, and picks the path and box.
- `out` and `back` set the cargo icon: `cert`, `csr`, `key` or `tok`.
- `give` lists chip ids from `CHIPS`.
- `sign: true` plays the CA stamp animation (`flow.forge`).
- `svc` names an `ARCH` key, so the call lights up in "Your turn".
- `lines` are 1-based line numbers in `code`. Add comment lines to `code` when one SDK call covers two clicks.

Keep act 1 aligned with the Postman collection: click 2 is 03 getauth, click 3 is 04 onboard_provider, click 4 is 05 publish_api.

**New wallet item:** add an entry to `CHIPS` (`k` is a `WIRE` icon key), then reference it from `give` or `use`. The wallet shows 2 chips per row, so keep it to 8 or fewer chips per wallet. The Operator A wallet fits about 6.

**New operator or catalogue entry:** `OPERATORS` (coverage per segment, values 0 to 3) and `CATALOG` (`color` is a `--b*` token, `icon` is a `LOGOS` key). A 4th operator also needs a box and a path in `flow.build()`. `flow.play` reads the operator letter from `operator-x` in the call's path.

**Re-colour:** edit only `styles/tokens.css`. Transparent glows use `color-mix(in srgb, var(--x) N%, transparent)`, so they follow the token.

**Move a box in the map:** everything is in `flow.build()`, in viewBox coordinates (1100 x 515). Move a slot with `PARTY[k].ox/oy`; paths, cameras and `walletOrigin` follow it.

**Change act 0:** in `intro.js`, `data-beat="n"` appears at beat n and `data-until="n"` disappears at beat n. Update `IDEA_BEATS` in `data.js` if the number of beats changes.

**"Your turn" cards and links:** `HELP` and `LINKS` in `data.js`. Replace the help cards with real open issues before each talk.

## Rules

- Keep the visual design: Geist fonts, the OpenCAPIF logo palette, a soft grey ground (no plain white), and v2/v3 sizes. Change colours only through tokens.
- Keep on-screen text short. Presenters complained about crowded boxes. Every label is a few words.
- Operator A appears only on the provider side (right). The invoker (SignalRail) is on the left.
- In act 1, Operator A talks only to OpenCAPIF: there is no traffic in the "Operator APIs" lane.
- Mock brands only. Never use real company names or logos.

## Verify after every change

1. Syntax check: run `node --check` on each file in `js/`.
2. Token check: every `var(--x)` used in `styles/` and `js/` must be defined in `tokens.css`, and `base.css`, `flow.css` and `js/` must contain no raw `#hex` colours.
3. Run it **over HTTP** (`python -m http.server 8765 --directory showcase`, or the `showcase` entry in `.claude/launch.json`). The Claude browser pane renders `file://` pages as a single snapshot without the linked CSS and JS.
4. In the console, run each act with "Step by step" unticked. Check `S.prog`, `S.wallets`, `S.results` and `S.hits`, press Previous once, and look for no errors. Then take a screenshot of the request map.
