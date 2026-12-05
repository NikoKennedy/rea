import { describe, expect, it } from "vitest";

import { classifyCallerReference } from "./callerReference.js";

describe("classifyCallerReference", () => {
  it("keeps filesystem paths, file URLs, and HTTP URLs distinct", () => {
    expect(classifyCallerReference("/tmp/a")).toEqual({
      ok: true,
      value: { kind: "filesystem", absolute: true, raw: "/tmp/a" },
    });
    expect(classifyCallerReference("file:///tmp/a")).toEqual({
      ok: true,
      value: { kind: "file-url", raw: "file:///tmp/a" },
    });
    expect(classifyCallerReference("https://example.com/tmp/a")).toEqual({
      ok: true,
      value: { kind: "http", raw: "https://example.com/tmp/a" },
    });
    expect(classifyCallerReference("http://example.com/tmp/a").ok).toBe(true);
  });

  it("keeps unresolved references as unknown instead of dropping them", () => {
    for (const raw of ["", "relative/a", "//example.com/a", "API_SECRET"]) {
      const result = classifyCallerReference(raw);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.kind).toBe("unknown");
        expect(result.value.raw).toBe(raw);
      }
    }
  });

  it("does not treat a secret-looking absolute path as anything but a path", () => {
    const result = classifyCallerReference("/tmp/secret-token");
    expect(result).toEqual({
      ok: true,
      value: {
        kind: "filesystem",
        absolute: true,
        raw: "/tmp/secret-token",
      },
    });
    expect(result).not.toHaveProperty("value.sensitive");
  });

  it("rejects NUL instead of admitting a filesystem path", () => {
    expect(classifyCallerReference("dir\0app")).toEqual({
      ok: false,
      error: { code: "nul", raw: "dir\0app" },
    });
  });
});
