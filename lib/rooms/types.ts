export type Point = { x: number; y: number };
export type Polygon = readonly (readonly [number, number])[];
export type RoomId = "office" | "home";
export type Direction = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw";
export type Hotspot = {
  id: string;
  label: string;
  hitArea: Polygon;
  approach: Point;
  anchor: Point;
  radius: number;
  action: { kind: "inspect" } | { kind: "door"; room: RoomId };
};
export type ObjectPart = {
  outline: Polygon;
  holes?: readonly Polygon[];
  material?: "foliage";
};
export type RoomObject = {
  id: string;
  plane: "floor" | "wall" | "furniture";
  /** Only the volume occupied on the floor; empty for walkable or mounted objects. */
  footprint: readonly Polygon[];
  /** Visible object pixels, with gaps between legs/leaves kept transparent. */
  parts: readonly ObjectPart[];
  /** Left-to-right front floor edge. Interpolated at the avatar's feet, not a room-wide Y. */
  frontEdge?: Polygon;
};
export type RoomDefinition = {
  id: RoomId;
  label: string;
  subtitle: string;
  image: string;
  poster: string;
  width: number;
  height: number;
  avatarHeight: number;
  spawn: Point;
  floor: Polygon;
  objects: readonly RoomObject[];
  hotspots: readonly Hotspot[];
};
export type PlayerState = {
  position: Point;
  facing: Direction;
  path: Point[];
  moving: boolean;
  distanceWalked: number;
};
