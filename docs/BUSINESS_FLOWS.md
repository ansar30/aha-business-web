# Business flows

## Contact

A visitor selects a service or locality, then calls or opens an encoded WhatsApp message. These clicks signal intent only.

## Enquiry

The visitor submits a validated form with Turnstile. The API verifies the request and atomically stores the enquiry and pending notification. The browser displays success only after persistence. The owner follows up manually.

## Notification

The scheduled worker leases due outbox rows, sends through Resend and records success or a bounded retry. Permanent failures remain visible for manual recovery.

## Publishing

An editor publishes approved public content in Sanity. A deploy hook starts a static build. A failed build leaves the previous deployment active.
