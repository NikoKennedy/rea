import { selectedMatchWindow } from "./captures/matchWindow.js";
import { err, ok, type Result } from "./result.js";

/** A count the window owner can subtract without collapsing distinct values. */
const nonnegativeCount = (value: number): boolean =>
  Number.isSafeInteger(value) && value >= 0;

/** A page size the contract admits: a positive safe integer, never zero. */
const positiveCount = (value: number): boolean =>
  Number.isSafeInteger(value) && value > 0;

export type MatchWindowErrorCode =
  | "invalid-matching"
  | "invalid-offset"
  | "invalid-limit";

/**
 * Admit a caller-selected match window, then ask the window owner for its
 * size. A null limit is every remaining match, not an omitted value and not
 * the default page of 50. Matching and offset are nonnegative safe integers;
 * a limit is a positive safe integer or null. Unsafe integers are refused
 * because the owner's subtraction would no longer name a real count.
 */
export const resolveMatchWindow = (input: {
  readonly matching: number;
  readonly offset: number;
  readonly limit: number | null;
}): Result<
  { readonly returned: number; readonly hasMore: boolean },
  { readonly code: MatchWindowErrorCode }
> => {
  if (!nonnegativeCount(input.matching))
    return err({ code: "invalid-matching" });
  if (!nonnegativeCount(input.offset)) return err({ code: "invalid-offset" });
  if (input.limit !== null && !positiveCount(input.limit))
    return err({ code: "invalid-limit" });
  return ok(selectedMatchWindow(input.matching, input.offset, input.limit));
};
