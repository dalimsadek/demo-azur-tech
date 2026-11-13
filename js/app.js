/* Controller: Next / Previous / Reset, tab switching, keyboard, and boot.
   Keys: → or Space next, ← or Backspace previous, 0-3 jump to an act. */

// credit the services a call touched, for "Your turn"
function countHit(c) {
  if (!c.svc) return;
  S.hits[c.svc] = (S.hits[c.svc] || 0) + 1;
  if (c.t === "ccf" || (c.t === "own" && c.svc !== "register")) S.hits.gateway = (S.hits.gateway || 0) + 1;
  if (c.svc === "provider" || c.svc === "invoker") S.hits.vault = (S.hits.vault || 0) + 1;
  if (c.t !== "op") S.hits.db = (S.hits.db || 0) + 1;
}
function recountHits() {
  S.hits = {};
  S.logs.flat().forEach(c => { if (c.state !== "running") countHit(c); });
}

function stopRunning() {
  S.token++; clearTimeout(S.timer); S.busy = false; flow.cancel();
}

// run the next step of the current act, animating each call in turn
async function runStep() {
  const cur = S.cur;
  if (cur === ACT.IDEA) { if (S.introStep < IDEA_BEATS) { S.introStep++; render(); } return; }
  if (S.busy || cur === ACT.TURN) return;
  const a = ACTS[cur], idx = S.prog[cur]; if (idx >= a.steps.length) return;
  S.busy = true; const my = ++S.token;
  const step = a.steps[idx];
  S.prog[cur] = idx + 1; render();
  await flow.camera(step.cam || "all"); if (my !== S.token) return;     // zoom in / out first
  for (const c of step.calls) {
    if (c.cam) { await flow.camera(c.cam); if (my !== S.token) return; }   // a call can move the camera (see step.camEnd)
    const entry = { ...c, state: "running" }; S.logs[cur].push(entry); render();
    if (c.local) await flow.local(c); else await flow.play(c);
    if (my !== S.token) return;
    entry.state = c.fail ? "failed" : "done";
    countHit(c);
    render(); await wait(180); if (my !== S.token) return;
  }
  if (step.result) S.results[cur] = step.result;
  S.busy = false; render();
  // "Step by step" unticked: keep going on its own
  if (!UI.stepMode.checked && S.prog[cur] < a.steps.length) { await wait(500); if (my === S.token) runStep(); }
}

// rebuild the current act as if its first n steps had just run, without animation
function applyInstant(n) {
  const cur = S.cur, a = ACTS[cur];
  S.prog[cur] = 0; S.logs[cur] = []; S.results[cur] = ""; S.wallets[cur] = []; flow.notes[ACTOR[cur]] = "";
  for (let i = 0; i < n; i++) {
    const s = a.steps[i];
    for (const c of s.calls) {
      S.logs[cur].push({ ...c, state: c.fail ? "failed" : "done" });
      if (c.give) c.give.forEach(g => { if (!S.wallets[cur].includes(g)) S.wallets[cur].push(g); });
    }
    if (s.result) S.results[cur] = s.result;
    S.prog[cur] = i + 1;
  }
  recountHits();
  flow.lastAct = -1;          // force the wallets to redraw
}

function prevStep() {
  const cur = S.cur;
  if (cur === ACT.IDEA) { if (S.introStep > 1) { S.introStep--; render(); } return; }
  if (cur === ACT.TURN || S.prog[cur] === 0) return;
  stopRunning();
  applyInstant(S.prog[cur] - 1);
  render();
}

function resetAct() {
  if (S.cur === ACT.IDEA) { S.introStep = 1; render(); return; }
  stopRunning();
  if (S.cur !== ACT.TURN) applyInstant(0);
  else recountHits();
  render();
}

function switchAct(id) {
  flow.cancel();
  if (S.busy) {                // drop the half-finished call of the act we leave
    stopRunning();
    S.logs[S.cur] = S.logs[S.cur].filter(c => c.state !== "running");
  }
  S.cur = id; render();
}

// ---------- wiring ----------
document.querySelectorAll(".act").forEach(b => b.onclick = () => switchAct(+b.dataset.act));
UI.next.onclick = runStep;
UI.prev.onclick = prevStep;
UI.reset.onclick = resetAct;
UI.stepMode.onchange = render;
document.addEventListener("keydown", e => {
  if (e.target.closest("input,textarea")) return;
  if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); runStep(); }
  if (e.key === "ArrowLeft" || e.key === "Backspace") { e.preventDefault(); prevStep(); }
  const jump = { "0": ACT.IDEA, "1": ACT.PUBLISH, "2": ACT.CONSUME, "3": ACT.TURN }[e.key];
  if (jump !== undefined) switchAct(jump);
});

// ---------- boot ----------
UI.flow.innerHTML = flow.build();
render();
