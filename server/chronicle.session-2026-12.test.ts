import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ts from "typescript";

const source = readFileSync(new URL("../client/src/pages/Chronicle.tsx", import.meta.url), "utf8");
const tree = ts.createSourceFile("Chronicle.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let sections: ts.ArrayLiteralExpression | undefined;
function find(node: ts.Node): void {
  if (ts.isVariableDeclaration(node) && node.name.getText(tree) === "sections" && node.initializer && ts.isArrayLiteralExpression(node.initializer)) {
    sections = node.initializer;
  }
  ts.forEachChild(node, find);
}
find(tree);
function literal(node: ts.Expression): unknown {
  if (ts.isStringLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(e => literal(e as ts.Expression));
  if (ts.isObjectLiteralExpression(node)) {
    return Object.fromEntries(node.properties.filter(ts.isPropertyAssignment).map(p => [p.name.getText(tree), literal(p.initializer)]));
  }
  throw new Error(`Unsupported chapter data: ${node.getText(tree)}`);
}
const chapters = sections!.elements.map(e => literal(e as ts.Expression)) as Array<{
  id: string; numeral: string; title: string; paragraphs: string[]; illustration?: unknown;
}>;
const added = chapters.slice(30);
const bySession = (d: string) => added.filter(c => c.id.startsWith(`session-${d}-`));

describe("2026-12 三場團錄（12-07、12-14、12-21）", () => {
  it("接在第三十章之後，共 17 章，編號連續", () => {
    expect(added).toHaveLength(17);
    expect(chapters[29].numeral).toBe("三十");
    expect(added[0].numeral).toBe("三十一");
    expect(added[16].numeral).toBe("四十七");
    expect(new Set(chapters.map(c => c.id)).size).toBe(chapters.length);
  });
  it("三場依日期排序：12-07 八章、12-14 三章、12-21 六章", () => {
    expect(bySession("2026-12-07")).toHaveLength(8);
    expect(bySession("2026-12-14")).toHaveLength(3);
    expect(bySession("2026-12-21")).toHaveLength(6);
    expect(added.map(c => c.id.slice(8, 18))).toEqual([
      ...Array(8).fill("2026-12-07"), ...Array(3).fill("2026-12-14"), ...Array(6).fill("2026-12-21"),
    ]);
  });
  it("每章都有內文，沒有校稿備註、分隔線破折號，每章各一張定稿配圖", () => {
    const prose = added.flatMap(c => c.paragraphs).join("\n");
    expect(added.every(c => c.paragraphs.length > 0 && c.title.length > 0)).toBe(true);
    expect(prose).not.toContain("校稿");
    expect(prose).not.toContain("——");
    expect(added.map(c => (c.illustration as { src: string }).src)).toEqual(
      added.map((_, i) => `/images/chronicle/ch${31 + i}.webp`),
    );
  });
  it("12-14 的紀錄在戰鬥中途沒有聲音，章節據實停筆，不編造結局", () => {
    const last = bySession("2026-12-14").at(-1)!;
    expect(last.paragraphs.join("\n")).toContain("我的手稿在這裡缺了幾頁");
  });
});
