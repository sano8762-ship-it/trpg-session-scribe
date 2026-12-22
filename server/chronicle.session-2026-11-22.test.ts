import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ts from "typescript";

const source = readFileSync(new URL("../client/src/pages/Chronicle.tsx", import.meta.url), "utf8");
const tree = ts.createSourceFile("Chronicle.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let sections: ts.ArrayLiteralExpression | undefined;
function findSections(node: ts.Node): void {
  if (ts.isVariableDeclaration(node) && node.name.getText(tree) === "sections" && node.initializer && ts.isArrayLiteralExpression(node.initializer)) {
    sections = node.initializer;
  }
  ts.forEachChild(node, findSections);
}
findSections(tree);
function literal(node: ts.Expression): unknown {
  if (ts.isStringLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(element => literal(element as ts.Expression));
  if (ts.isObjectLiteralExpression(node)) {
    return Object.fromEntries(node.properties.filter(ts.isPropertyAssignment).map(property => [property.name.getText(tree), literal(property.initializer)]));
  }
  throw new Error(`Unsupported chapter data: ${node.getText(tree)}`);
}
const chapters = sections!.elements.map(element => literal(element as ts.Expression)) as Array<{
  id: string;
  numeral: string;
  title: string;
  paragraphs: string[];
  illustration?: unknown;
}>;
const additions = chapters.filter(chapter => chapter.id.startsWith("session-2026-11-22-"));

describe("2026-11-22 approved journal update", () => {
  it("retains the previous 22 chapters byte-for-byte", () => {
    const legacy = source.replace(/\r\n/g, "\n").split("const sections: Section[] = [")[1].split('\n  {\n    id: "session-2026-11-22-1"')[0]
      // 定稿配圖是後來加的單行欄位；拿掉它之後，原文仍須一字不差。
      .replace(/^ {4}illustration: \{ src: "\/images\/chronicle\/.*\r?\n/gm, "");
    expect(createHash("sha256").update(legacy).digest("hex").startsWith("59e7a5635d9d")).toBe(true);
    expect(chapters).toHaveLength(47);
  });
  it("adds eight numbered chapters with distinct anchors", () => {
    expect(additions.map(chapter => chapter.numeral)).toEqual(["二十三", "二十四", "二十五", "二十六", "二十七", "二十八", "二十九", "三十"]);
    expect(additions.map(chapter => chapter.title)).toEqual([
      "回到凡達林", "格溫與古老的矮人遺址", "沿著足跡尋找皮普", "山丘下的矮人舊居",
      "杜馬索因的神龕與亡者遺言", "把皮普送回家", "帶著怪物殘骸去找格溫", "果園裡的異變",
    ]);
    expect(new Set(chapters.map(chapter => chapter.id)).size).toBe(47);
    expect(additions.every(chapter => chapter.paragraphs.length > 0)).toBe(true);
  });
  it("includes approved narrative but excludes editing notes", () => {
    const prose = additions.flatMap(chapter => chapter.paragraphs).join("\n");
    expect(prose).toContain("我高舉戰鎚");
    expect(prose).toContain("我們決定去找哈利亞");
    expect(prose).not.toContain("校稿備註");
    expect(prose).not.toContain("長休");
    expect(prose).not.toContain("——");
    expect(additions.map(chapter => (chapter.illustration as { src: string }).src)).toEqual(
      [23, 24, 25, 26, 27, 28, 29, 30].map(n => `/images/chronicle/ch${n}.webp`),
    );
  });
  it("records the shop conversation in Haldrin's voice rather than editorial instructions", () => {
    const shopChapter = additions.find(chapter => chapter.title === "帶著怪物殘骸去找格溫");
    const shopProse = shopChapter?.paragraphs.join("\n") ?? "";
    expect(shopProse).toContain("瓦里斯換了一把彎刀");
    expect(shopProse).toContain("其他東西還得等消息回來，才知道有沒有著落");
    expect(shopProse).not.toContain("我不會把它們寫成");
    expect(shopProse).not.toContain("稿件");
  });
  it("moves the continuation prompt beyond chapter 47", () => {
    expect(source).toContain("第四十八章尚未落筆");
    expect(source).not.toContain("第三十一章尚未落筆");
  });
});
