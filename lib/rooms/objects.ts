import type { ObjectPart, Point, Polygon, RoomObject } from "./types";

export const box = (x: number, y: number, w: number, h: number): Polygon => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const oval = (x: number, y: number, rx: number, ry: number): Polygon => Array.from({ length: 20 }, (_, i) => [x + Math.cos(i * Math.PI / 10) * rx, y + Math.sin(i * Math.PI / 10) * ry] as const);
export const part = (outline: Polygon, holes?: readonly Polygon[]): ObjectPart => ({ outline, holes });
export const foliage = (outline: Polygon): ObjectPart => ({ outline, material: "foliage" });
export const furniture = (id: string, footprint: Polygon, frontEdge: Polygon, ...parts: ObjectPart[]): RoomObject => ({
  id, plane: "furniture", footprint: [footprint], frontEdge, parts,
});
export const mounted = (id: string, ...parts: ObjectPart[]): RoomObject => ({ id, plane: "wall", footprint: [], parts });
export const floorObject = (id: string, outline: Polygon): RoomObject => ({ id, plane: "floor", footprint: [], parts: [part(outline)] });

export function frontDepth(object: RoomObject, x: number) {
  const edge = object.frontEdge;
  if (!edge?.length) return -Infinity;
  if (x <= edge[0][0]) return edge[0][1];
  for (let i = 1; i < edge.length; i++) {
    const [ax, ay] = edge[i - 1], [bx, by] = edge[i];
    if (x <= bx) return ay + (by - ay) * (x - ax) / (bx - ax || 1);
  }
  return edge[edge.length - 1][1];
}

export function occludesPlayer(object: RoomObject, feet: Point) {
  return object.plane === "furniture" && feet.y < frontDepth(object, feet.x);
}

/** Remove the warm floor/wall seen through leaf gaps, preserving the original leaf pixels. */
export function foliageAlpha(r: number, g: number, b: number) {
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  return clamp((g - b - 12) / 10) * clamp((g - r * 0.82) / 10);
}

export function roomScale(width: number, height: number, roomWidth: number, roomHeight: number, follow: boolean) {
  // Cover the actual canvas, including fractional-size / DPR rounding at its edges.
  return Math.max(width / roomWidth, height / roomHeight, follow ? 0.67 : 0);
}
