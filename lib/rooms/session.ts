import { rooms } from "./definitions";
import type { PlayerState, RoomId } from "./types";

export function createVisit(): Record<RoomId, PlayerState> {
  const player = (id: RoomId): PlayerState => ({
    position: { ...rooms[id].spawn }, facing: "s", path: [], moving: false, distanceWalked: 0,
  });
  return { office: player("office"), home: player("home") };
}

export function stopPlayer(player: PlayerState) {
  player.path = [];
  player.moving = false;
}
