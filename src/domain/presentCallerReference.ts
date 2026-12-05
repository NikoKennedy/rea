import {
  classifyCallerReference,
  type CallerReference,
  type CallerReferenceError,
} from "./callerReference.js";
import type { Result } from "./result.js";

/**
 * Present one caller-supplied reference.
 * Kind stays with classifyCallerReference: filesystem paths, file URLs, and
 * HTTP URLs remain distinct, and unresolved text stays `unknown`. The original
 * text is retained on success and on failure. Secrecy is not inferred from it.
 */
export const presentCallerReference = (
  raw: string,
): Result<CallerReference, CallerReferenceError> =>
  classifyCallerReference(raw);
