"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import styles from "./Workboard.module.css";

const origin = { x: 0, y: 0, scale: 1 };
type Box = typeof origin;
type Bounds = { left: number; top: number; right: number; bottom: number; width: number; height: number };
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));

function fit(box: Box, b: Bounds) {
  const scale = clamp(box.scale, .55, Math.min(2, (b.right - b.left) / b.width, (b.bottom - b.top) / b.height));
  return {
    scale,
    x: clamp(box.x, b.left, b.right - b.width * scale),
    y: clamp(box.y, b.top, b.bottom - b.height * scale),
  };
}

export default function TypeLayer({ children, onNext }: {
  children: ReactNode; onNext: () => void;
}) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState(origin);
  const [size, setSize] = useState("");
  const gesture = useRef<{
    id: number; x: number; y: number; start: Box; bounds: Bounds; corner: string; moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);
  const edited = box.x !== 0 || box.y !== 0 || box.scale !== 1;

  function measure() {
    const rect = anchor.current!.getBoundingClientRect();
    const area = anchor.current!.parentElement!.getBoundingClientRect();
    return {
      width: rect.width, height: rect.height,
      left: Math.min(0, area.left - rect.left), right: area.right - rect.left,
      top: area.top - rect.top + 8, bottom: area.bottom - rect.top - 36,
    };
  }

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      const bounds = measure();
      setBox(current => fit(current, bounds));
    });
    observer.observe(anchor.current!);
    observer.observe(anchor.current!.parentElement!);
    return () => observer.disconnect();
  }, []);

  function start(event: PointerEvent<HTMLSpanElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    const corner = (event.target as HTMLElement).dataset.corner ?? "";
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, bounds: measure(), start: box, corner, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function drag(event: PointerEvent<HTMLSpanElement>) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    const dx = event.clientX - g.x, dy = event.clientY - g.y;
    if (!g.moved && Math.hypot(dx, dy) < 5) return;
    if (!g.moved && !g.corner && event.pointerType === "touch" && Math.abs(dy) > Math.abs(dx)) return;
    g.moved = suppressClick.current = true;
    const { bounds: b, start: from, corner } = g;
    let next: Box;
    if (corner) {
      const west = corner.includes("w"), north = corner.includes("n");
      const vx = west ? -b.width : b.width, vy = north ? -b.height : b.height;
      const delta = (dx * vx + dy * vy) / (vx * vx + vy * vy);
      const limitX = west ? from.scale + (from.x - b.left) / b.width : (b.right - from.x) / b.width;
      const limitY = north ? from.scale + (from.y - b.top) / b.height : (b.bottom - from.y) / b.height;
      const scale = clamp(from.scale + delta, .55, Math.min(2, limitX, limitY));
      next = { scale, x: from.x + (west ? b.width * (from.scale - scale) : 0),
        y: from.y + (north ? b.height * (from.scale - scale) : 0) };
    } else {
      const snap = (n: number) => Math.abs(n) < 7 ? 0 : n;
      next = fit({ ...from, x: snap(from.x + dx), y: snap(from.y + dy) }, b);
    }
    setBox(next);
    setSize(Math.round(b.width * next.scale) + " × " + Math.round(b.height * next.scale));
  }

  function end() {
    gesture.current = null;
    setSize("");
  }

  function keys(event: KeyboardEvent<HTMLSpanElement>) {
    const n = event.shiftKey ? 16 : 4;
    const offsets: Record<string, number[]> = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] };
    const offset = offsets[event.key];
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onNext();
      return;
    }
    if (event.key === "Escape") { end(); setBox(origin); return; }
    if (!offset && !["+", "=", "-"].includes(event.key)) return;
    event.preventDefault();
    setBox(fit({ x: box.x + (offset?.[0] ?? 0), y: box.y + (offset?.[1] ?? 0),
      scale: box.scale + (offset ? 0 : event.key === "-" ? -.05 : .05) }, measure()));
  }

  return (
    <span ref={anchor} className={styles.anchor} data-edited={edited || undefined}>
      <span className={styles.selection} role="button" tabIndex={0} aria-describedby="layer-help"
        style={{ transform: 'translate(' + box.x + 'px,' + box.y + 'px) scale(' + box.scale + ')' }}
        onPointerDown={start} onPointerMove={drag} onLostPointerCapture={end} onPointerCancel={end}
        onKeyDown={keys} onClick={() => { if (!suppressClick.current) onNext(); }}>
        {children}
        {["nw", "ne", "sw", "se"].map(corner => (
          <i key={corner} data-corner={corner} aria-hidden style={{ transform: 'scale(' + 1 / box.scale + ')' }} />
        ))}
      </span>
      <span className={styles.tools} style={{ left: box.x, top: 'calc(' + box.scale * 100 + '% + ' + (box.y + 8) + 'px)' }}>
        {size || (edited ? <button onClick={() => setBox(origin)}>Reset</button> : <span>Drag or resize</span>)}
      </span>
      <span className="sr-only" id="layer-help">Enter to rewrite. Arrow keys to move. Plus or minus to resize. Escape to reset.</span>
    </span>
  );
}
