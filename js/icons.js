/* Icon artwork as SVG fragments. No colours here: strokes use currentColor or classes from flow.css. */

// Catalogue logos, drawn in a 24x24 box. Every mark is a fictional brand, not a real company.
const LOGOS = {
  // Operator A, from the Riviera: sun over the sea
  azur: '<circle cx="16.5" cy="7.5" r="3.2"/><path d="M2.5 14c2.3-2 4.6-2 6.9 0s4.6 2 6.9 0 4.6-2 5.2-.5"/><path d="M2.5 19c2.3-2 4.6-2 6.9 0s4.6 2 6.9 0 4.6-2 5.2-.5"/>',
  // Operator B, from the Alps: snowy peaks
  alps: '<path d="M1.5 19.5 L8.5 7 L13 14 L16 9.5 L22.5 19.5 Z"/><path d="M6.6 10.4 L8.5 7 L10.5 10.2 L8.5 9.2 Z" fill="currentColor"/>',
  // Operator C, from Paris: bridge arches over the river
  bridge: '<path d="M1.5 9.5 H22.5"/><path d="M3 9.5 V19 M21 9.5 V19"/><path d="M3 19 C3 13 12 13 12 19 C12 13 21 13 21 19"/><path d="M8 9.5 V14.2 M16 9.5 V14.2"/>',
  // SignalRail: signal bars
  signal: '<path d="M5 19v-2"/><path d="M10 19v-6"/><path d="M15 19v-10"/><path d="M20 19v-14"/>',
  qos: '<path d="M4 16.5a8 8 0 1 1 16 0"/><path d="M12 16.5l4.2-5"/><circle cx="12" cy="16.5" r="1.4" fill="currentColor" stroke="none"/>',
  wx: '<path d="M7 17.5h10a3.8 3.8 0 0 0 .3-7.6A5.8 5.8 0 0 0 6.2 11 3.3 3.3 0 0 0 7 17.5z"/><path d="M12.5 13l-1.8 3h2.6l-1.8 3"/>'
};

// The SignalRail app, as in act 0: a phone with three coverage bars. Drawn in a 70 x 120 box.
const PHONE = '<rect class="iphone" x="2" y="2" width="66" height="116" rx="13"/><rect class="iscreen" x="10" y="12" width="50" height="96" rx="6"/>'
  + '<rect x="18" y="38" width="34" height="8" rx="2" fill="var(--q3)"/><rect x="18" y="54" width="26" height="8" rx="2" fill="var(--q2)"/><rect x="18" y="70" width="34" height="8" rx="2" fill="var(--q1)"/>';
// the phone at (x, y), h units tall
const phoneSVG = (x, y, h) => `<svg x="${x}" y="${y}" width="${h * 70 / 120}" height="${h}" viewBox="0 0 70 120">${PHONE}</svg>`;

// What travels on the wire, drawn in a 14x14 box: signed certificate, unsigned CSR, private key, access token
const WIRE = {
  cert: '<rect x="1" y="0" width="11" height="13" rx="2" class="ic-doc"/><path d="M3.5 4h6M3.5 6.5h4" class="ic-ln"/><circle cx="10.5" cy="11" r="3.2" class="ic-seal"/>',
  csr:  '<rect x="1" y="0" width="11" height="13" rx="2" class="ic-csr"/><path d="M3.5 4h6M3.5 6.5h4" class="ic-ln"/>',
  key:  '<circle cx="4.5" cy="6.5" r="3.2" class="ic-k"/><path d="M7.7 6.5h6M11.7 6.5v2.6M13.7 6.5v2" class="ic-kl"/>',
  tok:  '<rect x="0.5" y="2" width="13" height="9" rx="2" class="ic-tok"/><path d="M5 2v9" class="ic-dash"/>'
};

// Chips that can sit in a wallet. Calls in js/data.js refer to these ids with give / use.
const CHIPS = {
  ca:    { k: "cert", t: "CA root" },
  keys3: { k: "key",  t: "3 keys" },
  key1:  { k: "key",  t: "key" },
  AEF:   { k: "cert", t: "AEF cert" },
  APF:   { k: "cert", t: "APF cert" },
  AMF:   { k: "cert", t: "AMF cert" },
  INV:   { k: "cert", t: "cert" },
  tA:    { k: "tok",  t: "token A" },
  tB:    { k: "tok",  t: "token B" },
  tC:    { k: "tok",  t: "token C" }
};

const logoSVG = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LOGOS[name]}</svg>`;
const wireSVG = k => `<svg width="15" height="14" viewBox="-1 -1 16 15" aria-hidden="true">${WIRE[k]}</svg>`;
