import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { labStats, loadLab } from "./load";

let base: string;
/** Lab-Wurzel; Standbilder liegen daneben in ../public/lab-shots. */
let root: string;

function write(path: string, content: string | object) {
  const full = join(root, path);
  mkdirSync(join(full, ".."), { recursive: true });
  writeFileSync(full, typeof content === "string" ? content : JSON.stringify(content));
}

function collection(slug = "websites") {
  write(`${slug}/collection.json`, { title: "Websites", description: "Loose prompt.", order: 1 });
  write(`${slug}/prompt.md`, "surprise me\n");
}

beforeEach(() => {
  base = mkdtempSync(join(tmpdir(), "lab-"));
  root = join(base, "lab");
  mkdirSync(root);
});
afterEach(() => rmSync(base, { recursive: true, force: true }));

describe("loadLab", () => {
  it("loads a consistent lab, featured first, then by name", () => {
    collection();
    for (const [slug, run] of Object.entries({
      zeta: { model: "Zeta", stack: "vanilla-html" },
      alpha: { model: "Alpha", stack: "react-vite" },
      star: { model: "Star", stack: "react-vite", featured: "Star site" },
    })) {
      write(`websites/runs/${slug}/run.json`, run);
      write(`websites/runs/${slug}/dist/index.html`, "<h1>hi</h1>");
    }
    write("../public/lab-shots/websites/zeta.jpg", "jpg");

    const { collections, errors } = loadLab(root);
    expect(errors).toEqual([]);
    expect(collections[0].prompt).toBe("surprise me");
    expect(collections[0].runs.map((r) => r.slug)).toEqual(["star", "alpha", "zeta"]);
    expect(collections[0].runs[2]).toMatchObject({ href: "/sites/websites/zeta/", shot: "/lab-shots/websites/zeta.jpg", files: 1 });
    expect(collections[0].runs[1].shot).toBeNull();
    expect(labStats(collections)).toEqual({ runs: 3, models: 3, prompts: 1 });
  });

  it("requires a working site for every run", () => {
    collection();
    write("websites/runs/a/run.json", { model: "A", stack: "react-vite" });
    expect(loadLab(root).errors).toEqual(["lab/websites/runs/a: dist/index.html fehlt — ins Lab kommen nur Läufe mit funktionierender Seite"]);
  });

  it("flags stray files, bad folder names, duplicates and build leftovers", () => {
    collection();
    write("notes.txt", "x");
    write("websites/runs/Bad_Name/run.json", { model: "A", stack: "react-vite" });
    write("websites/runs/a-copy/run.json", { model: "a", stack: "react-vite" });
    write("websites/runs/ok/run.json", { model: "OK", stack: "react-vite" });
    write("websites/runs/ok/dist/index.html", "x");
    write("websites/runs/ok/dist/node_modules/x.js", "x");
    write("websites/runs/ok/src/main.ts", "x");
    const { errors } = loadLab(root);
    expect(errors).toContain("lab/notes.txt: unerwartet (erlaubt: README.md und Sammlungsordner)");
    expect(errors).toContain("lab/websites/runs/Bad_Name: Ordnername muss kleingeschrieben-mit-bindestrich sein");
    expect(errors.some((e) => e.includes('Modell "a" gibt es schon'))).toBe(true);
    expect(errors).toContain("lab/websites/runs/ok/dist/node_modules: gehört nicht in ein Artefakt");
    expect(errors).toContain("lab/websites/runs/ok/src: unerwartet (erlaubt: run.json, dist/)");
  });

  it("reports missing collection files instead of crashing", () => {
    mkdirSync(join(root, "empty"));
    const { collections, errors } = loadLab(root);
    expect(collections).toEqual([]);
    expect(errors).toEqual(["lab/empty: collection.json fehlt", "lab/empty: prompt.md fehlt", "lab/empty: runs/ fehlt"]);
  });

  it("reports broken JSON with its path", () => {
    collection();
    write("websites/runs/a/run.json", "{ nope");
    expect(loadLab(root).errors[0]).toMatch(/^lab\/websites\/runs\/a\/run\.json: kein gültiges JSON/);
  });
});
