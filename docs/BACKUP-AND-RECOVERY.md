# Backup and recovery

Use Cloudflare D1 Time Travel where available and verify retention against the current plan. Export a protected backup before migrations using `npx wrangler d1 export hearthline-enquiries --remote --output=BACKUP_PATH`. Store exports encrypted with restricted access outside the repository. Exports contain customer information.

For an incident, identify the affected database and timestamp, preserve current state, and review D1 restore options. Test recovery in an isolated database where feasible. Obtain owner approval before restoring production because newer enquiries may be lost. Reconcile records and outbox status after recovery.

For failed notifications, inspect status and sanitized last_error. Resolve provider configuration first. An authorized operator can reset a selected failed outbox row to pending with attempts = 0, next_attempt_at set to the current Unix timestamp, and cleared lease fields. Review possible prior delivery before requeueing. Resend idempotency reduces duplicate delivery risk within the provider's retention window.

The original enquiry remains stored when email fails. Define retention, access and deletion procedures with the owner before launch. Delete related outbox rows and enquiry rows in a controlled transaction when an approved deletion is due. Review backups under the same retention policy.
