# Speaker notes: what to say on each click

Short lines to say out loud. Say each block after the click, while the animation plays.
Keys: → or Space for next, ← for previous, 0–3 to jump to an act.

---

## Act 0 · The idea (4 clicks)

**Click 1: the traveller**
> Meet a traveller on the train from Nice to Paris. She works on the way, and she has one question: where will my video call drop?
> SignalRail is an app that answers exactly that: it checks the signal along your route.

**Click 2: the answer**
> Before she leaves, the app shows coverage for the whole trip, operator by operator: green for video calls, yellow for audio, orange for messages only, grey for no signal.

**Click 3: the problem**
> But this data doesn't belong to SignalRail. It comes from three mobile operators, through three APIs the app has never used.
> So two questions: how does the app find these APIs? And is it allowed to call them?

**Click 4: OpenCAPIF**
> That's what OpenCAPIF solves. It's the open-source implementation of 3GPP CAPIF, the Common API Framework.
> It helps you find the APIs and get access to them, but the data itself goes directly to the operator.
> We'll see it from both sides: first an operator publishes its API, then the app consumes it.

---

## Act 1 · Publish an API (5 clicks)

**Click 1: zoom on Operator A**
> Let's zoom in on Operator A. Notice that it runs its own OpenCAPIF instance, right next to it.
> First, the provider script reads its config: where its OpenCAPIF is, its user, and the description of the API it wants to publish. No network call yet.

**Click 2: getauth**
> Operator A logs in to its OpenCAPIF. It gets back two things: an access token, and the CA root, the certificate it will use to trust OpenCAPIF.
> The Register service is OpenCAPIF's own front door. It's not part of the 3GPP spec, but it makes onboarding simple.

**Click 3: keys and certificates**
> Now Operator A creates three key pairs, one for each of its roles: the API exposing function, the publishing function, and the management function. The private keys never leave the operator.
> It sends three certificate requests, CSRs. Watch the CA: the stamp and its key sign each CSR, and three certificates come back to Operator A's wallet.

**Click 4: publish, then automatic sync**
> With its publishing certificate, over mutual TLS, Operator A publishes its rail-coverage API. It lands in its own catalogue.
> And now we zoom out. Thanks to interconnection, new in OpenCAPIF Release 5, the API is copied automatically to every connected OpenCAPIF. Nobody asks for it; it just happens when you publish.

**Click 5: Operators B and C**
> Operators B and C do exactly the same on their own OpenCAPIF: onboard, publish, and their APIs are synced too.
> Look at the counters: every OpenCAPIF now holds all three APIs, SignalRail's included. And the operator APIs lane at the right is still empty: publishing only talks to OpenCAPIF.

---

## Act 2 · Consume APIs (7 clicks)

**Click 1: a direct call, refused**
> Now the app side. First, SignalRail just tries to call Operator A's API directly.
> Refused, 401. No identity, no token. The operator has no reason to trust this app.

**Click 2: zoom on SignalRail, getauth**
> SignalRail runs its own OpenCAPIF too. Same first step as the operator: log in, get a token and the CA root.

**Click 3: key and certificate**
> The app creates one key pair, and the private key stays in the app. It sends a CSR, and its CA stamps it into an invoker certificate.
> From now on, SignalRail has a real identity.

**Click 4: discovery**
> SignalRail searches for rail-coverage APIs. And here is the key point of interconnection: it only searches its own OpenCAPIF.
> The three APIs are already there, copied when the operators published. One, two, three: found.

**Click 5: access**
> SignalRail's OpenCAPIF now registers the app as a trusted invoker for these three APIs. Access granted.

**Click 6: tokens**
> Now one token per API. Watch where each token comes from: it's issued by the operator's own OpenCAPIF, and relayed back by SignalRail's.
> Each operator stays in control of who can call its API. Three tokens, one in each operator's colour.

**Click 7: data calls, direct**
> Finally, the same call as at the very beginning, but now with a token.
> The calls go directly to each operator, not through OpenCAPIF. Each operator checks the token itself. OpenCAPIF is not a gateway.
> And here's the answer for our traveller: coverage along the whole route, from three operators, through one standard.

---

## Act 3 · Your turn

> Everything you just saw is open source. On this page you can see which OpenCAPIF services answered each call: provider and invoker management, publish, discover, security, and the certificate authority behind them.
> And here is where you can help: the SDK and examples, the back-office console, the test suites, and new 3GPP features.
> Documentation, sandbox access and the source code are linked at the bottom. Request a sandbox account and try this flow yourself.

---

## If someone asks

- **Is interconnection standard?** Not yet. It's an OpenCAPIF proposal (Release 5), not yet in 3GPP.
- **Why does every party have its own OpenCAPIF?** Each organisation keeps control of its own identities and catalogue. Interconnection shares the catalogue, not the control.
- **Where do the private keys live?** Always with their owner: the operator or the app. Only CSRs are sent, and certificates come back.
- **Who issues the token?** The provider's OpenCAPIF. The invoker's OpenCAPIF only relays it.
