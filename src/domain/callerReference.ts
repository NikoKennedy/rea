import { hasScheme, looksExternal } from "./artifactPathSyntax.js";
import { err, ok, type Result } from "./result.js";

/**
 * One caller-supplied reference, classified by the syntax the caller wrote.
 * Filesystem paths, file URLs, and HTTP URLs stay distinct. Anything unresolved
 * stays `unknown` with the original text; it is not dropped and not relabeled
 * as absent, foreign, or aligned. Secrecy is not inferred from the text.
 */
export type CallerReference =
  | {
      readonly kind: "filesystem";
      readonly absolute: true;
      readonly raw: string;
    }
  | { readonly kind: "file-url"; readonly raw: string }
  | { readonly kind: "http"; readonly raw: string }
  | { readonly kind: "unknown"; readonly raw: string };

/** The reference contains a NUL byte and cannot be a local path or URL. */
export type CallerReferenceError = {
  readonly code: "nul";
  readonly raw: string;
};

const HTTP = /^https?:/iu;

/** Classify one raw caller reference. The raw text is always retained. */
export const classifyCallerReference = (
  raw: string,
): Result<CallerReference, CallerReferenceError> => {
  if (raw.includes("\0")) return err({ code: "nul", raw });
  if (raw.startsWith("file:")) return ok({ kind: "file-url", raw });
  if (HTTP.test(raw)) return ok({ kind: "http", raw });
  // Other schemes and protocol-relative URLs are not filesystem paths.
  if (hasScheme(raw) || looksExternal(raw)) return ok({ kind: "unknown", raw });
  if (raw.startsWith("/") && raw.length > 1)
    return ok({ kind: "filesystem", absolute: true, raw });
  return ok({ kind: "unknown", raw });
};
