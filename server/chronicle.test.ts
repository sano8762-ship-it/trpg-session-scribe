import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/Chronicle.tsx"), "utf8");
const sectionStart = source.indexOf("const sections: Section[] = [");
const sectionEnd = source.indexOf("\n];", sectionStart);
const sectionSource = source.slice(sectionStart, sectionEnd);
const chapters = Array.from(
  sectionSource.matchAll(/id: "([^"]+)",\s*numeral: "([^"]+)",\s*title: "([^"]+)"/g),
  ([, id, numeral, title]) => ({ id, numeral, title }),
);

describe("《我們的凡達林》章節編排", () => {
  it("依序收錄2026-10-23團錄的六章，且章節識別碼不重複", () => {
    expect(chapters.slice(16, 22)).toEqual([
      { id: "mine-rails", numeral: "十七", title: "老礦軌與矮人遺骸" },
      { id: "burning-drill", numeral: "十八", title: "燃燒的鑽頭" },
      { id: "obsidian-sanctuary", numeral: "十九", title: "熔岩之上的聖所" },
      { id: "crystal-forerunner", numeral: "二十", title: "被水晶牽引的先驅" },
      { id: "voices-and-prisoners", numeral: "二十一", title: "哭聲、碎片與囚徒" },
      { id: "return-to-phandalin", numeral: "二十二", title: "帶著倖存者回家" },
    ]);
    expect(new Set(chapters.map(chapter => chapter.id)).size).toBe(chapters.length);
  });

  it("更新連續書寫提示至第四十八章", () => {
    expect(source).toContain("第四十八章尚未落筆");
    expect(source).not.toContain("第三十一章尚未落筆");
  });
});
