/* The request map "Where each request goes" (v3).

   Each party has two boxes side by side: its own box (SignalRail, Operator A/B/C) and its CCF
   (CAPIF Core Function) box, linked by a short line. SignalRail (API invoker) is on the left with its
   CCF on its right; the operators (API providers) are on the right with their CCF on their left,
   so all CCFs face the centre.
   - The CCFs are linked by interconnection (black dashed, centre, meeting each CCF at its middle).
     As in OCF Release 5, a published API is copied to the interconnected CCF right after publishing,
     so discovery only searches SignalRail's own CCF. Tokens come from the provider's CCF, relayed.
   - Data calls go direct, around the top, never through a CCF (CAPIF is not a gateway).
   - The camera zooms on one party by animating the SVG viewBox.
       zoomed out ("ov"): logo + name, and the CCF box with the OpenCAPIF logo
       zoomed in  ("dt"): the wallet, and inside the CCF: Register, Catalogue, Core and the CA
                          (a stamp and its key: CSR + key + stamp -> certificate)
     The packet keeps its size on screen.

   Coordinates are in the overview viewBox (1100 x 515). Each party uses a 440 x 145 slot. */

// Who runs the code in each act: Operator A publishes (act 1), SignalRail consumes (act 2).
const ACTOR = ["A", "S"];
// Names shown inside a CCF core while it serves a call.
const SERVICE_NAMES = { provider: "Provider management", publish: "Publish service", invoker: "Invoker management", discover: "Discover service", security: "Security service" };

const VIEW = [0, 0, 1100, 515];
// icon: a key of LOGOS (icons.js); color: a token from tokens.css
const PARTY = {
  S: { ox: 20,  oy: 198, name: "SignalRail", icon: "phone", color: "--accent", wallet: "KEPT IN THE APP" },
  A: { ox: 640, oy: 36,  name: "Operator A", icon: "azur",   color: "--b1", wallet: "KEPT AT OPERATOR A" },
  B: { ox: 640, oy: 198, name: "Operator B", icon: "alps",   color: "--b2" },
  C: { ox: 640, oy: 360, name: "Operator C", icon: "bridge", color: "--b3" }
};
const OCF_LOGO = "assets/opencapif-logo.png";
// a rubber stamp, drawn in a 24 x 24 box
const STAMP = '<circle cx="12" cy="5" r="3.2"/><rect x="10.2" y="7.5" width="3.6" height="6" rx="1"/><rect x="5" y="13.5" width="14" height="4.5" rx="1.2"/><rect x="4" y="19.5" width="16" height="1.6" rx=".8"/>';
// camera framings: "all" is the overview, a party key zooms on its slot
const CAMERAS = { all: VIEW };
for (const [k, p] of Object.entries(PARTY)) CAMERAS[k] = [p.ox + 220 - 235, p.oy + 72.5 - 110, 470, 220];

// layout of a slot, relative to its top-left corner: party box (210 wide) + CCF box (160 wide), 70 apart
function partyLayout(k) {
  const mir = k === "S";
  const px = mir ? 0 : 230, cx = mir ? 280 : 0;
  return {
    px, cx,
    partyEdge: mir ? 210 : 230,      // party box edge facing its CCF
    faceEdge: mir ? cx + 8 : cx + 152, // Register / Core edge facing the party
    regCol: mir ? cx + 8 : cx + 84,  // Register: the column on the party side
    catCol: mir ? cx + 84 : cx + 8   // Catalogue: the column on the interconnection side
  };
}
const walletOrigin = k => { const p = PARTY[k], L = partyLayout(k); return [p.ox + L.px + 11, p.oy + 50]; };
const KEYS = ["S", "A", "B", "C"];
// where interconnection meets a CCF box: the middle of its side facing the centre
const ccfEdge = k => [k === "S" ? PARTY.S.ox + 440 : PARTY[k].ox, PARTY[k].oy + 72.5];

// a party's logo mark (s x s) at (x, y): the phone for SignalRail, a coloured tile for an operator
function partyMark(p, x, y, s) {
  if (p.icon === "phone") return phoneSVG(x - s * .1, y - s * .45, s * 1.9);
  return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s / 4.5}" style="fill:var(${p.color})"/>
      <svg x="${x + s / 6}" y="${y + s / 6}" width="${s * 2 / 3}" height="${s * 2 / 3}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="color:var(--logo-ink)">${LOGOS[p.icon]}</svg>`;
}

const flow = {
  notes: { A: "", S: "" },     // small status text in the actor's wallet header ("creating keys…")
  animTok: 0,                   // bumped to stop a running animation
  camTok: 0,
  camName: "all",
  vb: VIEW.slice(),
  lastAct: -1,

  q(sel) { return UI.flow.querySelector(sel); },
  zoomedOut() { return this.camName === "all"; },

  // ---------- building ----------
  build() {
    const tx = (cls, x, y, t, id, anchor = "middle") => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}"${id ? ` id="${id}"` : ""}>${t}</text>`;
    const mark = partyMark;

    const party = k => {
      const p = PARTY[k], L = partyLayout(k), X = r => p.ox + r, Y = r => p.oy + r, mid = L.px + 105;
      const wallet = p.wallet ? `<g class="dt"><rect class="wbox" x="${X(L.px + 5)}" y="${Y(36)}" width="200" height="100" rx="6"/>
          ${tx("wt sm", X(L.px + 12), Y(45), p.wallet, "", "start")}${tx("ak", X(L.px + 198), Y(45), "", `${k}-k`, "end")}
          ${tx("wempty sm", X(mid), Y(90), "nothing yet", `w-${k}-empty`)}<g id="w-${k}"></g></g>` : "";
      return `<g class="party ${k === "S" ? "client" : "op"}" id="n-${k}">
        <rect class="frame" x="${X(L.px)}" y="${Y(0)}" width="210" height="145" rx="12"/>
        <g class="ov">${mark(p, X(mid - 62), Y(61), 22)}${tx("nt", X(mid - 34), Y(78), p.name, "", "start")}${tx("vchk", X(mid), Y(112), "", `chk-${k}`)}</g>
        <g class="dt">${mark(p, X(mid - 37), Y(10), 12)}${tx("dh", X(mid - 21), Y(19.5), p.name, "", "start")}</g>
        ${wallet}
      </g>`;
    };

    const ccf = k => {
      const p = PARTY[k], L = partyLayout(k), X = r => p.ox + r, Y = r => p.oy + r, c = L.cx;
      const mini = (id, cls, x, y, w, h, inner) => `<g class="mini ${cls}" id="${id}"><rect x="${X(x)}" y="${Y(y)}" width="${w}" height="${h}" rx="4"/>${inner}</g>`;
      return `<g class="ccf" id="cf-${k}">
        <rect class="ccfbox" x="${X(c)}" y="${Y(0)}" width="160" height="145" rx="12"/>
        <g class="ov"><image href="${OCF_LOGO}" x="${X(c + 16)}" y="${Y(28)}" width="28" height="28"/>${tx("cl", X(c + 50), Y(48), "OpenCAPIF", "", "start")}
          ${["A", "B", "C"].map((o, i) => { const s = 30, x = X(c + 80 - 49 + i * 34), y = Y(68);
            return `<g class="slot-ov" id="sl-${k}-${o}"><rect class="empty" x="${x}" y="${y}" width="${s}" height="${s}" rx="5"/><g class="full">${mark(PARTY[o], x, y, s)}</g></g>`; }).join("")}
          ${tx("ns", X(c + 80), Y(124), "catalogue", `catn-${k}`)}</g>
        <g class="dt">
          <image href="${OCF_LOGO}" x="${X(c + 8)}" y="${Y(8.5)}" width="9" height="9"/>${tx("ch", X(c + 20), Y(15.5), "OpenCAPIF", "", "start")}
          ${mini(`rg-${k}`, "", L.regCol, 26, 68, 22, tx("mt", X(L.regCol + 34), Y(39.5), "Register"))}
          ${mini(`cat-${k}`, "cat", L.catCol, 26, 68, 22, tx("ms", X(L.catCol + 5), Y(34), "Catalogue", "", "start")
            // one small slot per API (A, B, C), filled as interconnection syncs the catalogues
            + ["A", "B", "C"].map((o, i) => { const x = X(L.catCol + 5 + i * 13), y = Y(36.5);
                return `<g class="slot-ov sm" id="slz-${k}-${o}"><rect class="empty" x="${x}" y="${y}" width="10" height="10" rx="2"/><g class="full">${mark(PARTY[o], x, y, 10)}</g></g>`; }).join(""))}
          ${mini(`co-${k}`, "", c + 8, 56, 144, 28, tx("mt", X(c + 80), Y(68), "Core") + tx("ms", X(c + 80), Y(78.5), "", `co-${k}-s`))}
          <!-- the CA: its stamp and its key turn a CSR into a certificate -->
          <g class="forge" id="forge-${k}">
            <g transform="translate(${X(c + 12)},${Y(96)}) scale(.95)"><g class="stamp">${STAMP}</g></g>
            ${tx("ms", X(c + 23.5), Y(132), "CA")}
            <g class="ckey" transform="translate(${X(c + 44)},${Y(108)}) scale(1.1)">${WIRE.key}</g>
            ${tx("ms", X(c + 52), Y(132), "key")}
            ${tx("mt", X(c + 80), Y(118), "→")}
            <rect class="slot" x="${X(c + 96)}" y="${Y(98)}" width="28" height="28" rx="3"/>
            <g class="doc-csr" transform="translate(${X(c + 100)},${Y(101)}) scale(1.5)">${WIRE.csr}</g>
            <g class="doc-cert" transform="translate(${X(c + 100)},${Y(101)}) scale(1.5)">${WIRE.cert}</g>
            ${tx("ms", X(c + 110), Y(132), "", `forge-${k}-t`)}
          </g>
        </g>
      </g>`;
    };

    // paths from a party box to its own CCF: to Register, to Core (straight, across the 70-unit gap)
    const inner = k => {
      const p = PARTY[k], L = partyLayout(k), X = r => p.ox + r, Y = r => p.oy + r;
      return `<path id="reg-${k}" class="edge in reg" d="M${X(L.partyEdge)} ${Y(37)} H${X(L.faceEdge)}"/>
        <path id="ccf-${k}" class="edge in ccf" d="M${X(L.partyEdge)} ${Y(70)} H${X(L.faceEdge)}"/>`;
    };
    // links party <-> own CCF (always shown, like in showcase)
    const link = k => { const p = PARTY[k], L = partyLayout(k), y = p.oy + 72.5;
      return `<path class="edge link" d="M${p.ox + L.partyEdge} ${y} H${p.ox + (k === "S" ? L.cx : L.cx + 160)}"/>`; };
    const S = PARTY.S, midY = k => PARTY[k].oy + 72.5;
    // interconnection: from the middle of the side of SignalRail's CCF to the middle of the side of each operator's CCF
    const ic = k => `<path id="ic-${k}" class="edge ic" d="M${S.ox + 440} ${midY("S")} H550 V${midY(k)} H${PARTY[k].ox}"/>`;
    // catalogue sync: from one CCF to another over the interconnection bus (only visible while a copy travels)
    const ix = (a, b) => { const [x1, y1] = ccfEdge(a), [x2, y2] = ccfEdge(b);
      return `<path id="ix-${a}-${b}" class="edge ic sync" d="M${x1} ${y1} H550 V${y2} H${x2}"/>`; };
    const ixAll = ["A", "B", "C"].flatMap(a => KEYS.filter(b => b !== a).map(b => ix(a, b))).join("");
    // direct data: from the top of SignalRail's box, around the top, into the operator's box
    const data = k => `<path id="d-${k}" class="edge op" d="M${S.ox + 105} ${S.oy} V12 H1092 V${PARTY[k].oy + 72} H${PARTY[k].ox + 440}"/>`;

    return `<div class="fh"><span class="lt"><i class="ldot" style="background:var(--accent)"></i>Where each request goes</span>
      <span class="flegend"><span><i style="background:var(--run)"></i>request</span><span><i style="background:var(--ok)"></i>OK</span><span><i style="background:var(--fail)"></i>refused</span>
        <span class="sep"></span><span>${wireSVG("csr")}CSR</span><span>${wireSVG("cert")}certificate</span><span>${wireSVG("key")}key</span><span>${wireSVG("tok")}token</span>
        <span class="sep"></span><span><i class="icl"></i>interconnection</span></span></div>
      <div class="flowwrap"><svg class="flowsvg" viewBox="${VIEW.join(" ")}" role="img" aria-label="SignalRail and Operators A, B and C, each next to its own OpenCAPIF. The OpenCAPIF instances are interconnected; data calls go directly from the app to the operators.">
        ${["A", "B", "C"].map(ic).join("")}${ixAll}
        <text class="buslbl" transform="translate(540 190) rotate(-90)" text-anchor="middle">interconnection</text>
        ${["S", "A", "B", "C"].map(link).join("")}
        ${["S", "A", "B", "C"].map(k => party(k) + ccf(k)).join("")}
        ${["A", "B", "C"].map(data).join("")}
        <text class="buslbl" id="buslbl" x="580" y="28" text-anchor="middle">direct · not through OpenCAPIF</text>
        ${["S", "A", "B", "C"].map(inner).join("")}
        <path id="cc-S" class="edge in ccf" d="M${S.ox + 398} ${S.oy + 56} V${S.oy + 48}"/>
        <g id="pkt" class="pkt" style="display:none"><g id="pkt-m"><circle r="9"/><g id="pkt-l" transform="translate(0,-24)"><rect rx="6"/><text text-anchor="middle"></text></g>
          <g id="pkt-c" class="cargo" style="display:none"><rect rx="7" height="26"/><g class="cic" transform="translate(8,6)"></g><text y="18"></text></g></g></g>
        <g id="flyers"></g>
      </svg></div>`;
  },

  // ---------- camera ----------
  // where the camera rests after the last step (camEnd: a step whose calls move the camera, see call.cam)
  stepCam() { const a = ACTS[S.cur], n = S.prog[S.cur], s = n > 0 ? a.steps[n - 1] : null; return s ? (s.camEnd || s.cam || "all") : "all"; },
  setVB(v) { this.vb = v; this.q(".flowsvg").setAttribute("viewBox", v.map(n => n.toFixed(1)).join(" ")); },
  camera(name, instant = false) {
    const svg = this.q(".flowsvg"), to = CAMERAS[name] || VIEW;
    svg.classList.toggle("zoomed", name !== "all");
    if (this.camName === name) return Promise.resolve();
    this.camName = name;
    const my = ++this.camTok, from = this.vb.slice();
    if (instant || REDUCE_MOTION) { this.setVB(to); return Promise.resolve(); }
    return new Promise(res => {
      const t0 = performance.now();
      const f = now => {
        if (my !== this.camTok) return res();
        const p = Math.min(1, (now - t0) / 900), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        this.setVB(from.map((v, i) => v + (to[i] - v) * e));
        if (p < 1) requestAnimationFrame(f); else res();
      };
      requestAnimationFrame(f);
    });
  },

  // ---------- static state ----------
  // catalogues, wallets, the data route and the camera, all derived from S
  setActor() {
    const svg = this.q(".flowsvg"); if (!svg) return;
    const publish = S.cur === ACT.PUBLISH;
    // act 1 has no data calls: hide the direct data route
    ["#d-A", "#d-B", "#d-C", "#buslbl"].forEach(s => this.q(s).classList.toggle("hidden", publish));

    // catalogues follow the finished calls: an operator's own API on publish, then the synced copies
    const holds = catalogues();
    for (const k of KEYS) {
      for (const o of ["A", "B", "C"]) { this.fillSlot(`#sl-${k}-${o}`, holds[k].includes(o)); this.fillSlot(`#slz-${k}-${o}`, holds[k].includes(o)); }
      this.q(`#cat-${k}`).classList.toggle("filled", holds[k].length > 0);
      this.countSlots(k);
    }

    this.q("#S-k").textContent = this.notes.S;
    this.q("#A-k").textContent = this.notes.A;
    if (this.lastAct !== S.cur) { this.lastAct = S.cur; this.drawWallet(0); this.drawWallet(1); }
    if (!S.busy) this.camera(this.stepCam(), true);
  },

  // a catalogue slot in the overview: empty (dashed) or holding that operator's logo; pops when it fills
  fillSlot(sel, on) {
    const g = this.q(sel); if (!g || g.classList.contains("on") === on) return;
    g.classList.toggle("on", on);
    if (on && !S.busy) return;               // instant rebuild (Previous, act switch): no pop
    if (on) { g.classList.remove("pop"); void g.getBBox(); g.classList.add("pop"); }
  },

  countSlots(k) { this.q(`#catn-${k}`).textContent = `catalogue · ${UI.flow.querySelectorAll(`[id^='sl-${k}-'].on`).length}/3`; },

  // interconnection syncs the catalogues: the new API (its logo) flies from its CCF to every other CCF at once
  async syncFly(from, my) {
    const layer = this.q("#flyers"), to = KEYS.filter(k => k !== from), src = this.q("#cf-" + from);
    src.classList.add("busy");
    const runs = to.map(k => new Promise(res => {
      const path = this.q(`#ix-${from}-${k}`), L = path.getTotalLength(), g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "flyer"); g.innerHTML = `<g transform="translate(-13,-13)">${partyMark(PARTY[from], 0, 0, 26)}</g>`;
      layer.appendChild(g); path.classList.add("live");
      const t0 = performance.now(), dur = REDUCE_MOTION ? 1 : 1700;
      const f = now => {
        if (my !== this.animTok) { g.remove(); return res(); }
        const p = Math.min(1, (now - t0) / dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const pt = path.getPointAtLength(e * L), s = this.vb[2] / VIEW[2];
        g.setAttribute("transform", `translate(${pt.x},${pt.y}) scale(${s})`);
        if (p < 1) return requestAnimationFrame(f);
        g.remove(); path.classList.remove("live");
        this.fillSlot(`#sl-${k}-${from}`, true); this.fillSlot(`#slz-${k}-${from}`, true); this.countSlots(k);
        this.q("#cf-" + k).classList.add("ok"); setTimeout(() => this.q("#cf-" + k).classList.remove("ok"), 700);
        res();
      };
      requestAnimationFrame(f);
    }));
    await Promise.all(runs);
    src.classList.remove("busy");
    await this.pause(400);
  },

  drawWallet(w, fresh = []) {
    const id = ACTOR[w], g = this.q("#w-" + id); if (!g) return;
    const list = S.wallets[w], [x0, y0] = walletOrigin(id);
    this.q(`#w-${id}-empty`).style.display = list.length ? "none" : "";
    g.innerHTML = list.map((cid, i) => {
      const c = CHIPS[cid], x = x0 + (i % 2) * 96, y = y0 + Math.floor(i / 2) * 21;
      return `<g transform="translate(${x},${y})"><g class="chip${fresh.includes(cid) ? " pop" : ""}" data-id="${cid}"${tokStyle(c.t)}><rect width="92" height="17" rx="4"/><g transform="translate(4,4) scale(.6)">${WIRE[c.k]}</g><text x="16" y="11.5">${c.t}</text></g></g>`;
    }).join("");
  },
  addChips(ids) {
    const w = S.wallets[S.cur], fresh = ids.filter(id => !w.includes(id));
    w.push(...fresh); this.drawWallet(S.cur, fresh);
  },
  useChip(id, on) { const c = this.q(`#w-${ACTOR[S.cur]} .chip[data-id="${id}"]`); if (c) c.classList.toggle("use", on); },
  setNote(who, txt) { this.notes[who] = txt; const k = this.q(`#${who}-k`); if (k) k.textContent = txt; },

  // ---------- packet ----------
  setCargo(cg) {
    const g = this.q("#pkt-c");
    if (!cg) { g.style.display = "none"; return; }
    g.style.display = "";
    const ic = g.querySelector(".cic"), t = g.querySelector("text"), r = g.querySelector("rect");
    ic.innerHTML = WIRE[cg.k] || "";
    g.setAttribute("style", tokStyle(cg.t).replace(/^ style="|"$/g, ""));   // a token takes its operator's colour
    const tx = WIRE[cg.k] ? 28 : 10;
    t.setAttribute("x", tx); t.textContent = cg.t;
    const w = tx + t.getComputedTextLength() + 9;
    r.setAttribute("width", w); g.setAttribute("transform", `translate(${-w / 2},15)`);
  },
  label(txt) {
    const g = this.q("#pkt-l"), t = g.querySelector("text"), r = g.querySelector("rect");
    t.textContent = txt;
    const b = t.getBBox();
    r.setAttribute("x", b.x - 7); r.setAttribute("y", b.y - 4); r.setAttribute("width", b.width + 14); r.setAttribute("height", b.height + 8);
  },
  // move the packet along a path (back = from the end to the start); it is scaled so it keeps its size when zoomed
  travel(path, back, dur, my) {
    const m = this.q("#pkt-m"), L = path.getTotalLength();
    return new Promise(res => {
      const t0 = performance.now();
      const f = now => {
        if (my !== this.animTok) return res();
        const p = REDUCE_MOTION ? 1 : Math.min(1, (now - t0) / dur);
        const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const pt = path.getPointAtLength((back ? 1 - e : e) * L), k = this.vb[2] / VIEW[2];
        m.setAttribute("transform", `translate(${pt.x},${pt.y}) scale(${k})`);
        if (p < 1) requestAnimationFrame(f); else res();
      };
      requestAnimationFrame(f);
    });
  },
  pause(ms) { return new Promise(r => setTimeout(r, REDUCE_MOTION ? Math.max(ms, 400) : ms)); },

  // ---------- one call ----------
  // Which paths a call travels ([selector, reversed]) and which box answers it. "who" is the CCF owner.
  route(c) {
    if (c.t === "op") {        // direct data call, around the top
      const k = (c.p.match(/operator-([abc])/) || ["", "a"])[1].toUpperCase();
      return { legs: [["#d-" + k, false]], node: "#n-" + k, who: k, extra: [] };
    }
    const who = S.cur === ACT.PUBLISH ? (c.op || "A") : "S";
    const legs = [[(c.t === "reg" ? "#reg-" : "#ccf-") + who, false]];
    let node = (c.t === "reg" ? "#rg-" : "#co-") + who, extra = [];
    if (c.svc === "discover" || c.via) { if (!this.zoomedOut()) legs.push(["#cc-S", false]); node = "#cat-S"; extra = ["#co-S"]; }  // core -> own catalogue
    if (c.via) { legs.push(["#ic-" + c.via, false]); node = "#cf-" + c.via; }   // -> that operator's CCF, which issues the token
    return { legs, node, who, extra };
  },

  // the element(s) to light up: zoomed out, anything inside a CCF is shown by the CCF box itself
  lit(sel) {
    if (this.zoomedOut() && /^#(rg|co|cat)-/.test(sel)) return [this.q("#cf-" + sel.split("-")[1])];
    const el = this.q(sel);
    return el.classList.contains("mini") ? [el, el.closest(".ccf")] : [el];
  },

  // the CA at work: CSR in the slot, the key lights up, the stamp presses, a certificate comes out
  async forge(who, my) {
    const f = this.q("#forge-" + who), t = this.q(`#forge-${who}-t`), ok = () => my === this.animTok;
    f.classList.add("s-csr"); t.textContent = "CSR";
    await this.pause(450); if (!ok()) return;
    f.classList.add("s-key");
    await this.pause(350); if (!ok()) return;
    f.classList.add("press");
    await this.pause(380); if (!ok()) return;
    f.classList.remove("press"); f.classList.add("s-cert"); t.textContent = "certificate";
    await this.pause(700); if (!ok()) return;
    f.classList.remove("s-csr", "s-key", "s-cert"); t.textContent = "";
  },

  // request out -> (CA signs) -> answer back -> chips land in the wallet
  async play(c) {
    if (c.t === "sync") return this.syncFly(c.from, this.animTok);   // automatic, not a request: no packet
    const my = this.animTok, r = this.route(c);
    const legs = r.legs.map(([s, rev]) => [this.q(s), rev]), pkt = this.q("#pkt");
    if (!this.q(r.node) || legs.some(([p]) => !p)) return;
    const busy = [...new Set([r.node, ...r.extra].flatMap(s => this.lit(s)))], done = this.lit(r.node);
    const coreS = this.q(`#co-${r.who}-s`);
    if (c.t === "ccf" && coreS) coreS.textContent = SERVICE_NAMES[c.svc] || "";
    if (c.use) this.useChip(c.use, true);
    legs.forEach(([p]) => p.classList.add("live")); busy.forEach(n => n.classList.add("busy"));
    pkt.setAttribute("class", "pkt"); pkt.style.display = ""; this.label(c.m + " " + shortPath(c.p)); this.setCargo(c.out);
    for (const [p, rev] of legs) { await this.travel(p, rev, c.via ? 1000 : 750, my); if (my !== this.animTok) return; }

    if (c.sign) {
      if (coreS) coreS.textContent = "CA signs " + (c.out ? c.out.t : "the CSR");
      await this.forge(r.who, my); if (my !== this.animTok) return;
    } else if (c.svc === "discover") {    // the search finds the 3 copies, one by one (packet hidden so it covers nothing)
      pkt.style.display = "none";
      for (const o of ["A", "B", "C"]) {
        ["#slz-S-", "#sl-S-"].forEach(s => this.q(s + o).classList.add("hit"));
        await this.pause(380); if (my !== this.animTok) return;
      }
    } else if (c.via) {                   // the operator's own CCF issues the token
      this.label(`${PARTY[c.via].name}'s OpenCAPIF issues the token`);
      await this.pause(900); if (my !== this.animTok) return;
    } else {
      await this.pause(150); if (my !== this.animTok) return;
    }
    // a data call: the operator checks the token itself (CAPIF is not a gateway)
    const chk = c.t === "op" ? this.q("#chk-" + r.who) : null;
    if (chk) { chk.textContent = c.fail ? "✗ no token" : "✓ token checked"; chk.setAttribute("class", "vchk on " + (c.fail ? "bad" : "good")); }

    pkt.style.display = "";
    pkt.setAttribute("class", "pkt " + (c.fail ? "bad" : "good")); this.label(c.st + (c.fail ? " refused" : " OK")); this.setCargo(c.back);
    done.forEach(e => e.classList.add(c.fail ? "fail" : "ok"));
    for (const [p, rev] of [...legs].reverse()) { await this.travel(p, !rev, 650, my); if (my !== this.animTok) return; }

    pkt.style.display = "none"; legs.forEach(([p]) => p.classList.remove("live")); busy.forEach(n => n.classList.remove("busy"));
    if (c.give) this.addChips(c.give);
    if (c.use) this.useChip(c.use, false);
    if (coreS) coreS.textContent = "";
    setTimeout(() => done.forEach(e => e.classList.remove("ok", "fail")), 700);
    UI.flow.querySelectorAll(".slot-ov.hit").forEach(e => e.classList.remove("hit"));
    if (chk) setTimeout(() => { if (my === this.animTok) chk.setAttribute("class", "vchk"); }, 2200);
  },

  // a local step (read config, create keys): the party box pulses, then chips land
  async local(c) {
    const my = this.animTok, who = ACTOR[S.cur], n = this.q("#n-" + who);
    n.classList.add("busy"); this.setNote(who, c.m === "READ" ? "reading config…" : "creating keys…");
    await this.pause(900); if (my !== this.animTok) return;
    n.classList.remove("busy"); this.setNote(who, "");
    if (c.give) this.addChips(c.give);
  },

  // stop any animation and clear transient highlights; the camera is re-applied by the next render
  cancel() {
    this.animTok++; this.camTok++; this.camName = null;
    const pkt = this.q("#pkt"); if (pkt) pkt.style.display = "none";
    const fl = this.q("#flyers"); if (fl) fl.innerHTML = "";
    UI.flow.querySelectorAll(".live,.busy,.ok,.fail,.use,.press,.s-csr,.s-key,.s-cert,.hit").forEach(e => e.classList.remove("live", "busy", "ok", "fail", "use", "press", "s-csr", "s-key", "s-cert", "hit"));
    UI.flow.querySelectorAll(".vchk").forEach(e => e.setAttribute("class", "vchk"));
    UI.flow.querySelectorAll("[id^='co-'][id$='-s'],[id^='forge-'][id$='-t']").forEach(s => s.textContent = "");
  }
};

// "token A" -> ` style="--token-fill:var(--b1)"`: each token is drawn in its operator's colour
function tokStyle(label) {
  const m = /^token ([ABC])$/.exec(label || "");
  return m ? ` style="--token-fill:var(${PARTY[m[1]].color})"` : "";
}

// "/api-provider-management/v1/registrations" -> "registrations" (label on the packet)
function shortPath(p) {
  const segs = p.split("?")[0].split("/").filter(s => s && !s.includes("…") && !/^v\d$/.test(s) && !s.includes("."));
  return (segs.pop() || p).replace(/\s+·\s+/, " · ").trim();
}
