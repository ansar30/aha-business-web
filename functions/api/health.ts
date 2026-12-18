import type { EnquiryEnv } from "../../lib/server/types";

export const onRequestGet = async ({ env }: { env: EnquiryEnv }) => {
  try {
    await env.DB.prepare("SELECT 1").first();
    return Response.json(
      { status: "ok" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { status: "unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
};
