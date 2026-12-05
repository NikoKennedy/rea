import { describe, expect, it } from "vitest";

import { selectedMatchWindow } from "./captures/matchWindow.js";
import { resolveMatchWindow } from "./resolveMatchWindow.js";

describe("resolveMatchWindow", () => {
  it("pages a positive limit through the match-window owner", () => {
    expect(resolveMatchWindow({ matching: 100, offset: 0, limit: 50 })).toEqual(
      {
        ok: true,
        value: selectedMatchWindow(100, 0, 50),
      },
    );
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
    expect(resolveMatchWindow({ matching: 10, offset: 11, limit: 50 })).toEqual(
      {
        ok: true,
        value: { returned: 0, hasMore: false },
      },
    );
  });

  it("does not report further matches when the limit covers the remainder", () => {
    expect(resolveMatchWindow({ matching: 10, offset: 5, limit: 5 })).toEqual({
      ok: true,
      value: { returned: 5, hasMore: false },
    });
    expect(resolveMatchWindow({ matching: 10, offset: 5, limit: 8 })).toEqual({
      ok: true,
      value: { returned: 5, hasMore: false },
    });
    expect(resolveMatchWindow({ matching: 0, offset: 0, limit: null })).toEqual(
      {
        ok: true,
        value: { returned: 0, hasMore: false },
      },
    );
  });

  it("refuses counts the match-window owner does not page", () => {
    expect(resolveMatchWindow({ matching: -1, offset: 0, limit: 50 })).toEqual({
      ok: false,
      error: { code: "invalid-matching" },
    });
    expect(resolveMatchWindow({ matching: 1.5, offset: 0, limit: 50 })).toEqual(
      { ok: false, error: { code: "invalid-matching" } },
    );
    expect(
      resolveMatchWindow({ matching: Number.NaN, offset: 0, limit: 50 }),
    ).toEqual({ ok: false, error: { code: "invalid-matching" } });
    expect(
      resolveMatchWindow({
        matching: Number.POSITIVE_INFINITY,
        offset: 0,
        limit: 50,
      }),
    ).toEqual({ ok: false, error: { code: "invalid-matching" } });
    expect(resolveMatchWindow({ matching: 10, offset: -1, limit: 50 })).toEqual(
      { ok: false, error: { code: "invalid-offset" } },
    );
    expect(resolveMatchWindow({ matching: 10, offset: 0, limit: 0 })).toEqual({
      ok: false,
      error: { code: "invalid-limit" },
    });
    expect(resolveMatchWindow({ matching: 10, offset: 0, limit: -5 })).toEqual({
      ok: false,
      error: { code: "invalid-limit" },
    });
    expect(
      resolveMatchWindow({
        matching: -1,
        offset: -1,
        limit: 0,
      }),
    ).toEqual({ ok: false, error: { code: "invalid-matching" } });
    expect(
      resolveMatchWindow({
        matching: 10,
        offset: 0,
        limit: undefined as unknown as null,
      }),
    ).toEqual({ ok: false, error: { code: "invalid-limit" } });
  });
});
