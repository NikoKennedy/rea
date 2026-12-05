import { describe, expect, it } from "vitest";

import { classifyCallerReference } from "./callerReference.js";
import { presentCallerReference } from "./presentCallerReference.js";

describe("presentCallerReference", () => {
  it("presents the classifier's facts without a second interpretation", () => {
    for (const raw of [
      "/tmp/a",
      "/",
      "file:///tmp/a",
      "File:///tmp/a",
      "https://example.com/tmp/a",
      "HTTPS://example.com/tmp/a",
      "http://user:pass@example.com/a",
      "",
      "relative/a",
      "//example.com/a",
      "ftp://example.com/a",
      "C:/Windows",
      "API_SECRET",
      "dir\0app",
    ]) {
      expect(presentCallerReference(raw)).toEqual(classifyCallerReference(raw));
    }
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
    expect(presentCallerReference("http://example.com/tmp/a").ok).toBe(true);
  });

  it("keeps unresolved references as unknown instead of dropping them", () => {
    for (const raw of [
      "",
      "/",
      "relative/a",
      " /tmp/a",
      "//example.com/a",
      "ftp://example.com/a",
      "File:///tmp/a",
      "C:/Windows",
      "API_SECRET",
    ]) {
      const result = presentCallerReference(raw);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toEqual({ kind: "unknown", raw });
        expect(result.value).not.toHaveProperty("absent");
        expect(result.value).not.toHaveProperty("foreign");
        expect(result.value).not.toHaveProperty("aligned");
      }
    }
  });

  it("does not infer secrecy from the text the caller wrote", () => {
    const path = presentCallerReference("/tmp/secret-token");
    expect(path).toEqual({
      ok: true,
      value: {
        kind: "filesystem",
        absolute: true,
        raw: "/tmp/secret-token",
      },
    });
    expect(path).not.toHaveProperty("value.sensitive");

    const credential = presentCallerReference("http://user:pass@example.com/a");
    expect(credential).toEqual({
      ok: true,
      value: { kind: "http", raw: "http://user:pass@example.com/a" },
    });
    expect(credential).not.toHaveProperty("value.sensitive");
  });

  it("rejects NUL and retains the original text", () => {
    const raw = "/tmp/\0app";
    expect(presentCallerReference(raw)).toEqual({
      ok: false,
      error: { code: "nul", raw },
    });
  });
});
