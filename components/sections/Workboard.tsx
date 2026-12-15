"use client";

import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useViewMode } from "@/hooks/useViewMode";
import { REVIEWS } from "@/lib/reviews";
import styles from "./Workboard.module.css";

const subjects = ["messy data.", "marketing tech.", "team workflows.", "go-to-market."];
const quotes = REVIEWS.map(review => ({
  ...review,
  excerpt: review.text.split(/(?<=\.) /)[0],
}));

function Rewrite({ text, speed, animate }: { text: string; speed: number; animate: boolean }) {
  const [length, setLength] = useState(animate ? 0 : text.length);
  const started = useRef<number | null>(null);
  useEffect(() => {
    if (!animate) return;
    const start = started.current ??= performance.now();
    let frame: number;
    function write(now: number) {
      const count = Math.floor((now - start) / speed);
      setLength(count);
      if (count < text.length) frame = requestAnimationFrame(write);
    }
    frame = requestAnimationFrame(write);
    return () => cancelAnimationFrame(frame);
  }, [animate, text, speed]);

  if (!animate) return <>{text}</>;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{text.slice(0, length)}<span className={styles.pending}>{text.slice(length)}</span></span>
    </>
  );
}

export default function Workboard() {
  const board = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useState(0);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { mode, toggle } = useViewMode();
  const running = visible && !paused && !reduced && mode === "humans";
  const index = step % quotes.length;
  const quote = quotes[index];
  const subject = subjects[step % subjects.length];

  useEffect(() => {
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(board.current!);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setStep(value => value + 1), 9000);
    return () => window.clearTimeout(timer);
  }, [running, step]);

  function move(direction: number) {
    setPaused(true);
    setStep(value => (value + direction + subjects.length * quotes.length) % (subjects.length * quotes.length));
  }

  return (
    <section ref={board} className={styles.board} aria-label="Introduction">
      <div className={styles.sheet}>
        <header className={styles.header}>
          <strong>Marek Klenotič</strong>
          <span>Prague, CZ</span>
        </header>
        <h1 className={styles.headline}>
          I make sense of<br />
          <span className={styles.selection}>
            <i aria-hidden /><i aria-hidden /><i aria-hidden /><i aria-hidden />
            <Rewrite key={step} text={subject} animate={running && step !== 0} speed={48} />
          </span>
        </h1>
        <section id="reviews" className={styles.reviews} aria-label="Reviews">
          <figure aria-live={paused || reduced ? "polite" : "off"}>
            <blockquote>
              <Rewrite key={step} text={'“' + quote.excerpt + '”'} animate={running && step !== 0} speed={12} />
            </blockquote>
            <figcaption>{quote.name} <span>· {quote.role}</span></figcaption>
          </figure>
          <div className={styles.controls}>
            <button onClick={() => move(-1)} aria-label="Previous review">←</button>
            <span>{String(index + 1).padStart(2, "0")} / {String(quotes.length).padStart(2, "0")}</span>
            <button onClick={() => move(1)} aria-label="Next review">→</button>
            {!reduced && <button className={styles.pause} onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>}
          </div>
        </section>
        <div className={styles.base}>
          <a href="#projects">Projects ↓</a>
          <button onClick={toggle}>For machines</button>
        </div>
      </div>
    </section>
  );
}
