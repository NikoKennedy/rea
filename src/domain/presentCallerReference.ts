import {
  classifyCallerReference,
  type CallerReference,
} from "./callerReference.js";
import { parseRecordedTransportUrl } from "./recordedTransportUrl.js";
import { err, ok, type Result } from "./result.js";

/**
 * Caller-facing presentation of one classified reference.
 * `raw` is the caller-supplied identity. `display` is the publication text.
 * Filesystem paths, file URLs, and HTTP URLs stay distinct; unresolved text
 * stays `unknown` and is not rewritten. Transport userinfo is removed only
 * from an HTTP reference, using the recorded-URL credential span. An ambiguous
 * span is withheld instead of published. Names that look secret are not
 * redacted, and file URLs are not turned into filesystem paths.
 */
export type CallerReferenceRedaction = "none" | "transport-credential";

export type PresentedCallerReference = {
  readonly kind: CallerReference["kind"];
  readonly raw: string;
  readonly display: string | null;
  readonly redaction: CallerReferenceRedaction;
  readonly absolute?: true;
};

/** A NUL byte means the reference cannot be presented as a path or URL. */
export type PresentCallerReferenceError = {
  readonly code: "nul";
  readonly raw: string;
};

const verbatim = (
  raw: string,
): {
  readonly display: string;
  readonly redaction: "none";
} => ({ display: raw, redaction: "none" });

/** Publish HTTP text only when the credential span is absent or exact. */
const presentHttp = (
  raw: string,
): {
  readonly display: string | null;
  readonly redaction: CallerReferenceRedaction;
} => {
  const { credentials } = parseRecordedTransportUrl(raw);
  if (credentials === null) return verbatim(raw);
  if (credentials === "ambiguous")
    return { display: null, redaction: "transport-credential" };
  return {
    display: `${raw.slice(0, credentials.start)}${raw.slice(credentials.end)}`,
    redaction: "transport-credential",
  };
};

/** Present one raw caller reference. The raw text is always retained. */
export const presentCallerReference = (
  raw: string,
): Result<PresentedCallerReference, PresentCallerReferenceError> => {
  const classified = classifyCallerReference(raw);
  if (!classified.ok) return err(classified.error);
  const presented =
    classified.value.kind === "http"
      ? presentHttp(classified.value.raw)
      : verbatim(classified.value.raw);
  return ok({
    kind: classified.value.kind,
    raw: classified.value.raw,
    ...presented,
    ...(classified.value.kind === "filesystem"
      ? { absolute: true as const }
      : {}),
  });
};
