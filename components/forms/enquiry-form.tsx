"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useForm, type Path } from "react-hook-form";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { enquirySchema } from "@/lib/validation/enquiry";
import { trackEvent } from "@/lib/analytics/events";
import { Turnstile } from "@/components/forms/turnstile";
import Link from "next/link";

type Fields = {
  name: string;
  phone: string;
  service: string;
  locality: string;
  description: string;
  callback: string;
  website: string;
  turnstileToken: string;
};
const defaults: Fields = {
  name: "",
  phone: "",
  service: "",
  locality: "",
  description: "",
  callback: "",
  website: "",
  turnstileToken: "",
};

export function EnquiryForm({
  services,
  siteKey,
}: {
  services: { slug: string; title: string }[];
  siteKey: string;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Fields>({ defaultValues: defaults });
  const [result, setResult] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const attempt = useRef<{ key: string; payload: string } | null>(null);
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const service = query.get("service");
    if (service && services.some((s) => s.slug === service))
      setValue("service", service);
    const locality = query.get("locality");
    if (locality) setValue("locality", locality.slice(0, 100));
  }, [services, setValue]);
  const onToken = useCallback(
    (token: string) => {
      setValue("turnstileToken", token);
      if (token) clearErrors("turnstileToken");
    },
    [setValue, clearErrors],
  );
  const onSubmit = async (values: Fields) => {
    setResult("idle");
    const parsed = enquirySchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as Path<Fields>;
        if (field in defaults) setError(field, { message: issue.message });
      }
      return;
    }
    const payload = JSON.stringify([
      parsed.data.name,
      parsed.data.phone,
      parsed.data.service,
      parsed.data.locality,
      parsed.data.description,
      parsed.data.callback,
    ]);
    if (!attempt.current || attempt.current.payload !== payload)
      attempt.current = { key: crypto.randomUUID(), payload };
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": attempt.current.key,
        },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json()) as { id?: string; message?: string };
      if (!response.ok || !body.id)
        throw new Error(body.message || "Please try again.");
      trackEvent("enquiry_submit_success", {
        service: parsed.data.service,
        locality: parsed.data.locality,
      });
      reset(defaults);
      attempt.current = null;
      setResult("success");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Please try again.");
      setResult("error");
    } finally {
      setValue("turnstileToken", "");
      setResetKey((k) => k + 1);
    }
  };
  const error = (field: keyof Fields) =>
    errors[field]?.message ? (
      <span className="field-error" id={`${field}-error`}>
        {errors[field]?.message}
      </span>
    ) : null;
  const attrs = (field: keyof Fields) => ({
    "aria-invalid": !!errors[field],
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
  });
  if (result === "success")
    return (
      <div className="form-success" role="status">
        <CheckCircle2 size={28} />
        <div>
          <h2>Enquiry received</h2>
          <p>
            The business will contact you to discuss your request. Your
            appointment is not yet confirmed.
          </p>
          <button
            className="text-link"
            type="button"
            onClick={() => setResult("idle")}
          >
            Send another enquiry <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  return (
    <form
      className="enquiry-form"
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event);
      }}
      noValidate
    >
      <h2>Enquiry details</h2>
      <div className="form-grid">
        <label>
          Your name
          <input
            autoComplete="name"
            maxLength={100}
            {...register("name")}
            {...attrs("name")}
          />
          {error("name")}
        </label>
        <label>
          Phone number
          <input
            type="tel"
            autoComplete="tel"
            maxLength={20}
            placeholder="Indian mobile number"
            {...register("phone")}
            {...attrs("phone")}
          />
          {error("phone")}
        </label>
        <div className="field">
          <label htmlFor="service">Service</label>
          <select id="service" {...register("service")} {...attrs("service")}>
            <option value="">Select a service</option>
            {services.map((s) => (
              <option value={s.slug} key={s.slug}>
                {s.title}
              </option>
            ))}
          </select>
          {error("service")}
        </div>
        <label>
          Locality
          <input
            autoComplete="address-level3"
            maxLength={100}
            {...register("locality")}
            {...attrs("locality")}
          />
          {error("locality")}
        </label>
        <label className="full-field">
          Describe the issue
          <textarea
            rows={5}
            maxLength={2000}
            {...register("description")}
            {...attrs("description")}
          />
          {error("description")}
        </label>
        <label className="full-field">
          Preferred callback time <span className="optional">(optional)</span>
          <input
            maxLength={100}
            placeholder="For example, weekday evenings"
            {...register("callback")}
            {...attrs("callback")}
          />
          {error("callback")}
        </label>
      </div>
      <div className="honeypot" aria-hidden="true">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>
      <p className="privacy-note">
        Your details are used to respond to this enquiry. Read the{" "}
        <Link href="/privacy/">privacy policy</Link>.
      </p>
      {siteKey ? (
        <Turnstile siteKey={siteKey} onToken={onToken} resetKey={resetKey} />
      ) : (
        <p className="field-error">
          Online enquiries are currently unavailable.
        </p>
      )}
      {error("turnstileToken")}
      {result === "error" && (
        <p className="field-error" role="alert">
          {message} Your entries have been kept.
        </p>
      )}
      <button
        className="button button-primary"
        type="submit"
        disabled={isSubmitting || !siteKey}
      >
        {isSubmitting ? "Sending enquiry…" : "Send enquiry"}{" "}
        <ArrowRight size={18} />
      </button>
    </form>
  );
}
