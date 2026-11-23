import { roomScale } from "./objects";
import type { Point } from "./types";

type CameraInput = {
  width: number;
  height: number;
  scaleHeight?: number;
  roomWidth: number;
  roomHeight: number;
  avatarHeight: number;
  position: Point;
};

function constrain(value: number, total: number, extent: number) {
  return extent >= total ? total / 2 : Math.max(extent / 2, Math.min(total - extent / 2, value));
}

/** Cover the viewport, following the player only along axes that are cropped. */
export function roomCamera({ width, height, scaleHeight = height, roomWidth, roomHeight, avatarHeight, position }: CameraInput) {
  const compact = width < 768 || (width < 1024 && scaleHeight < 500);
  const scale = roomScale(width, Math.max(height, scaleHeight), roomWidth, roomHeight, compact);
  const visibleWidth = width / scale, visibleHeight = height / scale;
  return {
    scale,
    x: constrain(position.x, roomWidth, visibleWidth),
    y: constrain(position.y - avatarHeight * 0.42, roomHeight, visibleHeight),
  };
}
