import { describe, expect, it } from "vitest";

import { selectedMatchWindow } from "./matchWindow.js";

describe("selectedMatchWindow", () => {
  it("pages a positive limit and reports further matches", () => {
    expect(selectedMatchWindow(100, 0, 50)).toEqual({
      returned: 50,
      hasMore: true,
    });
  });

  it("treats an explicit null limit as every remaining match", () => {
    expect(selectedMatchWindow(100, 0, null)).toEqual({
      returned: 100,
      hasMore: false,
    });
    expect(selectedMatchWindow(100, 40, null)).toEqual({
      returned: 60,
      hasMore: false,
    });
  });

  it("returns an empty window once the offset passes the matches", () => {
    expect(selectedMatchWindow(10, 10, 50)).toEqual({
      returned: 0,
      hasMore: false,
    });
  });
});
