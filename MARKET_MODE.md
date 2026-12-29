# Market checkout

Set `MARKET_MODE=true` in the deployment environment before building for an event.
Set `MARKET_MODE=false` (or remove it) after the event. The default is off.
**Rebuild and redeploy after either change.** Locally, restart `next dev`.

The switch lives in [config](lib/market/config.ts). It controls the homepage
checkout insert, landing arrow and mobile height. No new chapter or journey dot
is added.

## Live payment versus demo

- `/for-sellers/demo` is always an interactive Studio demo. It uses a reserved
  fictional email address and never presents the actual configured PayID.
- `/pay` displays the live Anywears payment instructions only when market mode
  is on and both a valid email-based PayID and recipient are configured.
  Otherwise, it shows the distinctly labelled non-payment demo.
- The existing mobile-number PayID protection stays in place. Do not hardcode
  a real PayID or recipient in the sample or screenshots.
- Guest seller pages and their configuration are unchanged.

Before an event, set and independently verify the real email-based PayID and
recipient using `MARKET_ANYWEARS_PAY_ID` and `MARKET_ANYWEARS_RECIPIENT`.
Do not use the fictional demo address in a banking app. Rebuild and check
`/pay` on a phone: it must show the actual verified details with no demo label.

Clipboard success reveals the digital business card; it never confirms a
payment. Clipboard failure leaves selectable payment details and manual-copy
instructions. The return button restores focus to Copy PayID. Motion
preferences are respected.

When market mode is off, verify that `/pay` and `/for-sellers/demo` clearly
display "demo · no payment". The seller demo remains shareable year-round.
