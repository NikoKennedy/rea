import { describe, expect, it } from "vitest";

import { classifyCallerReference } from "./callerReference.js";
import { presentCallerReference } from "./presentCallerReference.js";

describe("presentCallerReference", () => {
  it("presents the classification owner's kind and original text", () => {
    const samples = [
      "/tmp/a",
      "file:///tmp/a",
      "https://example.com/tmp/a",
      "http://example.com/tmp/a",
      "HTTPS://example.com/tmp/a",
      "",
      "relative/a",
      "//example.com/a",
      "API_SECRET",
      "/",
      "C:/tmp/a",
      "FILE:///tmp/a",
      "node:fs",
      " /tmp/a",
      "/tmp/secret-token",
      "dir\0app",
      "/tmp/\0secret",
    ];
    for (const raw of samples)
      expect(presentCallerReference(raw)).toEqual(classifyCallerReference(raw));
  });

  it("keeps filesystem paths, file URLs, and HTTP URLs distinct", () => {
    expect(presentCallerReference("/tmp/a")).toEqual({
      ok: true,
      value: { kind: "filesystem", absolute: true, raw: "/tmp/a" },
    });
    expect(presentCallerReference("file:///tmp/a")).toEqual({
      ok: true,
      value: { kind: "file-url", raw: "file:///tmp/a" },
    });
    expect(presentCallerReference("https://example.com/tmp/a")).toEqual({
      ok: true,
      value: { kind: "http", raw: "https://example.com/tmp/a" },
    });
    expect(presentCallerReference("http://example.com/tmp/a")).toEqual({
      ok: true,
      value: { kind: "http", raw: "http://example.com/tmp/a" },
    });
  });

  it("keeps unresolved references unknown and retains their text", () => {
    for (const raw of [
      "",
      "relative/a",
      "//example.com/a",
      "API_SECRET",
      "/",
      "C:/tmp/a",
      "FILE:///tmp/a",
      " /tmp/a",
    ]) {
      const result = presentCallerReference(raw);
      expect(result).toEqual({
        ok: true,
        value: { kind: "unknown", raw },
      });
      if (result.ok) {
        expect(result.value.kind).not.toBe("absent");
        expect(result.value.kind).not.toBe("foreign");
        expect(result.value.kind).not.toBe("aligned");
      }
    }
  });

  it("does not treat a secret-looking absolute path as sensitive", () => {
    const result = presentCallerReference("/tmp/secret-token");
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

  it("rejects NUL and keeps the original text on the error", () => {
    expect(presentCallerReference("dir\0app")).toEqual({
      ok: false,
      error: { code: "nul", raw: "dir\0app" },
    });
    const rooted = presentCallerReference("/tmp/\0secret");
    expect(rooted.ok).toBe(false);
    if (!rooted.ok) expect(rooted.error.raw).toBe("/tmp/\0secret");
  });
});
