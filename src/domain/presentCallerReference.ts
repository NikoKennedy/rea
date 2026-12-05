import {
  classifyCallerReference,
  type CallerReference,
  type CallerReferenceError,
} from "./callerReference.js";
import type { Result } from "./result.js";

/**
 * Present one caller-supplied reference.
 * Classification has one owner. The presented value keeps that owner's kind
 * and the original raw text. Unresolved text stays unknown. A NUL byte fails
 * and the error keeps the same raw text.
 */
export const presentCallerReference = (
  raw: string,
): Result<CallerReference, CallerReferenceError> =>
  classifyCallerReference(raw);
