# Decisions

- Use static export with Pages Functions for private runtime requests.
- Use D1 batch transactions for enquiry and outbox atomicity.
- Use a scheduled Worker for notifications and bounded retries.
- Keep unconfirmed business facts out of public copy.
- Use the repository root as the project root, following the supplied directory structure.
