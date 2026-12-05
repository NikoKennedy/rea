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
    expect(resolveMatchWindow({ matching: 10, offset: 11, limit: 1 })).toEqual({
      ok: true,
      value: { returned: 0, hasMore: false },
    });
  });

  it("reports a short final page without further matches", () => {
    expect(
      resolveMatchWindow({ matching: 100, offset: 80, limit: 50 }),
    ).toEqual({
      ok: true,
      value: { returned: 20, hasMore: false },
    });
    expect(resolveMatchWindow({ matching: 0, offset: 0, limit: 50 })).toEqual({
      ok: true,
      value: { returned: 0, hasMore: false },
    });
  });

  it("matches the match-window owner for valid selections", () => {
    const selections = [
      { matching: 0, offset: 0, limit: 1 as number | null },
      { matching: 5, offset: 2, limit: 2 },
      { matching: 5, offset: 2, limit: 3 },
      { matching: 7, offset: 0, limit: null },
      { matching: Number.MAX_SAFE_INTEGER, offset: 1, limit: null },
    ];
    for (const input of selections) {
      expect(resolveMatchWindow(input)).toEqual({
        ok: true,
        value: selectedMatchWindow(input.matching, input.offset, input.limit),
      });
    }
  });

  it("rejects counts that cannot form an exact window", () => {
    expect(resolveMatchWindow({ matching: -1, offset: 0, limit: 1 })).toEqual({
      ok: false,
      error: { code: "invalid_matching" },
    });
    expect(resolveMatchWindow({ matching: 1.5, offset: 0, limit: 1 })).toEqual({
      ok: false,
      error: { code: "invalid_matching" },
    });
    expect(
      resolveMatchWindow({ matching: Number.NaN, offset: 0, limit: 1 }),
    ).toEqual({
      ok: false,
      error: { code: "invalid_matching" },
    });
    expect(
      resolveMatchWindow({
        matching: Number.MAX_SAFE_INTEGER + 1,
        offset: 0,
        limit: 1,
      }),
    ).toEqual({ ok: false, error: { code: "invalid_matching" } });
    expect(resolveMatchWindow({ matching: 10, offset: -1, limit: 1 })).toEqual({
      ok: false,
      error: { code: "invalid_offset" },
    });
    expect(resolveMatchWindow({ matching: 10, offset: 1.5, limit: 1 })).toEqual(
      {
        ok: false,
        error: { code: "invalid_offset" },
      },
    );
    expect(resolveMatchWindow({ matching: 10, offset: 0, limit: 0 })).toEqual({
      ok: false,
      error: { code: "invalid_limit" },
    });
    expect(resolveMatchWindow({ matching: 10, offset: 0, limit: -5 })).toEqual({
      ok: false,
      error: { code: "invalid_limit" },
    });
    expect(resolveMatchWindow({ matching: 10, offset: 0, limit: 1.5 })).toEqual(
      {
        ok: false,
        error: { code: "invalid_limit" },
      },
    );
  });
});
