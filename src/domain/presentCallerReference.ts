import {
  classifyCallerReference,
  type CallerReference,
  type CallerReferenceError,
} from "./callerReference.js";
import type { Result } from "./result.js";

/**
 * Present one caller reference from the classification owner.
 * The presented kind and raw text are those facts. Filesystem paths, file
 * URLs, and HTTP URLs stay distinct; unresolved text stays unknown with the
 * caller's spelling. Presentation does not trim, decode, relabel, or infer
 * secrecy. A NUL byte stays a failure that still carries the raw text.
 */
export const presentCallerReference = (
  raw: string,
): Result<CallerReference, CallerReferenceError> =>
  classifyCallerReference(raw);
