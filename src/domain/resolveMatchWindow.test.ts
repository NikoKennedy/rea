import { describe, expect, it } from "vitest";

import { selectedMatchWindow } from "./captures/matchWindow.js";
import { resolveMatchWindow } from "./resolveMatchWindow.js";

describe("resolveMatchWindow", () => {
  it("pages a positive limit and reports further matches", () => {
    expect(resolveMatchWindow({ matching: 100, offset: 0, limit: 50 })).toEqual(
      {
        ok: true,
        value: { returned: 50, hasMore: true },
      },
    );
  });

  it("treats an explicit null limit as every remaining match", () => {
    expect(
      resolveMatchWindow({ matching: 100, offset: 0, limit: null }),
    ).toEqual({
      ok: true,
      value: { returned: 100, hasMore: false },
    });
    expect(
      resolveMatchWindow({ matching: 100, offset: 40, limit: null }),
    ).toEqual({
      ok: true,
      value: { returned: 60, hasMore: false },
    });
  });

  it("returns an empty window once the offset passes the matches", () => {
    expect(resolveMatchWindow({ matching: 10, offset: 10, limit: 50 })).toEqual(
      {
        ok: true,
        value: { returned: 0, hasMore: false },
      },
    );
    expect(
      resolveMatchWindow({ matching: 10, offset: 11, limit: null }),
    ).toEqual({
      ok: true,
      value: { returned: 0, hasMore: false },
    });
  });

  it("returns a short final page without claiming further matches", () => {
    expect(
      resolveMatchWindow({ matching: 100, offset: 90, limit: 50 }),
    ).toEqual({
      ok: true,
      value: { returned: 10, hasMore: false },
    });
    expect(resolveMatchWindow({ matching: 0, offset: 0, limit: 50 })).toEqual({
      ok: true,
      value: { returned: 0, hasMore: false },
    });
  });

  it("matches the capture window owner for exact safe-integer counts", () => {
    const matching = Number.MAX_SAFE_INTEGER;
    const offset = Number.MAX_SAFE_INTEGER - 5;
    const limit = 2;
    expect(resolveMatchWindow({ matching, offset, limit })).toEqual({
      ok: true,
      value: selectedMatchWindow(matching, offset, limit),
    });
    expect(selectedMatchWindow(matching, offset, limit)).toEqual({
      returned: 2,
      hasMore: true,
    });
  });

  it("rejects counts that are not exact nonnegative or positive integers", () => {
    const invalidMatching = [
      -1,
      1.5,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.MAX_SAFE_INTEGER + 1,
    ];
    for (const matching of invalidMatching) {
      expect(resolveMatchWindow({ matching, offset: 0, limit: 1 })).toEqual({
        ok: false,
        error: { code: "invalid-matching" },
      });
    }
    expect(resolveMatchWindow({ matching: 10, offset: -1, limit: 1 })).toEqual({
      ok: false,
      error: { code: "invalid-offset" },
    });
    expect(resolveMatchWindow({ matching: 10, offset: 0.5, limit: 1 })).toEqual(
      { ok: false, error: { code: "invalid-offset" } },
    );
    for (const limit of [0, -5, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(resolveMatchWindow({ matching: 10, offset: 0, limit })).toEqual({
        ok: false,
        error: { code: "invalid-limit" },
      });
    }
    expect(resolveMatchWindow({ matching: -1, offset: -1, limit: 0 })).toEqual({
      ok: false,
      error: { code: "invalid-matching" },
    });
  });
});
