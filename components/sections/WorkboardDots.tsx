"use client";

import { useEffect, useRef } from "react";
import { smoothstep } from "@/lib/math";
import { dotPatterns } from "./dotPatterns";
import styles from "./Workboard.module.css";

const spacing = 24;
const duration = 950;
const trailLength = 420;

type Dot = {
  x: number; y: number; fromX: number; fromY: number; toX: number; toY: number;
  neighbors: number[];
};

// Follow real edges through each motif. Continue straight at intersections when possible.
function makeTrails(dots: Dot[], width: number, height: number) {
  const trails: Path2D[] = [];
  let visible = 0;
  dots.forEach((start, index) => {
    if (start.toX < 0 || start.toX > width || start.toY < 0 || start.toY > height) return;
    if (visible++ % 96 !== 48 || !start.neighbors.length) return;
    const path = new Path2D();
    path.moveTo(start.toX, start.toY);
    let current = index;
    let previous = -1;
    let distance = 0;
    while (distance < trailLength) {
      const a = dots[current];
      let next = a.neighbors[0];
      let best = -Infinity;
      for (const candidate of a.neighbors) {
        if (candidate === previous) continue;
        const b = dots[candidate];
        const dx = b.toX - a.toX, dy = b.toY - a.toY;
        const score = previous < 0 ? dx + dy :
          ((a.toX - dots[previous].toX) * dx + (a.toY - dots[previous].toY) * dy) / Math.hypot(dx, dy);
        if (score > best) { next = candidate; best = score; }
      }
      const b = dots[next];
      path.lineTo(b.toX, b.toY);
      const length = Math.hypot(b.toX - a.toX, b.toY - a.toY);
      if (!length) break;
      distance += length;
      previous = current;
      current = next;
    }
    trails.push(path);
  });
  return trails;
}

export default function WorkboardDots({ step, reduced }: { step: number; reduced: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const flow = useRef<HTMLCanvasElement>(null);
  const field = useRef({ cols: 0, rows: 0, dots: [] as Dot[], strength: 0 });

  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext("2d");
    const overlay = flow.current;
    const pulse = overlay?.getContext("2d");
    if (!surface || !ctx || !overlay || !pulse) return;
    const dotColor = getComputedStyle(surface).color;
    // Step zero uses the CSS grid only. Subsequent takes loop through the motifs.
    const pattern = dotPatterns[(step - 1) % dotPatterns.length];
    const start = performance.now();
    let frame = 0;
    let width = 0;
    let height = 0;
    let visible = true;
    let animate: FrameRequestCallback;

    const layout = () => {
      if (width === surface.clientWidth && height === surface.clientHeight) return;
      width = surface.clientWidth;
      height = surface.clientHeight;
      const dpr = Math.min(window.devicePixelRatio, 2);
      // A 1x CSS gradient covers four pixels at each grid intersection.
      const radius = dpr === 1 ? 1.12 : .85;
      if (surface.width !== Math.round(width * dpr)) surface.width = Math.round(width * dpr);
      if (surface.height !== Math.round(height * dpr)) surface.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      overlay.width = surface.width;
      overlay.height = surface.height;
      pulse.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Match the CSS grid's center/top origin, including dots moving in from outside.
      const cols = Math.ceil(width / (2 * spacing)) + 8;
      const rows = Math.ceil(height / (2 * spacing)) + 8;
      const cx = width / 2;
      const cy = (Math.floor(height / (2 * spacing)) + .5) * spacing;
      const previous = field.current;
      const dots: Dot[] = [];
      const stride = 2 * cols + 1;
      for (let row = -rows; row <= rows; row++) {
        for (let col = -cols; col <= cols; col++) {
          const point = pattern(col, row);
          // On rapid clicks, resume from the last painted position of this dot.
          const index = (row + previous.rows) * (2 * previous.cols + 1) + col + previous.cols;
          const last = Math.abs(col) <= previous.cols ? previous.dots[index] : undefined;
          const x = last?.x ?? cx + col * spacing;
          const y = last?.y ?? cy + row * spacing;
          const neighbors = point.links
            .filter(link => Math.abs(col + link.x) <= cols && Math.abs(row + link.y) <= rows)
            .map(link => dots.length + link.y * stride + link.x);
          dots.push({ x, y, fromX: x, fromY: y, toX: cx + point.x * spacing, toY: cy + point.y * spacing, neighbors });
        }
      }
      dots.forEach((dot, i) => {
        for (const j of dot.neighbors) if (j > i) dots[j].neighbors.push(i);
      });
      field.current = { cols, rows, dots, strength: 0 };

      const trails = reduced ? [] : makeTrails(dots, width, height);
      // Only repaint the highlights after the underlying network has settled.
      let lastPaint = 0;
      const drawFlow = (now: number) => {
        if (!visible || !trails.length) return;
        frame = requestAnimationFrame(drawFlow);
        if (now - lastPaint < 1000 / 30 - 1) return;
        lastPaint = now;
        pulse.clearRect(0, 0, width, height);
        pulse.strokeStyle = "#2b7fff";
        pulse.lineCap = "round";
        pulse.lineJoin = "round";
        pulse.setLineDash([9, trailLength + 80]);
        trails.forEach((path, i) => {
          const position = ((now - start) * .058 + i * 157) % trailLength;
          const fade = smoothstep(Math.min(position, trailLength - position, now - start - duration) / 55);
          for (let j = 0; j < 5; j++) {
            pulse.globalAlpha = fade * (.74 - j * .14);
            pulse.lineWidth = 1.6 - j * .18;
            pulse.lineDashOffset = j * 9 - position;
            pulse.stroke(path);
          }
        });
      };

      const drawLinks = (source: Dot[], opacity: number) => {
        if (opacity <= 0) return;
        ctx.beginPath();
        source.forEach(({ neighbors }, i) => {
          for (const j of neighbors) {
            if (j <= i) continue;
            ctx.moveTo(dots[i].x, dots[i].y);
            ctx.lineTo(dots[j].x, dots[j].y);
          }
        });
        ctx.lineWidth = .85;
        ctx.strokeStyle = dotColor;
        ctx.globalAlpha = opacity * .52;
        ctx.stroke();
        ctx.globalAlpha = 1;
      };

      const tick = (now: number) => {
        const progress = reduced ? 1 : smoothstep((now - start) / duration);
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, width, height);
        for (const dot of dots) {
          dot.x = dot.fromX + (dot.toX - dot.fromX) * progress;
          dot.y = dot.fromY + (dot.toY - dot.fromY) * progress;
        }
        if (previous.cols === cols && previous.rows === rows) {
          drawLinks(previous.dots, previous.strength * smoothstep(1 - progress * 5));
        }
        field.current.strength = smoothstep((progress - .68) / .32);
        drawLinks(dots, field.current.strength);
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        for (const dot of dots) {
          if (dot.x < -radius || dot.x > width + radius || dot.y < -radius || dot.y > height + radius) continue;
          ctx.moveTo(dot.x + radius, dot.y);
          ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        }
        ctx.fill();
        if (!reduced && visible) {
          animate = progress < 1 ? tick : drawFlow;
          frame = requestAnimationFrame(animate);
        }
      };

      cancelAnimationFrame(frame);
      animate = tick;
      tick(performance.now());
    };

    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(surface);
    const visibility = new IntersectionObserver(([entry]) => {
      if (visible === entry.isIntersecting || reduced) return;
      visible = entry.isIntersecting;
      if (visible && animate) frame = requestAnimationFrame(animate);
      else cancelAnimationFrame(frame);
    });
    visibility.observe(surface);
    return () => {
      visibility.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [step, reduced]);

  return (
    <>
      <canvas aria-hidden="true" ref={canvas} className={styles.dots} />
      <canvas aria-hidden="true" ref={flow} className={styles.dots} />
    </>
  );
}
