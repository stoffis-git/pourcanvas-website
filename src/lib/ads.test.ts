import { describe, expect, it } from "vitest";
import { adBreaks, wordCount } from "./ads";

const body = (n: number) => `<p>${"word ".repeat(n)}</p>`;

describe("adBreaks", () => {
  it("places the first ad after ~250 words, then every ~400, never after the last section", () => {
    expect([...adBreaks([100, 100, 100, 200, 200, 100, 300].map(body))]).toEqual([2, 4]);
  });

  it("moves an ad past an avoided index", () => {
    expect([...adBreaks([300, 100, 100].map(body), [0])]).toEqual([1]);
  });

  it("returns nothing for short pages", () => {
    expect(adBreaks([100, 100].map(body)).size).toBe(0);
  });

  it("counts words without tags", () => {
    expect(wordCount("<p>a <strong>b</strong></p><table><tr><td>c</td></tr></table>")).toBe(3);
  });
});
