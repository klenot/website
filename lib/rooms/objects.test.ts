import { describe, expect, it } from "vitest";
import { rooms } from "./definitions";
import { contains, isWalkable } from "./navigation";
import { foliageAlpha, frontDepth, occludesPlayer, roomScale } from "./objects";
import type { Point, RoomObject } from "./types";

const object = (id: string) => rooms.home.objects.find(item => item.id === id)!;
const insideSilhouette = (item: RoomObject, point: Point) => item.parts.some(part =>
  contains(point, part.outline) && !part.holes?.some(hole => contains(point, hole)));

it("never puts the carpet or wall-mounted TV in front of the avatar", () => {
  for (const id of ["checkered-rug", "television"]) {
    for (const feet of [{ x: 300, y: 500 }, { x: 425, y: 590 }, { x: 850, y: 700 }]) {
      expect(occludesPlayer(object(id), feet)).toBe(false);
    }
    expect(object(id).footprint).toEqual([]);
  }
});

it("uses the sloped furniture edge instead of hiding someone standing beside its far end", () => {
  const sofa = object("sofa");
  expect(frontDepth(sofa, 760)).toBeLessThan(700);
  expect(occludesPlayer(sofa, { x: 760, y: 700 })).toBe(false);
  expect(occludesPlayer(sofa, { x: 400, y: 780 })).toBe(true);
  expect(occludesPlayer(object("tv-cabinet"), { x: 510, y: 590 })).toBe(false);
  expect(occludesPlayer(object("bookcase"), { x: 1350, y: 550 })).toBe(false);
});

it("keeps exposed carpet and the space between table legs out of furniture textures", () => {
  const carpet = { x: 425, y: 590 };
  expect(isWalkable(rooms.home, carpet)).toBe(true);
  expect(insideSilhouette(object("sofa"), carpet)).toBe(false);
  // Rug pixels along the TV-facing cushions used to be included in the sofa layer.
  for (const [x, y] of [[430, 620], [450, 609], [500, 578], [635, 496]]) {
    expect(insideSilhouette(object("sofa"), { x, y })).toBe(false);
  }
  for (const [x, y] of [[450, 630], [500, 592], [600, 526]]) {
    expect(insideSilhouette(object("sofa"), { x, y })).toBe(true);
  }
  expect(insideSilhouette(object("end-table"), { x: 402, y: 804 })).toBe(false);
  expect(insideSilhouette(object("bookcase"), { x: 1500, y: 580 })).toBe(false);
});

it("keeps plants behind someone in front of the pot and removes floor pixels in leaf gaps", () => {
  expect(occludesPlayer(object("front-plant"), { x: 1377, y: 860 })).toBe(true);
  expect(occludesPlayer(object("front-plant"), { x: 1377, y: 920 })).toBe(false);
  expect(foliageAlpha(205, 161, 119)).toBe(0); // warm timber floor
  expect(foliageAlpha(178, 171, 168)).toBe(0); // grey office floor
  expect(foliageAlpha(88, 102, 31)).toBe(1); // leaf
});

describe.each(Object.values(rooms))("$id scene", room => {
  it("has independent unique objects with valid depth edges", () => {
    expect(new Set(room.objects.map(item => item.id)).size).toBe(room.objects.length);
    for (const item of room.objects) {
      expect(item.parts.length, item.id).toBeGreaterThan(0);
      if (item.plane !== "furniture") continue;
      expect(item.frontEdge?.length, item.id).toBeGreaterThanOrEqual(2);
      item.frontEdge?.forEach(([x], index, edge) => {
        if (index) expect(x, item.id).toBeGreaterThanOrEqual(edge[index - 1][0]);
      });
    }
  });
  it("fills the frame at wide, tall and fractional canvas sizes", () => {
    for (const [width, height] of [[1382, 682], [1500, 880], [2540, 1080], [364, 682], [786, 278.8], [1318.4, 878.6]]) {
      const scale = roomScale(width, height, room.width, room.height, width < 768);
      expect(room.width * scale).toBeGreaterThanOrEqual(width - 0.0001);
      expect(room.height * scale).toBeGreaterThanOrEqual(height - 0.0001);
    }
  });
});
