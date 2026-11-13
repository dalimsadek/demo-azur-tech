/* Shared state, DOM handles and tiny helpers. Every script after this one reads S and UI. */

// Per-act arrays are indexed by ACT.PUBLISH (0) and ACT.CONSUME (1).
const S = {
  cur: FIRST_ACT,        // act on screen
  introStep: 1,          // act 0 beat, 1..IDEA_BEATS
  prog: [0, 0],          // steps done per act
  logs: [[], []],        // calls shown in the network log, each with a state: running | done | failed
  results: ["", ""],     // what the result panel shows (see step.result in data.js)
  wallets: [[], []],     // chips held: [0] Operator A, [1] SignalRail
  hits: {},              // service key -> number of calls, for "Your turn"
  busy: false,           // a step is animating
  token: 0,              // bumped to cancel a running step
  timer: null
};

const UI = {
  head: document.getElementById("head"),
  stage: document.getElementById("stage"),
  flow: document.getElementById("flow"),
  result: document.getElementById("result"),
  turn: document.getElementById("turn"),
  intro: document.getElementById("intro"),
  ctrl: document.getElementById("ctrl"),
  next: document.getElementById("next"),
  prev: document.getElementById("prev"),
  reset: document.getElementById("reset"),
  stepMode: document.getElementById("stepMode")
};

const REDUCE_MOTION = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const wait = ms => new Promise(r => { S.timer = setTimeout(r, ms); });
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
