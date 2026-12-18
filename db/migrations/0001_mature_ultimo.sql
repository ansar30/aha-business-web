CREATE INDEX `outbox_lease` ON `email_outbox` (`status`,`lease_until`);--> statement-breakpoint
CREATE INDEX `rate_limits_expiry` ON `rate_limits` (`expires_at`);