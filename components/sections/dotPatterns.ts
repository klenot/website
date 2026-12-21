type Point = { x: number; y: number };
type Pattern = (column: number, row: number) => Point & { links: Point[] };

const across = [{ x: 1, y: 0 }];
const mesh = [...across, { x: 0, y: 1 }];

// Motifs use a unit square. Each repeats across the board at the grid's density.
function tile(points: Point[], connect: (a: Point, b: Point) => boolean): Pattern {
  const side = Math.sqrt(points.length);
  if (!Number.isInteger(side)) throw new Error("A dot tile must fill a square grid");
  const sorted = new Array<Point>(points.length);

  // Split both the motif and its grid along the longer axis to keep motion local.
  function match(group: Point[], width: number, height: number, start: number) {
    if (group.length === 1) {
      sorted[start] = group[0];
    } else if (width >= height) {
      const left = Math.floor(width / 2);
      group.sort((a, b) => a.x - b.x);
      match(group.slice(0, left * height), left, height, start);
      match(group.slice(left * height), width - left, height, start + left);
    } else {
      const top = Math.floor(height / 2);
      group.sort((a, b) => a.y - b.y);
      match(group.slice(0, top * width), width, top, start);
      match(group.slice(top * width), width, height - top, start + top * side);
    }
  }
  match(points, side, side, 0);

  // Store each edge once as a grid offset, independent of the viewport.
  const links = sorted.map((a, i) => {
    const offsets: Point[] = [];
    for (let j = i + 1; j < sorted.length; j++) {
      if (connect(a, sorted[j])) {
        offsets.push({ x: j % side - i % side, y: Math.floor(j / side) - Math.floor(i / side) });
      }
    }
    return offsets;
  });
  return (x, y) => {
    const left = Math.floor(x / side + .5) * side - Math.floor(side / 2);
    const top = Math.floor(y / side) * side;
    const i = (y - top) * side + x - left;
    const p = sorted[i];
    return { x: left + side * p.x - .5, y: top + side * p.y - .5, links: links[i] };
  };
}

function within(distance: number) {
  return (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) <= distance;
}

function sierpinski(vertices: Point[], scale: number, depth: number) {
  let points = [{ x: .5, y: .5 }];
  for (let i = 0; i < depth; i++) {
    points = vertices.flatMap(v => points.map(p => ({
      x: v.x + (p.x - v.x) * scale,
      y: v.y + (p.y - v.y) * scale,
    })));
  }
  return tile(points, within(1.05 * scale ** depth));
}

const triangle = sierpinski([{ x: .5, y: .04 }, { x: 0, y: .94 }, { x: 1, y: .94 }], .5, 4);
const carpet = sierpinski(Array.from({ length: 9 }, (_, i) => ({
  x: (i % 3) / 2, y: Math.floor(i / 3) / 2,
})).filter((_, i) => i !== 4), 1 / 3, 2);

function snowflake() {
  const points: Point[] = [];
  function edge(x: number, y: number, length: number, angle: number, depth: number) {
    const turns = depth ? [0, -1, 1, 0] : [0, 0, 0];
    for (const turn of turns) {
      const direction = angle + turn * Math.PI / 3;
      const dx = Math.cos(direction) * length / 3;
      const dy = Math.sin(direction) * length / 3;
      if (depth) edge(x, y, length / 3, direction, depth - 1);
      else points.push({ x, y });
      x += dx;
      y += dy;
    }
  }
  for (let i = 0; i < 3; i++) {
    const a = i * 2 * Math.PI / 3;
    edge(.5 + .47 * Math.sin(a), .5 - .47 * Math.cos(a), .47 * Math.sqrt(3), a + Math.PI / 3, 2);
  }
  return tile(points, within(.031));
}

function rings() {
  const points: Point[] = [];
  for (let i = 0; i < 8; i++) {
    const radius = (i + .5) / 16;
    const count = 8 * i + 4;
    for (let j = 0; j < count; j++) {
      const a = 2 * Math.PI * j / count;
      points.push({ x: .5 + radius * Math.cos(a), y: .5 + radius * Math.sin(a) });
    }
  }
  return tile(points, within(.05));
}

function tree() {
  const points: Point[] = [];
  const parents = new Map<Point, Point>();
  const counts = [8, 8, 8, 5, 4, 3];
  function branch(parent: Point, angle: number, depth: number) {
    const count = counts[depth];
    if (!count) return;
    const length = .34 * .64 ** depth;
    for (let i = 0; i < count; i++) {
      const point = {
        x: parent.x + Math.sin(angle) * length / count,
        y: parent.y - Math.cos(angle) * length / count,
      };
      parents.set(point, parent);
      points.push(point);
      parent = point;
    }
    branch(parent, angle - Math.PI / 4, depth + 1);
    branch(parent, angle + Math.PI / 4, depth + 1);
  }
  branch({ x: .5, y: 1 }, 0, 0);
  return tile(points, (a, b) => parents.get(a) === b || parents.get(b) === a);
}

export const dotPatterns: Pattern[] = [
  triangle,
  (x, y) => ({ x: x + .8 * Math.sin(y / 3), y: y + 1.8 * Math.sin(x / 4 + y / 6), links: across }),
  snowflake(),
  carpet,
  rings(),
  (x, y) => ({ x: x + 1.2 * Math.sin(y / 2), y: y + 1.2 * Math.sin(x / 2), links: mesh }),
  tree(),
  (x, y) => {
    const r = Math.hypot(x, y);
    const scale = 1 + .85 * Math.sin(r) / (r || 1);
    return { x: x * scale, y: y * scale, links: across };
  },
];
