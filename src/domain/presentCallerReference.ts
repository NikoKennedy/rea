import {
  classifyCallerReference,
  type CallerReference,
  type CallerReferenceError,
} from "./callerReference.js";
import type { Result } from "./result.js";

/**
 * Present one caller-supplied reference.
 * The value keeps the classified kind and the original raw text. Filesystem
 * paths, file URLs, and HTTP URLs stay distinct; anything unresolved stays
 * `unknown` and is not dropped or relabeled. A NUL byte fails and still
 * retains raw. Secrecy is not inferred from the text.
 */
export const presentCallerReference = (
  raw: string,
): Result<CallerReference, CallerReferenceError> =>
  classifyCallerReference(raw);
