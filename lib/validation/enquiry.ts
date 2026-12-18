import { z } from "zod";

export const serviceIds = [
  "electrical",
  "air-conditioning",
  "plumbing",
  "home-maintenance",
] as const;

export function normalizeIndianPhone(value: string): string | null {
  const cleaned = value.replace(/[\s()-]/g, "");
  const national = cleaned.startsWith("+91")
    ? cleaned.slice(3)
    : cleaned.startsWith("91") && cleaned.length === 12
      ? cleaned.slice(2)
      : cleaned;
  return /^[6-9]\d{9}$/.test(national) ? `+91${national}` : null;
}

export const enquirySchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name").max(100),
    phone: z
      .string()
      .trim()
      .transform((value, ctx) => {
        const phone = normalizeIndianPhone(value);
        if (!phone) {
          ctx.addIssue({
            code: "custom",
            message: "Enter a valid Indian mobile number",
          });
          return z.NEVER;
        }
        return phone;
      }),
    service: z.enum(serviceIds),
    locality: z.string().trim().min(2, "Enter your locality").max(100),
    description: z
      .string()
      .trim()
      .min(10, "Describe the issue in at least 10 characters")
      .max(2000),
    callback: z.string().trim().max(100).optional().default(""),
    website: z.string().max(200).optional().default(""),
    turnstileToken: z.string().min(1).max(2048),
  })
  .strict();

export type EnquiryInput = z.input<typeof enquirySchema>;
export type ValidEnquiry = z.output<typeof enquirySchema>;
export const idempotencySchema = z.string().uuid();
