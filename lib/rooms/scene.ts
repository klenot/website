import { buildGrid, contains, DIRECTIONS, distance, findPath, isWalkable, movePlayer, nearestHotspot } from "./navigation";
import { stopPlayer } from "./session";
import { occludesPlayer } from "./objects";
import { roomCamera } from "./camera";
import { prepareObjectLayer } from "./object-layer";
import type { Hotspot, PlayerState, Point, RoomDefinition } from "./types";

const images = new Map<string, Promise<HTMLImageElement>>();
function loadImage(src: string) {
  const existing = images.get(src);
  if (existing) return existing;
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => { images.delete(src); reject(new Error(`Could not load ${src}`)); };
    image.src = src;
  });
  images.set(src, promise);
  return promise;
}

type SceneOptions = {
  canvas: HTMLCanvasElement;
  prompt: HTMLButtonElement;
  room: RoomDefinition;
  player: PlayerState;
  scaleReference?: HTMLElement;
  hud?: { top: HTMLElement | null; bottom: HTMLElement | null };
  onReady: () => void;
  onError: () => void;
  onNearby: (hotspot: Hotspot | null) => void;
  onActivate: (hotspot: Hotspot) => void;
  onMove: () => void;
};
export type SceneController = { destroy: () => void; walkTo: (hotspot: Hotspot) => void; activate: () => void };

export function createScene(options: SceneOptions): SceneController {
  const { canvas, prompt, room, player } = options;
  const context = canvas.getContext("2d");
  if (!context) { options.onError(); return { destroy() {}, walkTo() {}, activate() {} }; }
  const ctx = context;
  const grid = buildGrid(room);
  // Geometry can change during a live preview; don't strand a retained position inside a prop.
  if (!isWalkable(room, player.position)) {
    const nearest = grid.points.reduce((best, point, index) =>
      grid.walkable[index] && distance(point, player.position) < distance(best, player.position) ? point : best, room.spawn);
    player.position = { ...nearest };
    stopPlayer(player);
  }
  const keys = new Set<string>();
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let background: HTMLImageElement | null = null, atlas: HTMLImageElement | null = null;
  let objects: ReturnType<typeof prepareObjectLayer>[] = [];
  let width = 0, height = 0, scaleHeight = 0, ratio = 1;
  let promptHeight = 48, promptWidth = 170, topInset = 0, bottomInset = 48;
  const camera = { x: player.position.x, y: player.position.y - 100, scale: 1 };
  let alive = true, visible = false, frame = 0, lastTime = 0, lastDiagnostic = 0;
  let nearby: Hotspot | null = null, intent: Hotspot | null = null;
  let pointer: { x: number; y: number; id: number; time: number } | null = null;
  let marker: Point | null = null;

  const active = () => alive && visible && !document.hidden && !!background && !!atlas;
  const clearInput = () => { keys.clear(); pointer = null; };
  function updateCamera(dt: number, snap = false) {
    if (width <= 0 || height <= 0) return;
    const target = roomCamera({ width, height, scaleHeight,
      roomWidth: room.width, roomHeight: room.height, avatarHeight: room.avatarHeight, position: player.position });
    camera.scale = target.scale;
    const amount = snap || motionPreference.matches ? 1 : 1 - Math.exp(-dt * 9);
    camera.x += (target.x - camera.x) * amount;
    camera.y += (target.y - camera.y) * amount;
  }
  function project(point: Point) {
    return { x: (point.x - camera.x) * camera.scale + width / 2, y: (point.y - camera.y) * camera.scale + height / 2 };
  }
  function paint() {
    if (!background || !atlas || width <= 0 || height <= 0) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = "#e8e7e2";
    ctx.fillRect(0, 0, width, height);
    ctx.translate(width / 2, height / 2);
    ctx.scale(camera.scale, camera.scale);
    ctx.translate(-camera.x, -camera.y);
    ctx.drawImage(background, 0, 0, room.width, room.height);
    if (marker && player.path.length) {
      ctx.strokeStyle = "rgba(45, 58, 54, 0.6)";
      ctx.lineWidth = 2 / camera.scale;
      ctx.beginPath(); ctx.ellipse(marker.x, marker.y, 13, 6, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const perspective = Math.min(0.65 + player.position.y / room.height * 0.45, (player.position.y - 28) / room.avatarHeight);
    const size = room.avatarHeight / 224 * perspective;
    ctx.fillStyle = "rgba(25, 22, 20, 0.18)";
    ctx.beginPath(); ctx.ellipse(player.position.x, player.position.y - 3, 31 * size, 10 * size, 0, 0, Math.PI * 2); ctx.fill();
    const column = player.moving && !motionPreference.matches ? [1, 2, 3, 2][Math.floor(player.distanceWalked / 25) % 4] : 0;
    const row = DIRECTIONS.indexOf(player.facing);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(atlas, column * 128, row * 256, 128, 256,
      player.position.x - 64 * size, player.position.y - 242 * size, 128 * size, 256 * size);
    ctx.imageSmoothingEnabled = true;
    for (const layer of objects) {
      if (occludesPlayer(layer.object, player.position)) ctx.drawImage(layer.canvas, layer.x, layer.y);
    }
    if (nearby) {
      const point = project(nearby.anchor);
      const head = project({ x: player.position.x, y: player.position.y - 224 * size });
      // Keep the single prompt close to its object without covering Marek's face.
      if (Math.abs(point.x - head.x) < 155) point.y = Math.min(point.y, head.y - 12);
      const halfWidth = promptWidth / 2 + 8;
      prompt.style.left = `${Math.max(halfWidth, Math.min(width - halfWidth, point.x))}px`;
      prompt.style.top = `${Math.max(topInset + promptHeight, Math.min(height - bottomInset, point.y - 18))}px`;
    }
  }
  function updateNearby() {
    const next = nearestHotspot(room, player.position);
    if (next?.id !== nearby?.id) { nearby = next; options.onNearby(next); }
  }
  function tick(time: number) {
    frame = 0;
    if (!active()) return;
    const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
    lastTime = time;
    const input = { x: Number(keys.has("arrowright") || keys.has("d")) - Number(keys.has("arrowleft") || keys.has("a")),
      y: Number(keys.has("arrowdown") || keys.has("s")) - Number(keys.has("arrowup") || keys.has("w")) };
    movePlayer(player, grid, dt, input);
    updateCamera(dt);
    updateNearby();
    paint();
    if (time - lastDiagnostic > 100) {
      canvas.dataset.position = `${player.position.x.toFixed(1)},${player.position.y.toFixed(1)}`;
      canvas.dataset.facing = player.facing;
      canvas.dataset.walking = String(player.moving);
      lastDiagnostic = time;
    }
    if (intent && !player.path.length) {
      const target = intent;
      intent = null;
      if (distance(player.position, target.approach) <= target.radius && target.action.kind === "door") options.onActivate(target);
    }
    if (active()) frame = window.requestAnimationFrame(tick);
  }
  function syncActivity() {
    window.cancelAnimationFrame(frame); frame = 0; lastTime = 0;
    canvas.dataset.paused = String(!active());
    if (active()) frame = window.requestAnimationFrame(tick);
    else clearInput();
  }
  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const nextScaleHeight = options.scaleReference?.getBoundingClientRect().height ?? bounds.height;
    const frameChanged = width !== bounds.width || height !== bounds.height || scaleHeight !== nextScaleHeight;
    width = bounds.width; height = bounds.height;
    // The large viewport reference stays fixed as mobile toolbars retract.
    // Only the canvas bounds change; zoom stays constant throughout the reveal.
    scaleHeight = nextScaleHeight;
    promptHeight = prompt.offsetHeight || 48;
    promptWidth = prompt.offsetWidth || 170;
    topInset = options.hud?.top ? Math.max(0, options.hud.top.getBoundingClientRect().bottom - bounds.top) + 16 : 0;
    bottomInset = options.hud?.bottom ? Math.max(0, bounds.bottom - options.hud.bottom.getBoundingClientRect().top) + 16 : 48;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * ratio), pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    updateCamera(0, frameChanged); paint();
  }
  function walkTo(hotspot: Hotspot) {
    options.onMove();
    keys.clear(); intent = hotspot;
    player.path = findPath(grid, player.position, hotspot.approach);
    marker = player.path.at(-1) ?? null;
    canvas.focus({ preventScroll: true });
  }
  function activate() {
    if (nearby) { stopPlayer(player); intent = null; options.onActivate(nearby); }
  }
  const onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) { pointer = null; return; }
    pointer = { x: event.clientX, y: event.clientY, id: event.pointerId, time: performance.now() };
  };
  const onPointerUp = (event: PointerEvent) => {
    const start = pointer; pointer = null;
    if (!start || start.id !== event.pointerId || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8 || performance.now() - start.time > 600) return;
    if (!background || !atlas) return;
    const bounds = canvas.getBoundingClientRect();
    const point = { x: (event.clientX - bounds.left - width / 2) / camera.scale + camera.x,
      y: (event.clientY - bounds.top - height / 2) / camera.scale + camera.y };
    const hotspot = room.hotspots.find(h => contains(point, h.hitArea));
    if (hotspot) { walkTo(hotspot); return; }
    intent = null; keys.clear(); options.onMove();
    player.path = findPath(grid, player.position, point);
    marker = player.path.at(-1) ?? null;
    canvas.focus({ preventScroll: true });
  };
  const onPointerCancel = () => { pointer = null; };
  const onKeyDown = (event: KeyboardEvent) => {
    if (!active()) return;
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) {
      event.preventDefault(); keys.add(key); intent = null; options.onMove();
    } else if ((key === "enter" || key === "e") && !event.repeat) {
      event.preventDefault(); activate();
    } else if (key === "escape") { stopPlayer(player); intent = null; keys.clear(); }
  };
  const onKeyUp = (event: KeyboardEvent) => { keys.delete(event.key.toLowerCase()); };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resizeObserver.observe(prompt);
  if (options.scaleReference) resizeObserver.observe(options.scaleReference);
  if (options.hud?.top) resizeObserver.observe(options.hud.top);
  if (options.hud?.bottom) resizeObserver.observe(options.hud.bottom);
  const intersectionObserver = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting; syncActivity();
  }, { threshold: 0 });
  intersectionObserver.observe(canvas);
  document.addEventListener("visibilitychange", syncActivity);
  canvas.addEventListener("pointerdown", onPointerDown, { passive: true });
  canvas.addEventListener("pointerup", onPointerUp, { passive: true });
  canvas.addEventListener("pointercancel", onPointerCancel, { passive: true });
  canvas.addEventListener("keydown", onKeyDown);
  canvas.addEventListener("keyup", onKeyUp);
  canvas.addEventListener("blur", clearInput);
  Promise.all([loadImage(room.image), loadImage("/rooms/marek-movement.webp")]).then(([bg, sprites]) => {
    if (!alive) return;
    background = bg; atlas = sprites;
    objects = room.objects.filter(object => object.plane === "furniture" && object.parts.length)
      .map(object => prepareObjectLayer(bg, object));
    resize(); updateNearby(); options.onReady(); syncActivity();
  }).catch(() => { if (alive) options.onError(); });

  return { walkTo, activate, destroy() {
    alive = false; stopPlayer(player); clearInput();
    window.cancelAnimationFrame(frame);
    resizeObserver.disconnect(); intersectionObserver.disconnect();
    document.removeEventListener("visibilitychange", syncActivity);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerCancel);
    canvas.removeEventListener("keydown", onKeyDown);
    canvas.removeEventListener("keyup", onKeyUp);
    canvas.removeEventListener("blur", clearInput);
  } };
}
