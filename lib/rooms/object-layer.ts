import { foliageAlpha } from "./objects";
import type { Polygon, RoomObject } from "./types";

function trace(context: CanvasRenderingContext2D, polygon: Polygon) {
  polygon.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
  context.closePath();
}

/** Each prop owns an independent transparent texture, in the source artwork's coordinates. */
export function prepareObjectLayer(image: HTMLImageElement, object: RoomObject) {
  const points = object.parts.flatMap(part => part.outline);
  const x = Math.floor(Math.min(...points.map(point => point[0])));
  const y = Math.floor(Math.min(...points.map(point => point[1])));
  const width = Math.ceil(Math.max(...points.map(point => point[0])) - x);
  const height = Math.ceil(Math.max(...points.map(point => point[1])) - y);
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const context = canvas.getContext("2d")!;
  for (const part of object.parts) {
    // Foliage has a separate alpha pass so gaps and split leaves don't contain floor pixels.
    const target = part.material === "foliage" ? document.createElement("canvas") : canvas;
    if (target !== canvas) { target.width = width; target.height = height; }
    const ctx = target === canvas ? context : target.getContext("2d", { willReadFrequently: true })!;
    ctx.save();
    ctx.translate(-x, -y);
    ctx.beginPath();
    trace(ctx, part.outline);
    part.holes?.forEach(hole => trace(ctx, hole));
    ctx.clip("evenodd");
    ctx.drawImage(image, 0, 0);
    ctx.restore();
    if (target !== canvas) {
      const pixels = ctx.getImageData(0, 0, width, height);
      for (let i = 0; i < pixels.data.length; i += 4) {
        if (pixels.data[i + 3]) pixels.data[i + 3] *= foliageAlpha(pixels.data[i], pixels.data[i + 1], pixels.data[i + 2]);
      }
      ctx.putImageData(pixels, 0, 0);
      context.drawImage(target, 0, 0);
    }
  }
  return { canvas, object, x, y };
}
