import { describe, expect, it } from "vitest";
import { parseCollection, parseRun, sitePath, slugify } from "./schema";

describe("slugify", () => {
  it("matches the ids of the old /test-sites/ urls", () => {
    expect(slugify("gemini-3.5-flash(high)")).toBe("gemini-3-5-flash-high");
    expect(slugify("mimo-v2.5 pro")).toBe("mimo-v2-5-pro");
    expect(slugify("Qwen3.6-Plus")).toBe("qwen3-6-plus");
  });
});

describe("parseRun", () => {
  it("accepts a complete run", () => {
    const r = parseRun({ model: "GPT 5.7", stack: "react-vite", date: "2026-09-30", featured: "Aether" });
    expect(r.ok).toBe(true);
  });

  it("rejects unknown fields so the schema cannot drift", () => {
    const r = parseRun({ model: "x", stack: "vanilla-html", origin: "old" });
    expect(r).toEqual({ ok: false, errors: ['unbekanntes Feld "origin"'] });
  });

  it("rejects invalid stack and date", () => {
    const r = parseRun({ model: "x", stack: "vue", date: "30.09.2026" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toHaveLength(2);
  });

  it("takes optional screenshot hints within bounds", () => {
    expect(parseRun({ model: "x", stack: "react-vite", shotWait: 9000, shotScroll: 800 }).ok).toBe(true);
    expect(parseRun({ model: "x", stack: "react-vite", shotWait: -1 }).ok).toBe(false);
    expect(parseRun({ model: "x", stack: "react-vite", shotScroll: "800" }).ok).toBe(false);
  });

  it("no longer knows run statuses: only working sites are in the lab", () => {
    expect(parseRun({ model: "x", status: "failed", stack: "react-vite" })).toEqual({ ok: false, errors: ['unbekanntes Feld "status"'] });
  });
});

describe("parseCollection", () => {
  it("needs title, description and an integer order", () => {
    expect(parseCollection({ title: "A", description: "B", order: 1 }).ok).toBe(true);
    expect(parseCollection({ title: "A", description: "", order: 1.5 }).ok).toBe(false);
  });
});

it("builds the public artifact path", () => {
  expect(sitePath("websites", "opus5")).toBe("/sites/websites/opus5/");
});
