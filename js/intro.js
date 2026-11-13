/* Act 0 "The idea": why SignalRail exists, revealed in IDEA_BEATS clicks.
   Beat 1 traveller and question, 2 the answer (coverage strips), 3 where the data comes from, 4 OpenCAPIF.
   An element with data-beat="n" fades in at beat n; data-until="n" fades out at beat n. */

function introSVG() {
  const X = m => 120 + m / ROUTE.total * 860;                      // minutes from Nice -> x on the route
  const starts = ROUTE.segMins.map((m, i) => ROUTE.segMins.slice(0, i).reduce((a, b) => a + b, 0));
  const fills = ["var(--q0)", "var(--q1)", "var(--q2)", "var(--q3)"];
  const strips = OPERATORS.map((o, r) => {
    const y = 236 + r * 26;
    return `<text class="iop" x="108" y="${y + 14}" text-anchor="end">${o.name}</text>` +
      o.q.map((l, i) => `<rect x="${X(starts[i]) + 1}" y="${y}" width="${X(ROUTE.segMins[i]) - 120 - 2}" height="18" rx="3" fill="${fills[l]}"/>`).join("") +
      `<text class="ipct" x="992" y="${y + 14}">${coveragePct(o)}%</text>`;
  }).join("");
  const stations = [["Nice", 0], ["Marseille", 146], ["Lyon", 246], ["Paris", 341]].map(([n, m]) =>
    `<circle class="istation" cx="${X(m)}" cy="216" r="7"/><text class="ist" x="${X(m)}" y="196" text-anchor="middle">${n}</text>`).join("");
  const tower = x => `<path class="itower" d="M${x - 14} 500 L${x} 452 L${x + 14} 500 M${x - 8} 478 H${x + 8}"/><circle class="itowerdot" cx="${x}" cy="448" r="5"/>
    <path class="itower" d="M${x - 14} 440 a18 18 0 0 1 28 0 M${x - 22} 432 a28 28 0 0 1 44 0" />`;
  const legend = [["var(--q3)", "video calls OK"], ["var(--q2)", "audio only"], ["var(--q1)", "messages only"], ["var(--q0)", "no signal"]]
    .map(([c, t], i) => `<rect x="${120 + i * 170}" y="326" width="14" height="10" rx="2" fill="${c}"/><text class="iop" x="${140 + i * 170}" y="336">${t}</text>`).join("");

  return `<svg class="iscene" viewBox="0 0 1100 560" role="img" aria-label="A traveller asks where the signal drops on the train to Paris. SignalRail shows coverage per operator along the route. The data comes from three operators, found and accessed through OpenCAPIF.">
    <!-- beat 1: the traveller and the question -->
    <g class="beat" data-beat="1">
      <circle class="ipers" cx="76" cy="62" r="20"/><path class="ipers" d="M40 136 a36 36 0 0 1 72 0 z"/>
      <path class="ibub" d="M174 32 H560 a16 16 0 0 1 16 16 V112 a16 16 0 0 1 -16 16 H192 L140 150 L164 124 a16 16 0 0 1 -6 -12 V48 a16 16 0 0 1 16 -16 Z"/>
      <text class="ibt" x="182" y="70">I work on the train to Paris.</text>
      <text class="ibt b" x="182" y="104">Where will my video call drop?</text>
      <path class="iarrow" d="M592 80 H640"/><path class="iarrowhead" d="M640 72 L654 80 L640 88 Z"/>
      <rect class="iphone" x="668" y="22" width="70" height="120" rx="13"/><rect class="iscreen" x="676" y="34" width="54" height="94" rx="6"/>
      <rect x="684" y="58" width="38" height="7" rx="2" fill="var(--q3)"/><rect x="684" y="72" width="30" height="7" rx="2" fill="var(--q2)"/><rect x="684" y="86" width="38" height="7" rx="2" fill="var(--q1)"/>
      <text class="nt" x="760" y="76">SignalRail app</text>
      <text class="ns" x="760" y="102">checks the signal along your route</text>
    </g>
    <!-- beat 2: the answer, before you leave -->
    <g class="beat" data-beat="2">
      <text class="ilab" x="40" y="172">THE ANSWER, BEFORE YOU LEAVE</text>
      <line class="iroute" x1="120" y1="216" x2="980" y2="216"/>${stations}
      <g id="i-train" class="itrain"><rect class="itrainb" x="100" y="205" width="40" height="22" rx="8"/><rect class="itrainw" x="108" y="210" width="8" height="7" rx="2"/><rect class="itrainw" x="122" y="210" width="8" height="7" rx="2"/></g>
      ${strips}${legend}
    </g>
    <!-- beat 3: where the data comes from -->
    <g class="beat" data-beat="3">
      <text class="ilab" x="40" y="384">WHERE THE DATA COMES FROM</text>
      ${phoneSVG(60, 420, 80)}
      <text class="iop" x="83" y="524" text-anchor="middle">SignalRail</text>
      <path class="idata" d="M108 460 Q400 462 684 474"/><path class="idata" d="M108 460 Q460 464 824 474"/><path class="idata" d="M108 460 Q520 466 964 474"/>
      ${tower(700)}${tower(840)}${tower(980)}
      <text class="iop" x="700" y="524" text-anchor="middle">Operator A</text><text class="iop" x="840" y="524" text-anchor="middle">Operator B</text><text class="iop" x="980" y="524" text-anchor="middle">Operator C</text>
      <g class="until" data-until="4">
        <circle class="iq" cx="400" cy="462" r="20"/><text class="iqt" x="400" y="471" text-anchor="middle">?</text>
        <text class="icap" x="180" y="420">3 operators, 3 APIs the app has never used.</text>
        <text class="icap" x="180" y="444">How does it find them? Is it allowed to call them?</text>
      </g>
    </g>
    <!-- beat 4: OpenCAPIF answers both questions; the data still goes direct -->
    <g class="beat" data-beat="4">
      <path class="icapl" d="M108 432 C170 420 200 412 250 412"/>
      <rect class="icapif" x="250" y="388" width="300" height="50" rx="12"/>
      <text class="icapift" x="270" y="419">OpenCAPIF</text>
      <text class="icapifs" x="370" y="419">find the APIs · get access</text>
      <text class="iop" x="560" y="456">data goes direct</text>
      <text class="inext" x="550" y="552" text-anchor="middle">Act 1: an operator publishes its API  ·  Act 2: the app consumes it</text>
    </g>
  </svg>`;
}

function renderIntro() {
  const el = UI.intro;
  if (!el.dataset.built) {      // built once, so the CSS fades and the train can transition
    el.innerHTML = `
      <div class="act-head"><div><h1>Why SignalRail?</h1><p class="msg">A traveller wants to know where the signal drops along the trip.</p></div>
        <span class="stepcount" id="i-count"></span></div>
      <section class="panel"><div class="scroll">${introSVG()}</div></section>
      <p class="msg small">Mock data. Operators and coverage are fictional.</p>`;
    el.dataset.built = "1";
  }
  const beat = S.introStep;
  el.querySelectorAll("[data-beat]").forEach(e => e.classList.toggle("on", beat >= +e.dataset.beat));
  el.querySelectorAll("[data-until]").forEach(e => e.classList.toggle("gone", beat >= +e.dataset.until));
  el.querySelector("#i-train").style.transform = beat >= 2 ? "translateX(860px)" : "translateX(0px)";
  el.querySelector("#i-count").textContent = `step ${beat} / ${IDEA_BEATS}`;
  UI.next.disabled = beat >= IDEA_BEATS;
  UI.prev.disabled = beat <= 1;
  UI.next.firstChild.textContent = "Next step";
}
