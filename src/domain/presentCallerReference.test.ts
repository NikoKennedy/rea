import { describe, expect, it } from "vitest";

import { classifyCallerReference } from "./callerReference.js";
import { presentCallerReference } from "./presentCallerReference.js";

describe("presentCallerReference", () => {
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

  it("keeps unresolved references unknown with their original text", () => {
    for (const raw of [
      "",
      "/",
      "relative/a",
      "//example.com/a",
      "API_SECRET",
      "C:/Windows/a",
    ]) {
      expect(presentCallerReference(raw)).toEqual({
        ok: true,
        value: { kind: "unknown", raw },
      });
    }
  });

  it("does not treat a secret-looking absolute path as anything but a path", () => {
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

  it("rejects NUL and retains the raw text", () => {
    expect(presentCallerReference("dir\0app")).toEqual({
      ok: false,
      error: { code: "nul", raw: "dir\0app" },
    });
    expect(presentCallerReference("file:///tmp/\0a")).toEqual({
      ok: false,
      error: { code: "nul", raw: "file:///tmp/\0a" },
    });
  });

  it("does not trim, decode, or rewrite the caller's spelling", () => {
    expect(presentCallerReference(" /tmp/a")).toEqual({
      ok: true,
      value: { kind: "unknown", raw: " /tmp/a" },
    });
    expect(presentCallerReference("HTTP://example.com/a")).toEqual({
      ok: true,
      value: { kind: "http", raw: "HTTP://example.com/a" },
    });
    expect(presentCallerReference("/tmp/../a")).toEqual({
      ok: true,
      value: { kind: "filesystem", absolute: true, raw: "/tmp/../a" },
    });
    expect(presentCallerReference("file:///tmp/a?token=secret#part")).toEqual({
      ok: true,
      value: {
        kind: "file-url",
        raw: "file:///tmp/a?token=secret#part",
      },
    });
    expect(
      presentCallerReference("https://user:secret@example.com/a?token=1"),
    ).toEqual({
      ok: true,
      value: {
        kind: "http",
        raw: "https://user:secret@example.com/a?token=1",
      },
    });
  });

  it("presents the classification owner's facts unchanged", () => {
    for (const raw of [
      "/tmp/a",
      "file:///tmp/a",
      "https://example.com/tmp/a",
      "",
      "relative/a",
      "//example.com/a",
      "/tmp/secret-token",
      "dir\0app",
      "HTTP://example.com/a",
      " /tmp/a",
    ])
      expect(presentCallerReference(raw)).toEqual(classifyCallerReference(raw));
  });
});
