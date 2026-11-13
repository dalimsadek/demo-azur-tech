/* Content of the demo: the acts, the code each act shows and the calls each click makes.
   To change the story, edit this file. The other scripts only draw what is described here.
   All data is mock: operators, coverage and logos are fictional. */

// Act ids. The tab buttons in index.html use the same numbers in data-act.
const ACT = { PUBLISH: 0, CONSUME: 1, TURN: 2, IDEA: 3 };
const FIRST_ACT = ACT.IDEA;
const IDEA_BEATS = 4;             // act 0 reveals its scene in this many clicks (see js/intro.js)

// ---------- coverage along Nice -> Paris ----------
// minutes per route segment; quality per segment: 3 video calls, 2 audio, 1 messages, 0 no signal
const ROUTE = { segMins: [27, 25, 52, 42, 15, 20, 30, 35, 45, 50], total: 341 };
const OPERATORS = [
  { id: "A", name: "Operator A", q: [3, 1, 3, 3, 3, 2, 3, 3, 1, 3] },
  { id: "B", name: "Operator B", q: [3, 2, 2, 3, 3, 3, 2, 3, 0, 3] },
  { id: "C", name: "Operator C", q: [2, 3, 3, 2, 3, 3, 3, 2, 2, 3] }
];
// share of the trip good enough for video calls
const coveragePct = o => Math.round(o.q.reduce((a, l, i) => a + (l === 3 ? ROUTE.segMins[i] : 0), 0) / ROUTE.total * 100);

// ---------- sandbox catalogue ----------
// color: a --b* token from tokens.css; icon: a key of LOGOS in js/icons.js
// rail-coverage cards (id A, B, C) follow what each OpenCAPIF holds (catalogues() in views.js); the others are sandbox extras
const CATALOG = [
  { id: "A", api: "rail-coverage",  prov: "Operator A",     color: "--b1", icon: "azur" },
  { id: "B", api: "rail-coverage",  prov: "Operator B",     color: "--b2", icon: "alps" },
  { id: "C", api: "rail-coverage",  prov: "Operator C",     color: "--b3", icon: "bridge" },
  { id: "R", api: "qos-on-demand",  prov: "Research lab",   color: "--b4", icon: "qos" },
  { id: "I", api: "weather-alerts", prov: "Innovation lab", color: "--b5", icon: "wx" }
];

/* ---------- acts ----------
   An act: { title, msg, file, code: [lines], steps: [step] }
   A step (one click on "Next step"):
     lines   code lines to highlight, 1-based
     calls   what happens, in order
     result  what the result panel shows afterwards: "published" | "published3" | "denied" | "discovered" | "coverage"
             (in act 1 the catalogues themselves follow the finished calls, see catalogues() in views.js)
     tip     one short sentence shown in the bubble next to the step counter
     cam     where the map camera goes for this step: "all" (overview), "S" (SignalRail), "A" | "B" | "C"
   A call:
     local:true      runs on the actor's machine, no network (m: "READ" or "OPENSSL")
     t               who answers: "reg" (Register) or "ccf" (Core) of the actor's own OpenCAPIF,
                     "op" (an operator API, called directly; the path names it),
                     or "sync" (interconnection: the OpenCAPIF in `from` syncs its new API to every other OpenCAPIF (automatic, not shown in the log))
     op              act 1 only: which operator's OpenCAPIF ("A" by default; "B", "C" for the "same steps" click)
     via             on a token call: SignalRail's OpenCAPIF gets it from that operator's OpenCAPIF ("A" | "B" | "C")
   Per the OCF interconnection docs, copies are pushed at publish time and discovery only searches the
   local catalogue; the token comes from the provider's OpenCAPIF, relayed by the invoker's OpenCAPIF.
     m, p            HTTP method and path shown in the log
     auth, st, note  auth tag, status code, short note under the call
     svc             service credited in "Your turn" (a key of ARCH below)
     out, back       what travels with the request / the answer: { k: "cert"|"csr"|"key"|"tok", t: "label" }
     give            chips added to the actor's wallet (keys of CHIPS in js/icons.js)
     use             chip highlighted while the call runs
     sign            the CA seal signs the CSR on arrival
     verify          the operator shows "token checked"
     fail            the call is refused (red, 401)                                        */
const ACTS = [];

ACTS[ACT.PUBLISH] = {
  title: "Become an API provider",
  msg: "Operator A exposes its rail-coverage API through a 3GPP-standard catalogue.",
  file: "operator_a/publish.py",
  code: [
    'from opencapif_sdk import capif_provider_connector',
    '',
    'provider = capif_provider_connector(config_file="operator_a.json")',
    '',
    '# 1. log in: token + CA root',
    '# 2. onboard: 3 keys, CAPIF signs 3 certificates',
    'provider.onboard_provider()',
    '',
    '# Publish the API description (OpenAPI: rail_coverage.yaml)',
    'provider.publish_services()'
  ],
  steps: [
    { cam: "A", lines: [3], tip: "Zoom on Operator A: it runs its own OpenCAPIF.", calls: [
      { local: true, m: "READ", p: "operator_a.json  →  CAPIF host, user, API description", note: "no network call" }
    ]},
    // Postman 03 getauth
    { cam: "A", lines: [5, 7], tip: "Log in to its OpenCAPIF: a token and the CA root.", calls: [
      { t: "reg", m: "GET", p: "/getauth", auth: "Basic", st: "200", note: "token + CA root", svc: "register",
        back: { k: "cert", t: "CA root" }, give: ["ca"] }
    ]},
    // Postman 04 onboard_provider
    { cam: "A", lines: [6, 7], tip: "Keys stay at Operator A. Its CA signs 3 certificates.", calls: [
      { local: true, m: "OPENSSL", p: "3 key pairs + CSRs: AEF, APF, AMF", note: "keys stay here", give: ["keys3"] },
      { t: "ccf", m: "POST", p: "/api-provider-management/v1/registrations", auth: "JWT", st: "201", note: "3 certificates signed", svc: "provider",
        out: { k: "csr", t: "3 CSRs" }, back: { k: "cert", t: "3 certificates" }, give: ["AEF", "APF", "AMF"], sign: true }
    ]},
    // Postman 05 publish_api
    // publish on A's own OpenCAPIF; the camera then zooms out and interconnection syncs it to the other 3 (automatic)
    { cam: "A", camEnd: "all", lines: [9, 10], result: "published", tip: "Published on Operator A's OpenCAPIF, then synced automatically to the others.", calls: [
      { t: "ccf", m: "POST", p: "/published-apis/v1/APF79aacb87…/service-apis", auth: "mTLS · APF", st: "201", note: "API published", svc: "publish",
        use: "APF", out: { k: "cert", t: "APF cert" } },
      { t: "sync", from: "A", cam: "all" }
    ]},
    // B and C run the same script on their own OpenCAPIF; each publish is synced the same way
    { cam: "all", lines: [7, 10], result: "published3", tip: "B and C do the same: every OpenCAPIF now holds the 3 APIs.", calls: [
      { t: "ccf", op: "B", m: "POST", p: "/api-provider-management/v1/registrations  · B", auth: "JWT", st: "201", note: "Operator B onboarded", svc: "provider",
        out: { k: "csr", t: "3 CSRs" }, back: { k: "cert", t: "3 certificates" } },
      { t: "ccf", op: "B", m: "POST", p: "/published-apis/v1/APF…/service-apis  · B", auth: "mTLS · APF", st: "201", note: "Operator B published", svc: "publish",
        out: { k: "cert", t: "APF cert" } },
      { t: "sync", from: "B" },
      { t: "ccf", op: "C", m: "POST", p: "/api-provider-management/v1/registrations  · C", auth: "JWT", st: "201", note: "Operator C onboarded", svc: "provider",
        out: { k: "csr", t: "3 CSRs" }, back: { k: "cert", t: "3 certificates" } },
      { t: "ccf", op: "C", m: "POST", p: "/published-apis/v1/APF…/service-apis  · C", auth: "mTLS · APF", st: "201", note: "Operator C published", svc: "publish",
        out: { k: "cert", t: "APF cert" } },
      { t: "sync", from: "C" }
    ]}
  ]
};

ACTS[ACT.CONSUME] = {
  title: "Consume APIs you didn't build",
  msg: "SignalRail, a travel app, needs coverage data from every operator along Nice → Paris.",
  file: "signalrail/check_route.py",
  code: [
    'import requests',
    'from opencapif_sdk import capif_invoker_connector, service_discoverer',
    '',
    'url = "https://api.operator-a.example/rail-coverage/v1/route"',
    'requests.post(url, json=route)          # no CAPIF yet',
    '',
    'invoker = capif_invoker_connector(config_file="signalrail.json")',
    'invoker.onboard_invoker()',
    '',
    'discoverer = service_discoverer(config_file="signalrail.json")',
    'discoverer.discover()                   # every rail-coverage API',
    'discoverer.get_tokens()                 # one token per API',
    '',
    'for api in discoverer.apis:             # same call, now with a token',
    '    requests.post(api.url, json=route, headers=api.auth_header)'
  ],
  steps: [
    { cam: "all", lines: [4, 5], result: "denied", tip: "No identity, no token: refused.", calls: [
      { t: "op", m: "POST", p: "api.operator-a.example/rail-coverage/v1/route", auth: "none", st: "401", fail: true, note: "no token", svc: "aef",
        out: { t: "no token" } }
    ]},
    { cam: "S", lines: [7, 8], tip: "Zoom on SignalRail: it runs its own OpenCAPIF too.", calls: [
      { t: "reg", m: "GET", p: "/getauth", auth: "Basic", st: "200", note: "token + CA root", svc: "register",
        back: { k: "cert", t: "CA root" }, give: ["ca"] }
    ]},
    { cam: "S", lines: [7, 8], tip: "The key stays in the app. Its CA signs the certificate.", calls: [
      { local: true, m: "OPENSSL", p: "1 key pair + CSR for the invoker", note: "key stays here", give: ["key1"] },
      { t: "ccf", m: "POST", p: "/api-invoker-management/v1/onboardedInvokers", auth: "JWT", st: "201", note: "certificate signed", svc: "invoker",
        out: { k: "csr", t: "CSR" }, back: { k: "cert", t: "invoker cert" }, give: ["INV"], sign: true }
    ]},
    { cam: "S", lines: [10, 11], result: "discovered", tip: "Discovery searches SignalRail's own OpenCAPIF: the 3 copies are already there.", calls: [
      { t: "ccf", m: "GET", p: "/service-apis/v1/allServiceAPIs?api-name=rail-coverage", auth: "mTLS · invoker", st: "200", note: "3 APIs found", svc: "discover",
        use: "INV", out: { k: "cert", t: "invoker cert" } }
    ]},
    { cam: "S", lines: [12], tip: "SignalRail's OpenCAPIF registers the app for these 3 APIs.", calls: [
      { t: "ccf", m: "PUT", p: "/capif-security/v1/trustedInvokers/INV7f3c…", auth: "mTLS · invoker", st: "201", note: "access granted", svc: "security",
        use: "INV", out: { k: "cert", t: "invoker cert" }, back: { t: "✓ access granted" } }
    ]},
    { cam: "all", lines: [12], tip: "Each token is issued by that operator's OpenCAPIF, relayed by SignalRail's.", calls: [
      { t: "ccf", m: "POST", p: "/capif-security/v1/securities/INV7f3c…/token  · A", auth: "mTLS · invoker", st: "200", svc: "security", via: "A",
        use: "INV", out: { k: "cert", t: "invoker cert" }, back: { k: "tok", t: "token A" }, give: ["tA"] },
      { t: "ccf", m: "POST", p: "/capif-security/v1/securities/INV7f3c…/token  · B", auth: "mTLS · invoker", st: "200", svc: "security", via: "B",
        use: "INV", out: { k: "cert", t: "invoker cert" }, back: { k: "tok", t: "token B" }, give: ["tB"] },
      { t: "ccf", m: "POST", p: "/capif-security/v1/securities/INV7f3c…/token  · C", auth: "mTLS · invoker", st: "200", svc: "security", via: "C",
        use: "INV", out: { k: "cert", t: "invoker cert" }, back: { k: "tok", t: "token C" }, give: ["tC"] }
    ]},
    { cam: "all", lines: [14, 15], result: "coverage", tip: "Data goes direct to each operator. OpenCAPIF is not a gateway.", calls: [
      { t: "op", m: "POST", p: "api.operator-a.example/rail-coverage/v1/route", auth: "Bearer", st: "200", note: "token checked by the operator", svc: "aef",
        use: "tA", out: { k: "tok", t: "token A" }, verify: true },
      { t: "op", m: "POST", p: "api.operator-b.example/rail-coverage/v1/route", auth: "Bearer", st: "200", svc: "aef",
        use: "tB", out: { k: "tok", t: "token B" }, verify: true },
      { t: "op", m: "POST", p: "api.operator-c.example/rail-coverage/v1/route", auth: "Bearer", st: "200", svc: "aef",
        use: "tC", out: { k: "tok", t: "token C" }, verify: true }
    ]}
  ]
};

ACTS[ACT.TURN] = {
  title: "Your turn",
  msg: "Everything you just saw is open source. Here is what answered each call, and where you can help."
};

// ---------- "Your turn": OpenCAPIF services (lit up by the calls that used them) ----------
const ARCH = [
  { layer: "Entry", items: [
    { k: "register", name: "Register service", d: "User accounts, login, onboarding token", c: "/getauth" },
    { k: "gateway",  name: "Gateway (nginx)",  d: "TLS, client certificates, access policy", c: "every CAPIF call" }
  ]},
  { layer: "CAPIF core function · 3GPP TS 29.222", items: [
    { k: "provider", name: "Provider management", d: "Onboards API providers", c: "/api-provider-management" },
    { k: "publish",  name: "Publish service",     d: "Stores API descriptions", c: "/published-apis" },
    { k: "invoker",  name: "Invoker management",  d: "Onboards API consumers", c: "/api-invoker-management" },
    { k: "discover", name: "Discover service",    d: "Lists APIs an invoker can see", c: "/service-apis" },
    { k: "security", name: "Security",            d: "Security contexts and OAuth tokens", c: "/capif-security" },
    { k: "others",   name: "Events, logging, ACL, auditing", d: "Notifications, invocation logs, access lists", c: "/capif-events · /logs · /access-control-policy" }
  ]},
  { layer: "Platform", items: [
    { k: "vault", name: "Certificate authority", d: "Signs every CSR (Vault)", c: "via onboarding" },
    { k: "db",    name: "Database",              d: "Providers, invokers, APIs (MongoDB)", c: "all services" },
    { k: "aef",   name: "Your API (AEF)",        d: "Checks CAPIF tokens itself", c: "rail-coverage" }
  ]}
];

// Replace these cards with your current open issues before the talk.
const HELP = [
  { lvl: "Python",       title: "SDK and example clients",    text: "Make onboarding, publishing and discovery even shorter. Add examples in other languages." },
  { lvl: "Web · Python", title: "Back-office",                text: "The new user-management console, outside the 3GPP scope. UI, roles, admin workflows." },
  { lvl: "Testing",      title: "Test plan and Robot suites", text: "Cover more of the specification, add scenarios, run them in CI." },
  { lvl: "Standards",    title: "New 3GPP features",          text: "Implement features from newer releases and feed findings back to the specification." }
];

const LINKS = [
  { label: "Documentation",  text: "ocf.etsi.org/documentation", href: "https://ocf.etsi.org/documentation/latest/" },
  { label: "Sandbox access", text: "Request access",             href: "https://ocf.etsi.org/documentation/latest/sandbox/requestaccess/" },
  { label: "Source code",    text: "labs.etsi.org/rep/ocf" }
];
