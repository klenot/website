import { expect, it } from "vitest";
import { dotPatterns } from "./dotPatterns";

it("connects every dot to a nearby, distinct point, including across grid boundaries", () => {
  for (const pattern of dotPatterns) {
    const connected = new Set<string>();
    const lengths: number[] = [];
    // Include a full tile around the sample so incoming edges are counted.
    for (let row = -32; row < 32; row++) {
      for (let col = -32; col < 32; col++) {
        const a = pattern(col, row);
        for (const offset of a.links) {
          const x = col + offset.x, y = row + offset.y;
          const b = pattern(x, y);
          lengths.push(Math.hypot(a.x - b.x, a.y - b.y));
          connected.add(`${col},${row}`);
          connected.add(`${x},${y}`);
        }
      }
    }
    expect(Math.min(...lengths)).toBeGreaterThan(0);
    expect(Math.max(...lengths)).toBeLessThan(2);
    const missing: string[] = [];
    for (let y = -16; y < 16; y++) {
      for (let x = -16; x < 16; x++) {
        if (!connected.has(`${x},${y}`)) missing.push(`${x},${y}`);
      }
    }
    expect(missing).toEqual([]);
  }
});
