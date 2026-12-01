/**
 * An expected failure that the error handler turns into the contract's error envelope.
 * code is one of ApiErrorCode in api.types.ts (not imported: see certificates.service.ts).
 */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "HttpError";
  }
}
