import { describe, expect, it } from "vitest";
import { roomCamera } from "./camera";
import { rooms } from "./definitions";

describe.each(Object.values(rooms))("$id full-screen camera", room => {
  const camera = (width: number, height: number, position = room.spawn, scaleHeight = height) => roomCamera({
    width, height, scaleHeight, position,
    roomWidth: room.width, roomHeight: room.height, avatarHeight: room.avatarHeight,
  });

  it.each([[390, 844], [844, 390], [768, 1024], [1440, 900], [3440, 1440]])(
    "keeps every approach point in view without exposing image edges at %i × %i", (width, height) => {
      for (const hotspot of room.hotspots) {
        const view = camera(width, height, hotspot.approach);
        const halfWidth = width / view.scale / 2, halfHeight = height / view.scale / 2;
        expect(view.x - halfWidth).toBeGreaterThanOrEqual(-0.001);
        expect(view.x + halfWidth).toBeLessThanOrEqual(room.width + 0.001);
        expect(view.y - halfHeight).toBeGreaterThanOrEqual(-0.001);
        expect(view.y + halfHeight).toBeLessThanOrEqual(room.height + 0.001);
        expect(Math.abs(hotspot.approach.x - view.x)).toBeLessThanOrEqual(halfWidth);
        expect(Math.abs(hotspot.approach.y - view.y)).toBeLessThanOrEqual(halfHeight);
      }
    },
  );

  it("follows vertical movement on an ultrawide screen", () => {
    const high = camera(3440, 1000, { x: room.width / 2, y: 350 });
    const low = camera(3440, 1000, { x: room.width / 2, y: 850 });
    expect(low.y).toBeGreaterThan(high.y);
    expect(low.x).toBeCloseTo(high.x);
  });

  it("keeps zoom constant when the mobile browser toolbar changes height", () => {
    const toolbarShown = camera(390, 740, room.spawn, 844);
    const toolbarHidden = camera(390, 844, room.spawn, 844);
    expect(toolbarShown.scale).toBe(toolbarHidden.scale);
  });

  it("centers the room when its full aspect ratio fits", () => {
    const view = camera(room.width, room.height);
    expect(view).toEqual({ x: room.width / 2, y: room.height / 2, scale: 1 });
  });
});
