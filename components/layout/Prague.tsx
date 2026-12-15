"use client";

import { useEffect, useRef } from "react";
import { createPrague } from "./pragueScene";
import styles from "./HomeContent.module.css";

export default function Prague() {
  const foreground = useRef<HTMLCanvasElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    const front = foreground.current!.getContext("2d");
    if (!ctx || !front) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const paper = canvas.closest("footer")!.previousElementSibling;
    let paint: ((time: number) => void) | undefined;
    let visible = false, frame = 0, last = 0, elapsed = 0;

    function draw(now: number) {
      if (!ctx || !visible || document.hidden) return;
      if (!reduced.matches) frame = requestAnimationFrame(draw);
      if (last && now - last < 1000 / 16 - 1) return;
      if (last) elapsed += Math.min(now - last, 125) / 1000;
      last = now;
      paint?.(reduced.matches ? 3 : elapsed);
    }

    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      draw(performance.now());
    }
    function resize() {
      if (!ctx || !front || !canvas.clientHeight) return;
      const width = Math.max(212, Math.round(104 * canvas.clientWidth / canvas.clientHeight));
      if (width === canvas.width && paint) return;
      canvas.width = front.canvas.width = width;
      canvas.height = front.canvas.height = 104;
      paint = createPrague(ctx, front);
      sync();
    }
    // A sticky canvas can intersect the viewport while the paper still covers it.
    function checkVisibility() {
      const box = canvas.getBoundingClientRect();
      const exposed = box.top < innerHeight && box.bottom > Math.max(0, paper?.getBoundingClientRect().bottom ?? 0);
      if (visible === exposed) return;
      visible = exposed;
      sync();
    }
    const sizes = new ResizeObserver(() => { resize(); checkVisibility(); });
    sizes.observe(canvas);
    sizes.observe(canvas.closest("footer")!);
    window.addEventListener("scroll", checkVisibility, { passive: true });
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener("scroll", checkVisibility);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return (
    <>
      <canvas ref={ref} aria-hidden="true" className={styles.prague} />
      <canvas ref={foreground} aria-hidden="true" className={styles.tram} />
    </>
  );
}
