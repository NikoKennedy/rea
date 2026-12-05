import { describe, expect, it } from "vitest";

import { resolveMatchWindow } from "./resolveMatchWindow.js";

describe("resolveMatchWindow", () => {
  it("pages a positive limit and reports further matches", () => {
    expect(resolveMatchWindow({ matching: 100, offset: 0, limit: 50 })).toEqual(
      {
        ok: true,
        value: { returned: 50, hasMore: true },
      },
    );
    expect(resolveMatchWindow({ matching: 10, offset: 3, limit: 4 })).toEqual({
      ok: true,
      value: { returned: 4, hasMore: true },
    });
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

  it("stops at the remaining matches when the limit is larger", () => {
    expect(resolveMatchWindow({ matching: 10, offset: 3, limit: 100 })).toEqual(
      {
        ok: true,
        value: { returned: 7, hasMore: false },
      },
    );
    expect(resolveMatchWindow({ matching: 10, offset: 3, limit: 7 })).toEqual({
      ok: true,
      value: { returned: 7, hasMore: false },
    });
    expect(resolveMatchWindow({ matching: 0, offset: 0, limit: 1 })).toEqual({
      ok: true,
      value: { returned: 0, hasMore: false },
    });
    expect(resolveMatchWindow({ matching: 5, offset: 0, limit: 5 })).toEqual({
      ok: true,
      value: { returned: 5, hasMore: false },
    });
  });

  it("accepts negative zero as a zero count", () => {
    expect(resolveMatchWindow({ matching: -0, offset: -0, limit: 1 })).toEqual({
      ok: true,
      value: { returned: 0, hasMore: false },
    });
  });

  it("keeps an exact safe-integer window", () => {
    expect(
      resolveMatchWindow({
        matching: Number.MAX_SAFE_INTEGER,
        offset: 0,
        limit: 1,
      }),
    ).toEqual({
      ok: true,
      value: { returned: 1, hasMore: true },
    });
    expect(
      resolveMatchWindow({
        matching: Number.MAX_SAFE_INTEGER,
        offset: Number.MAX_SAFE_INTEGER - 1,
        limit: null,
      }),
    ).toEqual({
      ok: true,
      value: { returned: 1, hasMore: false },
    });
  });

  it("rejects counts that are not exact safe integers", () => {
    const invalid = [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY];
    for (const matching of [...invalid, Number.MAX_SAFE_INTEGER + 1]) {
      expect(resolveMatchWindow({ matching, offset: 0, limit: 1 })).toEqual({
        ok: false,
        error: { code: "nonnegative-matching" },
      });
    }
    for (const offset of invalid) {
      expect(resolveMatchWindow({ matching: 10, offset, limit: 1 })).toEqual({
        ok: false,
        error: { code: "nonnegative-offset" },
      });
    }
    for (const limit of [0, -0, ...invalid, Number.MAX_SAFE_INTEGER + 1]) {
      expect(resolveMatchWindow({ matching: 10, offset: 0, limit })).toEqual({
        ok: false,
        error: { code: "positive-limit" },
      });
    }
  });

  it("reports the first invalid field in matching, offset, limit order", () => {
    expect(resolveMatchWindow({ matching: -1, offset: -1, limit: 0 })).toEqual({
      ok: false,
      error: { code: "nonnegative-matching" },
    });
    expect(resolveMatchWindow({ matching: 4, offset: 1.2, limit: 0 })).toEqual({
      ok: false,
      error: { code: "nonnegative-offset" },
    });
  });
});
