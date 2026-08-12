# e2e tests

Playwright tests that drive `dc-ui` in a real browser against the real backend — no mocking.
`src/lib/api.ts` hardcodes `API_BASE_URL` to `http://localhost:8080/api`, so start `dc-api-v2`
(or `dc-api`) on port 8080 against a reachable Postgres instance before running these.

```bash
npm run test:e2e
```

`playwright.config.ts` starts (or reuses, if one's already running) the `dc-ui` dev server on
port 3000; it does not manage the backend process.

## Why `@playwright/test` is pinned to `1.48.0`

`playwright install chromium` on Playwright ≥1.5x fails on macOS 13 ("does not support chromium
on mac13"). 1.48.0 is the last version confirmed to download and run on this OS. If the dev
machine is upgraded past macOS 13, this pin (and the cached browser in
`~/Library/Caches/ms-playwright/chromium-1140`) can likely be dropped in favor of `latest`.

## Scope

`pet-care-flow.spec.ts` covers: register, add a pet, list it for a sitter, sitter applies (the
take-care goes to `WAITING_APPROVAL`, not straight into an active sitting — see `TakeCareStatus`),
owner sees it awaiting approval, owner clicks "Approve & Pay" and "Pay with Fintoc". That last step
hits the real backend, which hits the real Fintoc Checkout Sessions API with whatever
`FINTOC_SECRET_KEY`/`FINTOC_CALLBACK_URL` the backend is running with. With real credentials and an
HTTPS callback URL configured, this actually succeeds — the test waits for the resulting redirect
to a `fintoc.com` host rather than asserting an error. It stops there: paying is a real Fintoc-hosted
flow (bank login, 2FA, ...) outside this repo, not something to drive via same-origin browser
automation. If the backend is ever run with placeholder/invalid Fintoc config instead, this
assertion would need to change back to expect the graceful in-modal error (`PaymentService`
normalizes any Fintoc failure into a fixed 409) rather than a redirect.

The rest of the loop — sitter marking the job `COMPLETED` (only reachable from `ON_SITTER`, which
now requires a real completed payment to reach) and the resulting payout — isn't drivable headlessly
under this flow and isn't covered by this suite.

JWS-signed Transfers (payouts) and Fintoc webhook signature verification have no browser UI to
drive at all — those are covered on the backend instead, by `dc-api-v2`'s `JwsSignerTest`,
`FintocWebhookVerifierTest`, and `FintocWebhookControllerIT` (the latter spins up the real HTTP
route on an ephemeral port against a real Postgres and posts genuinely-signed and forged webhook
requests at it).

`take-care-race.spec.ts` is a pure API regression test (no browser) for a fixed double-assignment
race condition — several sitters hit the assign endpoint concurrently, exactly one must win.

Email verification and password reset are **not** covered here — they need a token out of a sent
email, which this suite can't intercept without a fake SMTP server. That flow is covered instead
by `dc-api-v2`'s JUnit suite (`AuthServiceIT`, `mvn test` in `dc-api-v2/`), which captures the
"sent" email via a test-double `EmailSender` and pulls the token straight out of it.
