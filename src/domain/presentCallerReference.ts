import {
  classifyCallerReference,
  type CallerReference,
  type CallerReferenceError,
} from "./callerReference.js";
import type { Result } from "./result.js";

/**
 * Present one caller-supplied reference from the classifier's facts.
 * This module does not classify on its own. The raw text stays on success and
 * on failure. Unresolved syntax stays `unknown`; it is not dropped and not
 * relabeled as absent, foreign, or aligned. Secrecy is not inferred from the
 * text.
 */
export const presentCallerReference = (
  raw: string,
): Result<CallerReference, CallerReferenceError> =>
  classifyCallerReference(raw);
