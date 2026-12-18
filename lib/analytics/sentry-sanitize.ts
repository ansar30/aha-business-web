import type { ErrorEvent } from "@sentry/browser";

export function sanitizeEvent(event: ErrorEvent): ErrorEvent {
  return {
    type: undefined,
    event_id: event.event_id,
    timestamp: event.timestamp,
    platform: event.platform,
    level: event.level,
    message: event.message ? "Application error" : undefined,
    exception: event.exception
      ? {
          values: event.exception.values?.map((exception) => ({
            type: exception.type,
            value: "Application error",
            stacktrace: exception.stacktrace
              ? {
                  frames: exception.stacktrace.frames?.map((frame) => ({
                    filename: frame.filename?.split(/[?#]/)[0],
                    function: frame.function,
                    lineno: frame.lineno,
                    colno: frame.colno,
                  })),
                }
              : undefined,
          })),
        }
      : undefined,
  };
}

export const privateDataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  databaseQueryData: false,
  stackFrameVariables: false,
  frameContextLines: 0,
};
