import { selectedMatchWindow } from "./captures/matchWindow.js";
import { err, ok, type Result } from "./result.js";

/**
 * One resolver for a caller-selected match window.
 * A null limit is an explicit request for every remaining match, not a missing
 * value and not the default page size. Matching and offset must be nonnegative
 * safe integers. A numeric limit must be a positive safe integer. The returned
 * count comes from the match-window owner after those checks.
 */
export type MatchWindowInput = {
  readonly matching: number;
  readonly offset: number;
  readonly limit: number | null;
};

export type ResolvedMatchWindow = {
  readonly returned: number;
  readonly hasMore: boolean;
};

export type ResolveMatchWindowError = {
  readonly code:
    | "nonnegative-matching"
    | "nonnegative-offset"
    | "positive-limit";
};

const nonnegativeCount = (value: number): boolean =>
  Number.isSafeInteger(value) && value >= 0;

const positiveCount = (value: number): boolean =>
  Number.isSafeInteger(value) && value > 0;

/** Resolve how many matches a caller-selected window returns. */
export const resolveMatchWindow = (
  input: MatchWindowInput,
): Result<ResolvedMatchWindow, ResolveMatchWindowError> => {
  if (!nonnegativeCount(input.matching))
    return err({ code: "nonnegative-matching" });
  if (!nonnegativeCount(input.offset))
    return err({ code: "nonnegative-offset" });
  if (input.limit !== null && !positiveCount(input.limit))
    return err({ code: "positive-limit" });
  return ok(selectedMatchWindow(input.matching, input.offset, input.limit));
};
