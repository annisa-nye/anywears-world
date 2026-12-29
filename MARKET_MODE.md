# Market checkout

Set `MARKET_MODE=true` in the deployment environment before building to show the
market insert on the homepage. Set it to `false` (or remove it) to hide the
insert after an event. The default is off. Rebuild and redeploy after either
change; locally, restart `next dev`.

The shared switch lives in [config](lib/market/config.ts). It controls the homepage
insert, landing arrow and mobile height. Scrolling remains normal document flow.

The public `/pay` route is now an interactive **checkout demo** in either mode.
It always uses the non-payable example `04XX XXX XXX` and the Anywears brand
name. It does not read or render the real Anywears PayID or recipient from the
deployment environment. The copy button copies the example only. The discovery
screen makes it clear that no payment is required.

Vivian's and Natasha's guest payment routes and their settings are unchanged.
Do not use the public Anywears demo to accept real payments.

Clipboard success reveals the discovery screen; it never confirms a payment.
Clipboard failure leaves selectable example details and manual-copy instructions.
The return button restores focus to Copy PayID. Motion preferences are respected.
