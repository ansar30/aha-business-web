import { handleEnquiry } from "../../lib/server/enquiries";
import type { EnquiryEnv } from "../../lib/server/types";

export const onRequest = ({
  request,
  env,
}: {
  request: Request;
  env: EnquiryEnv;
}) => handleEnquiry(request, env);
