import type { Direction, Hotspot, PlayerState, Point, Polygon, RoomDefinition } from "./types";

export const CELL = 20;
export const PLAYER_RADIUS = 15;
export const WALK_SPEED = 245;
export const DIRECTIONS: Direction[] = ["n", "ne", "e", "se", "s", "sw", "w", "nw"];
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export function contains(point: Point, polygon: Polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [ax, ay] = polygon[i];
    const [bx, by] = polygon[j];
    if ((ay > point.y) !== (by > point.y) && point.x < (bx - ax) * (point.y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

function edgeDistance(p: Point, polygon: Polygon) {
  let nearest = Infinity;
  for (let i = 0; i < polygon.length; i++) {
    const [ax, ay] = polygon[i];
    const [bx, by] = polygon[(i + 1) % polygon.length];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.y - ay) * dy) / (dx * dx + dy * dy || 1)));
    nearest = Math.min(nearest, Math.hypot(p.x - ax - t * dx, p.y - ay - t * dy));
  }
  return nearest;
}

export function isWalkable(room: RoomDefinition, p: Point, radius = PLAYER_RADIUS) {
  return contains(p, room.floor) && edgeDistance(p, room.floor) >= radius &&
    room.objects.every(object => object.footprint.every(poly => !contains(p, poly) && edgeDistance(p, poly) >= radius));
}

export function clearSegment(room: RoomDefinition, a: Point, b: Point) {
  const steps = Math.max(1, Math.ceil(distance(a, b) / 5));
  for (let i = 0; i <= steps; i++) {
    if (!isWalkable(room, { x: a.x + (b.x - a.x) * i / steps, y: a.y + (b.y - a.y) * i / steps })) return false;
  }
  return true;
}

export type NavigationGrid = { room: RoomDefinition; columns: number; rows: number; walkable: Uint8Array; points: Point[] };
export function buildGrid(room: RoomDefinition): NavigationGrid {
  const columns = Math.ceil(room.width / CELL), rows = Math.ceil(room.height / CELL);
  const points = Array.from({ length: columns * rows }, (_, id) => ({ x: (id % columns + 0.5) * CELL, y: (Math.floor(id / columns) + 0.5) * CELL }));
  return { room, columns, rows, points, walkable: Uint8Array.from(points.map(p => Number(isWalkable(room, p)))) };
}

/** A* with a closest-reachable fallback. Never crosses diagonal obstacle corners. */
export function findPath(grid: NavigationGrid, from: Point, requested: Point): Point[] {
  if (clearSegment(grid.room, from, requested)) return [requested];
  let start = -1, goal = -1, startDistance = Infinity, goalDistance = Infinity;
  for (let i = 0; i < grid.points.length; i++) {
    if (!grid.walkable[i]) continue;
    const sd = distance(grid.points[i], from), gd = distance(grid.points[i], requested);
    if (sd < startDistance && clearSegment(grid.room, from, grid.points[i])) { start = i; startDistance = sd; }
    if (gd < goalDistance) { goal = i; goalDistance = gd; }
  }
  if (start < 0 || goal < 0) return [];
  const open = new Set([start]);
  const closed = new Set<number>();
  const cost = new Float64Array(grid.points.length).fill(Infinity);
  const parents = new Int32Array(grid.points.length).fill(-1);
  cost[start] = 0;
  let best = start, bestDistance = distance(grid.points[start], requested);
  while (open.size) {
    let current = -1, score = Infinity;
    for (const id of open) {
      const next = cost[id] + distance(grid.points[id], grid.points[goal]);
      if (next < score) { score = next; current = id; }
    }
    const d = distance(grid.points[current], requested);
    if (d < bestDistance) { best = current; bestDistance = d; }
    if (current === goal) { best = current; break; }
    open.delete(current); closed.add(current);
    const x = current % grid.columns, y = Math.floor(current / grid.columns);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if ((!dx && !dy) || x + dx < 0 || x + dx >= grid.columns || y + dy < 0 || y + dy >= grid.rows) continue;
      const next = (y + dy) * grid.columns + x + dx;
      if (!grid.walkable[next] || closed.has(next)) continue;
      if (dx && dy && (!grid.walkable[y * grid.columns + x + dx] || !grid.walkable[(y + dy) * grid.columns + x])) continue;
      if (!clearSegment(grid.room, grid.points[current], grid.points[next])) continue;
      const nextCost = cost[current] + Math.hypot(dx, dy) * CELL;
      if (nextCost < cost[next]) { cost[next] = nextCost; parents[next] = current; open.add(next); }
    }
  }
  const route: Point[] = [];
  for (let at = best; at !== -1; at = parents[at]) route.unshift(grid.points[at]);
  if (best === goal && clearSegment(grid.room, grid.points[best], requested)) route.push(requested);
  // Remove redundant grid steps, but only along verified clear segments.
  const smooth: Point[] = [];
  let previous = from, cursor = 0;
  while (cursor < route.length) {
    let furthest = cursor;
    for (let i = cursor + 1; i < route.length; i++) {
      if (clearSegment(grid.room, previous, route[i])) furthest = i;
    }
    smooth.push(route[furthest]); previous = route[furthest]; cursor = furthest + 1;
  }
  return smooth.filter((p, i) => i > 0 || distance(p, from) > 1);
}

export function facingFor(dx: number, dy: number): Direction {
  return DIRECTIONS[(Math.round(Math.atan2(dx, -dy) / (Math.PI / 4)) + 8) % 8];
}

export function movePlayer(player: PlayerState, grid: NavigationGrid, dt: number, input: Point = { x: 0, y: 0 }) {
  const before = { ...player.position };
  const budget = WALK_SPEED * Math.min(Math.max(dt, 0), 0.05);
  if (input.x || input.y) {
    player.path = [];
    const n = Math.hypot(input.x, input.y);
    const delta = { x: input.x / n * budget, y: input.y / n * budget };
    const next = { x: before.x + delta.x, y: before.y + delta.y };
    if (clearSegment(grid.room, before, next)) player.position = next;
    else {
      const x = { x: before.x + delta.x, y: before.y };
      if (clearSegment(grid.room, before, x)) player.position = x;
      const y = { x: player.position.x, y: before.y + delta.y };
      if (clearSegment(grid.room, player.position, y)) player.position = y;
    }
  } else {
    let remaining = budget;
    while (player.path.length && remaining > 0) {
      const next = player.path[0], d = distance(player.position, next);
      const amount = Math.min(d, remaining);
      const point = d > 0 ? { x: player.position.x + (next.x - player.position.x) / d * amount, y: player.position.y + (next.y - player.position.y) / d * amount } : next;
      if (!clearSegment(grid.room, player.position, point)) { player.path = []; break; }
      player.position = point; remaining -= amount;
      if (d <= amount + 0.01) player.path.shift();
    }
  }
  const moved = distance(before, player.position);
  player.moving = moved > 0.01;
  if (player.moving) { player.facing = facingFor(player.position.x - before.x, player.position.y - before.y); player.distanceWalked += moved; }
}

export function nearestHotspot(room: RoomDefinition, position: Point): Hotspot | null {
  let closest: Hotspot | null = null, closestDistance = Infinity;
  for (const hotspot of room.hotspots) {
    const d = distance(position, hotspot.approach);
    if (d <= hotspot.radius && d < closestDistance) { closest = hotspot; closestDistance = d; }
  }
  return closest;
}
