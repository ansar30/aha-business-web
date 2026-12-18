import {
  sqliteTable,
  text,
  integer,
  index,
  uniqueIndex,
  check,
} from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const enquiries = sqliteTable(
  "enquiries",
  {
    id: text("id").primaryKey(),
    idempotencyKey: text("idempotency_key").notNull(),
    fingerprint: text("fingerprint").notNull(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    service: text("service").notNull(),
    locality: text("locality").notNull(),
    description: text("description").notNull(),
    callback: text("callback").notNull().default(""),
    createdAt: integer("created_at").notNull(),
    status: text("status").notNull().default("new"),
  },
  (table) => [
    uniqueIndex("enquiries_idempotency_key").on(table.idempotencyKey),
  ],
);

export const emailOutbox = sqliteTable(
  "email_outbox",
  {
    id: text("id").primaryKey(),
    enquiryId: text("enquiry_id")
      .notNull()
      .references(() => enquiries.id),
    status: text("status", {
      enum: ["pending", "processing", "sent", "failed"],
    })
      .notNull()
      .default("pending"),
    attempts: integer("attempts").notNull().default(0),
    nextAttemptAt: integer("next_attempt_at").notNull(),
    leaseUntil: integer("lease_until"),
    leaseToken: text("lease_token"),
    lastError: text("last_error"),
    sentAt: integer("sent_at"),
  },
  (table) => [
    uniqueIndex("outbox_enquiry_id").on(table.enquiryId),
    index("outbox_due").on(table.status, table.nextAttemptAt),
    index("outbox_lease").on(table.status, table.leaseUntil),
    check(
      "outbox_status_check",
      sql`${table.status} in ('pending','processing','sent','failed')`,
    ),
  ],
);

export const rateLimits = sqliteTable(
  "rate_limits",
  {
    key: text("key").primaryKey(),
    count: integer("count").notNull(),
    expiresAt: integer("expires_at").notNull(),
  },
  (table) => [index("rate_limits_expiry").on(table.expiresAt)],
);
