import {
  classifyCallerReference,
  type CallerReference,
  type CallerReferenceError,
} from "./callerReference.js";
import type { Result } from "./result.js";

/**
 * Present one caller-supplied reference from its classification owner.
 * Filesystem paths, file URLs, and HTTP URLs stay distinct. Unresolved text
 * stays `unknown` with the original characters; it is not dropped and not
 * relabeled as absent, foreign, or aligned. Secrecy is not inferred. A NUL
 * failure keeps the original text.
 */
export const presentCallerReference = (
  raw: string,
): Result<CallerReference, CallerReferenceError> =>
  classifyCallerReference(raw);
