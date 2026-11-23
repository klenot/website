import { describe, expect, it } from "vitest";
import { rooms } from "./definitions";
import { buildGrid, clearSegment, distance, findPath, isWalkable, movePlayer, nearestHotspot } from "./navigation";
import { createVisit, stopPlayer } from "./session";
import type { RoomDefinition } from "./types";

describe.each(Object.values(rooms))("$id navigation", room => {
  const grid = buildGrid(room);
  it("has a walkable spawn and reachable interaction approach points", () => {
    expect(isWalkable(room, room.spawn)).toBe(true);
    for (const hotspot of room.hotspots) {
      expect(isWalkable(room, hotspot.approach), hotspot.id).toBe(true);
      const path = findPath(grid, room.spawn, hotspot.approach);
      expect(distance(path.at(-1) ?? room.spawn, hotspot.approach), hotspot.id).toBeLessThan(1);
      let previous = room.spawn;
      for (const point of path) {
        expect(clearSegment(room, previous, point), hotspot.id).toBe(true);
        previous = point;
      }
    }
  });
  it("stops at a reachable location for walls and furniture", () => {
    for (const requested of [{ x: -500, y: -500 }, { x: room.width * 2, y: room.height * 2 }, ...room.objects.flatMap(object => object.footprint).map(p => ({ x: p[0][0], y: p[0][1] }))]) {
      let previous = room.spawn;
      for (const point of findPath(grid, room.spawn, requested)) {
        expect(isWalkable(room, point)).toBe(true);
        expect(clearSegment(room, previous, point)).toBe(true);
        previous = point;
      }
    }
  });
  it("shows exactly the nearest eligible prompt", () => {
    for (const hotspot of room.hotspots) expect(nearestHotspot(room, hotspot.approach)?.id).toBe(hotspot.id);
    expect(nearestHotspot(room, { x: -100, y: -100 })).toBeNull();
  });
});

const testRoom: RoomDefinition = { ...rooms.office, width: 600, height: 600,
  floor: [[0, 0], [600, 0], [600, 600], [0, 600]],
  objects: [{ id: "wall", plane: "furniture", footprint: [[[280, 0], [320, 0], [320, 600], [280, 600]]], parts: [] }], spawn: { x: 100, y: 300 } };

it("does not cross a disconnected obstacle even when the destination is walkable", () => {
  const route = findPath(buildGrid(testRoom), testRoom.spawn, { x: 500, y: 300 });
  expect(route.length).toBeGreaterThan(0);
  expect(route.every(p => p.x < 280)).toBe(true);
});

it("replaces movement immediately, normalizes diagonal speed, and remembers rooms independently", () => {
  const visit = createVisit();
  const grid = buildGrid({ ...testRoom, objects: [] });
  visit.office.position = { x: 100, y: 300 };
  visit.office.path = [{ x: 500, y: 300 }];
  movePlayer(visit.office, grid, 0.02);
  visit.office.path = [{ x: 50, y: 300 }];
  movePlayer(visit.office, grid, 0.02);
  expect(visit.office.position.x).toBeCloseTo(100);
  const before = { ...visit.office.position };
  movePlayer(visit.office, grid, 0.02, { x: 1, y: 1 });
  expect(distance(before, visit.office.position)).toBeCloseTo(245 * 0.02);
  expect(visit.office.path).toEqual([]);
  const saved = { ...visit.office.position };
  stopPlayer(visit.office);
  visit.home.position.x += 20;
  expect(visit.office.position).toEqual(saved);
  expect(createVisit().office.position).toEqual(rooms.office.spawn);
});
