import {
  classifyCallerReference,
  type CallerReference,
  type CallerReferenceError,
} from "./callerReference.js";
import type { Result } from "./result.js";

/**
 * Present one caller-supplied reference.
 * Filesystem paths, file URLs, and HTTP URLs stay distinct. Anything unresolved
 * stays `unknown` with the original text; it is not dropped and not relabeled
 * as absent, foreign, or aligned. Secrecy is not inferred from the text.
 * Classification has one owner. A NUL byte is refused, and the raw text is
 * retained on both outcomes.
 */
export const presentCallerReference = (
  raw: string,
): Result<CallerReference, CallerReferenceError> =>
  classifyCallerReference(raw);
