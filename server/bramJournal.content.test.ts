import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectRoot = resolve(import.meta.dirname, "..");
const journalPage = readFileSync(resolve(projectRoot, "client/src/pages/BramJournal.tsx"), "utf8");
const journalStyles = readFileSync(resolve(projectRoot, "client/src/pages/BramJournal.css"), "utf8");
const app = readFileSync(resolve(projectRoot, "client/src/App.tsx"), "utf8");
const chronicle = readFileSync(resolve(projectRoot, "client/src/pages/Chronicle.tsx"), "utf8");

describe("布拉姆・銅弦的樂譜日記", () => {
  it("保留完整冒險段落與可追蹤的未完線索", () => {
    expect(journalPage).toContain("凡達林的第一拍");
    expect(journalPage).toContain("阿巴索祭壇上的壞和弦");
    expect(journalPage).toContain("知道何時收起斧頭");
    expect(journalPage).toContain("仍候遠行者叩響");
    expect(journalPage).toContain("達茲林與諾布斯");
    expect(journalPage).toContain("傳訊石");
    expect(journalPage).toContain("升至 2 級");
  });

  it("將日記提供為獨立頁面，並從主編年史提供入口", () => {
    expect(app).toContain('window.location.pathname === "/bram"');
    expect(app).toContain("<BramJournal />");
    expect(chronicle).toContain('href="/bram"');
    expect(chronicle).toContain("布拉姆日記");
  });

  it("使用羊皮紙、五線譜、行動版導覽與無障礙焦點樣式", () => {
    expect(journalStyles).toContain(".bram-score-paper");
    expect(journalStyles).toContain("background-size: 100% 82px");
    expect(journalStyles).toContain(".bram-mobile-nav");
    expect(journalStyles).toContain(":focus-visible");
    expect(journalStyles).toContain("prefers-reduced-motion");
  });
});
