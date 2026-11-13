/* Views: turn state (S) into HTML for the header, code panel, network log, result panel and "Your turn".
   render() is the single entry point; call it after any change to S. */

function render() {
  const cur = S.cur, isTurn = cur === ACT.TURN, isIdea = cur === ACT.IDEA, other = isTurn || isIdea;
  document.querySelectorAll(".act").forEach(b => b.setAttribute("aria-selected", +b.dataset.act === cur));
  UI.ctrl.style.visibility = isTurn ? "hidden" : "visible";
  UI.head.hidden = UI.stage.hidden = UI.flow.hidden = UI.result.hidden = other;
  UI.turn.hidden = !isTurn;
  UI.intro.hidden = !isIdea;
  if (isIdea) return renderIntro();
  if (isTurn) return renderTurn();
  renderAct(ACTS[cur], cur);
}

// ---------- acts 1 and 2 ----------
function renderAct(a, cur) {
  const done = S.prog[cur], n = a.steps.length;
  const curStep = done > 0 ? a.steps[done - 1] : null;
  const ranLines = new Set(a.steps.slice(0, Math.max(0, done - 1)).flatMap(s => s.lines));

  // the bubble animates only when the step changes, not on every re-render during the step
  const tipKey = cur + ":" + done, fresh = tipKey !== renderAct.lastTip;
  renderAct.lastTip = tipKey;
  const tip = curStep && curStep.tip ? `<p class="tip${fresh ? " in" : ""}" role="status">${curStep.tip}</p>` : "";
  UI.head.innerHTML = `
    <div><h1>${a.title}</h1><p class="msg">${a.msg}</p></div>
    ${tip}<span class="stepcount">step ${done} / ${n}</span>`;

  UI.stage.innerHTML = `
    <section class="panel" aria-label="Code">
      <div class="ph"><span>Code</span><span class="file">${a.file}</span></div>
      <div class="code${curStep ? " focus" : ""}"><pre>${a.code.map((l, i) => {
        const no = i + 1, c = curStep && curStep.lines.includes(no) ? " cur" : (ranLines.has(no) ? " ran" : "");
        return `<div class="ln${c}"><span class="n">${no}</span><span>${highlight(l)}</span></div>`;
      }).join("")}</pre></div>
      <div class="sdknote">Sketch based on the OpenCAPIF Python SDK. Method names will match the final demo code.</div>
    </section>
    <div class="lanes">
      ${laneHTML("capif", "OpenCAPIF", "Sign-up, certificates, discovery, tokens",
        S.logs[cur].filter(c => c.t !== "op" && c.t !== "sync"), `Press <b>Next step</b> to run the highlighted code.`)}
      ${laneHTML("ops", "Operator APIs", "The real data, called directly",
        S.logs[cur].filter(c => c.t === "op"),
        cur === ACT.PUBLISH ? `No traffic here. Publishing only talks to OpenCAPIF.` : `No calls to operators yet.`)}
    </div>`;

  // act 1 shows the catalogue panel only from click 5 (B and C publish) on
  const html = cur === ACT.PUBLISH ? publishResultHTML() : consumeResultHTML();
  UI.result.style.display = html ? "" : "none";
  UI.result.innerHTML = html;
  flow.setActor();

  UI.next.disabled = S.busy || done >= n;
  UI.prev.disabled = done === 0;
  UI.next.firstChild.textContent = UI.stepMode.checked ? "Next step" : (done > 0 && done < n ? "Continue" : "Run act");
  document.querySelectorAll(".log").forEach(l => l.scrollTop = l.scrollHeight);
}

// tiny Python highlighter: strings, a few keywords, method calls, comments
function highlight(line) {
  let rest = line, com = "";
  const hash = line.indexOf("#");
  if (hash >= 0 && line.slice(0, hash).split('"').length % 2 === 1) { rest = line.slice(0, hash); com = line.slice(hash); }
  let h = esc(rest)
    .replace(/(&quot;|")([^"]*)(")/g, '<span class="tk-str">"$2"</span>')
    .replace(/\b(from|import|for|in)\b/g, '<span class="tk-kw">$1</span>')
    .replace(/\.([a-z_]+)\(/g, '.<span class="tk-fn">$1</span>(');
  if (com) h += '<span class="tk-com">' + esc(com) + '</span>';
  return h || " ";
}

function laneHTML(kind, title, sub, calls, emptyMsg) {
  const n = calls.filter(c => !c.local).length;
  return `<section class="panel lane ${kind}" aria-label="${title} calls">
    <div class="lh"><span class="lt"><i class="ldot"></i>${title}</span><span class="file">${plural(n, "call")}</span></div>
    <p class="ls">${sub}</p>
    <ul class="log">${calls.length ? calls.map(callHTML).join("") : `<li class="empty">${emptyMsg}</li>`}</ul>
  </section>`;
}

function callHTML(c) {
  const st = c.state;
  const icon = c.local ? "·" : st === "done" ? "✓" : st === "failed" ? "✕" : "";
  const where = c.local ? `<span class="tag local">local</span>` : "";
  const auth = c.auth && c.auth !== "none" ? `<span class="tag auth">${c.auth}</span>` : "";
  const note = c.note && st !== "running" ? `<span>${c.note}</span>` : "";
  return `<li class="call ${c.local ? "local" : st}">
    <span class="si">${icon}</span>
    <span class="req"><span class="m m-${c.m}">${c.m}</span>${esc(c.p)}</span>
    <span class="code-st">${c.local ? "" : (st === "running" ? "…" : c.st)}</span>
    <span class="meta">${where}${auth}${note}</span>
  </li>`;
}

// ---------- result panel ----------
function apiCard(c, { isNew = false, dim = false, flag = "" } = {}) {
  return `<article class="ac${isNew ? " new" : ""}${dim ? " dim" : ""}">
    ${flag ? `<span class="ac-flag">${flag}</span>` : ""}
    <div class="ac-top">
      <span class="logo" style="background:var(${c.color})">${logoSVG(c.icon)}</span>
      <div class="ac-id"><b>${c.api}</b><span>${c.prov}</span></div>
    </div>
  </article>`;
}

function catalogHTML(title, query, cards) {
  const shown = cards.filter(x => !x.opts.dim).length;
  return `<div class="cathead"><h2>${title}</h2><div class="catstats"><b>${shown}</b> API${shown === 1 ? "" : "s"}</div></div>
    ${query ? `<div class="query">${query}</div>` : ""}
    <div class="cards">${cards.map(x => apiCard(x.c, x.opts)).join("")}</div>`;
}

// Which APIs (A, B, C) each OpenCAPIF catalogue holds, derived from the finished act-1 calls (so Previous
// rebuilds it): an operator's own API once it publishes, and every other API once interconnection synced it.
// In act 2 everything has happened already.
function catalogues() {
  const all = ["A", "B", "C"], holds = { S: [], A: [], B: [], C: [] };
  if (S.cur !== ACT.PUBLISH) { for (const k in holds) holds[k] = all.slice(); return holds; }
  const own = {}, synced = {};
  for (const c of S.logs[ACT.PUBLISH]) {
    if (c.state !== "done") continue;
    if (c.svc === "publish") own[c.op || "A"] = true;
    if (c.t === "sync") synced[c.from] = true;
  }
  for (const k in holds) holds[k] = all.filter(o => (o === k && own[o]) || synced[o]);
  return holds;
}

// act 1, from click 5: SignalRail's OpenCAPIF catalogue (its copies of the operators' APIs)
function publishResultHTML() {
  if (S.prog[ACT.PUBLISH] < 5) return "";
  const has = catalogues().S;
  return catalogHTML("SignalRail's OpenCAPIF catalogue", "", CATALOG.filter(c => c.api === "rail-coverage")
    .map(c => ({ c, opts: { dim: !has.includes(c.id), isNew: has.includes(c.id), flag: has.includes(c.id) ? "Synced" : "" } })));
}

// act 2: nothing -> 401 -> discovered APIs -> coverage strips
function consumeResultHTML() {
  const r = S.results[ACT.CONSUME];
  if (!r) return `<h2>Result</h2><p class="msg" style="margin:0">Nothing yet. The first step calls Operator A without going through CAPIF.</p>`;
  if (r === "denied") return `<h2>Result</h2><div class="banner fail"><span class="big">401</span><span>Operator A refused the call. The app has no identity and no token.</span></div>`;
  if (r === "discovered") {
    const cards = CATALOG.map(c => { const hit = c.api === "rail-coverage"; return { c, opts: { dim: !hit, isNew: hit, flag: hit ? "Found" : "" } }; });
    return catalogHTML("Discovered in SignalRail's OpenCAPIF", `search: <b>api-name = rail-coverage</b>`, cards);
  }
  return `<h2>Coverage along Nice → Paris</h2><div class="scroll"><div class="cov">
      <div></div><div class="covhead"><span>Nice 07:02</span><span>Marseille</span><span>Lyon</span><span>Paris 12:43</span></div><div></div>
      ${OPERATORS.map(o => `<span class="nm">${o.name}</span><div class="strip">${o.q.map((l, i) => `<span class="seg l${l}" style="flex:${ROUTE.segMins[i]}"></span>`).join("")}</div><span class="pct">${coveragePct(o)}%</span>`).join("")}
    </div></div><p class="msg small" style="margin-top:8px">Share of the trip good enough for video calls. Mock data.</p>`;
}

// ---------- act 3: your turn ----------
function renderTurn() {
  const a = ACTS[ACT.TURN], anyHit = Object.keys(S.hits).length > 0;
  UI.turn.innerHTML = `
    <div class="act-head"><div><h1>${a.title}</h1><p class="msg">${a.msg}</p></div></div>
    <section class="result">
      <h2>What answered each call ${anyHit ? "" : `<span class="hint">(run acts 1 and 2 to light this up)</span>`}</h2>
      ${ARCH.map(L => `<div class="layer">${L.layer}</div><div class="arch">${L.items.map(s => {
        const n = S.hits[s.k] || 0;
        return `<div class="svc${n ? " hit" : ""}"><div class="top"><b>${s.name}</b><span class="cnt">${plural(n, "call")}</span></div><span>${s.d}</span><code>${s.c}</code></div>`;
      }).join("")}</div>`).join("")}
    </section>
    <section>
      <h2 class="big">Where you can help</h2>
      <div class="help">${HELP.map(h => `<div class="hc"><span class="lvl">${h.lvl}</span><h3>${h.title}</h3><p>${h.text}</p></div>`).join("")}</div>
      <p class="editnote">Replace these four cards with your current open issues before the talk.</p>
    </section>
    <section class="result">
      <h2>Get started</h2>
      <div class="links">${LINKS.map(l => `<div><span>${l.label}</span>${l.href
        ? `<a href="${l.href}" target="_blank" rel="noopener"><code>${l.text}</code></a>` : `<code>${l.text}</code>`}</div>`).join("")}</div>
    </section>`;
}
