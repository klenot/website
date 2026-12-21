"use client";

import { useEffect, useRef } from "react";
import { smoothstep } from "@/lib/math";
import { dotPatterns } from "./dotPatterns";
import styles from "./Workboard.module.css";

const spacing = 24;
const duration = 950;

type Dot = { x: number; y: number; fromX: number; fromY: number; toX: number; toY: number };

export default function WorkboardDots({ step, reduced }: { step: number; reduced: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef({ cols: 0, rows: 0, dots: [] as Dot[] });

  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext("2d");
    if (!surface || !ctx) return;
    const dotColor = getComputedStyle(surface).color;
    // Step zero uses the CSS grid only. Subsequent takes loop through the motifs.
    const pattern = dotPatterns[(step - 1) % dotPatterns.length];
    const start = performance.now();
    let frame = 0;
    let width = 0;
    let height = 0;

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

      // Match the CSS grid's center/top origin, including dots moving in from outside.
      const cols = Math.ceil(width / (2 * spacing)) + 8;
      const rows = Math.ceil(height / (2 * spacing)) + 8;
      const cx = width / 2;
      const cy = (Math.floor(height / (2 * spacing)) + .5) * spacing;
      const previous = field.current;
      const dots: Dot[] = [];
      for (let row = -rows; row <= rows; row++) {
        for (let col = -cols; col <= cols; col++) {
          const point = pattern(col, row);
          // On rapid clicks, resume from the last painted position of this dot.
          const index = (row + previous.rows) * (2 * previous.cols + 1) + col + previous.cols;
          const last = Math.abs(col) <= previous.cols ? previous.dots[index] : undefined;
          const x = last?.x ?? cx + col * spacing;
          const y = last?.y ?? cy + row * spacing;
          dots.push({ x, y, fromX: x, fromY: y, toX: cx + point.x * spacing, toY: cy + point.y * spacing });
        }
      }
      field.current = { cols, rows, dots };

      const tick = (now: number) => {
        const progress = reduced ? 1 : smoothstep((now - start) / duration);
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        for (const dot of dots) {
          dot.x = dot.fromX + (dot.toX - dot.fromX) * progress;
          dot.y = dot.fromY + (dot.toY - dot.fromY) * progress;
          if (dot.x < -radius || dot.x > width + radius || dot.y < -radius || dot.y > height + radius) continue;
          ctx.moveTo(dot.x + radius, dot.y);
          ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        }
        ctx.fill();
        if (progress < 1) frame = requestAnimationFrame(tick);
      };

      cancelAnimationFrame(frame);
      tick(performance.now());
    };

    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(surface);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [step, reduced]);

  return <canvas aria-hidden="true" ref={canvas} className={styles.dots} />;
}
