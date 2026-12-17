# Market checkout

Set `MARKET_MODE=true` in the deployment environment before building for an event.
Set `MARKET_MODE=false` (or remove it) after the event. The default is off.
**Rebuild and redeploy after either change.** Locally, restart `next dev`.

The shared switch lives in [config](lib/market/config.ts). It controls the homepage
insert, landing arrow and mobile height, and the `/pay` redirect. No new chapter
or journey dot is added. Scrolling remains normal document flow.

Keep the existing `MARKET_ANYWEARS_PAY_ID` and `MARKET_ANYWEARS_RECIPIENT`
deployment values unchanged. The payment page uses the same `getPayId` function
as before; both values are required. Missing configuration shows an ask-the-seller
message rather than invented payment details. Guest seller routes are unchanged.

Clipboard success reveals the discovery screen; it never confirms a payment.
Clipboard failure leaves selectable payment details and manual-copy instructions.
The return button restores focus to Copy PayID. Motion preferences are respected.

Before an event, check the deployed homepage and `/pay` on a phone, verify the
recipient in your banking app, and test the copy action. After disabling, verify
direct `/pay` access redirects home.
