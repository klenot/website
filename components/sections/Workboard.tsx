"use client";

import TypeLayer from "./TypeLayer";
import WorkboardDots from "./WorkboardDots";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useViewMode } from "@/hooks/useViewMode";
import { REVIEWS } from "@/lib/reviews";
import styles from "./Workboard.module.css";

function colleague(line: string, author: number, sentence: number) {
  const review = REVIEWS[author];
  return { line, review, excerpt: review.text.split(/(?<=\.) /)[sentence] };
}

const takes = [
  colleague("I follow through.", 5, 0),
  colleague("I think ahead.", 0, 1),
  colleague("I ship websites.", 3, 1),
  { line: "I’m Marek Klenotič.", excerpt: "I run operations at Lasso." },
  { line: "I also build.", excerpt: "I use AI agents to build software." },
  colleague("I ask how it works.", 2, 0),
  colleague("I wear a few hats.", 1, 1),
  colleague("I like a blank page.", 6, 0),
  colleague("I work with people.", 4, 2),
];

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

  // Let tall introductions scroll fully into view before pinning them.
  useEffect(() => {
    const element = board.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      element.style.setProperty("--board-height", `${entry.contentRect.height}px`);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const [step, setStep] = useState(0);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { toggle } = useViewMode();
  const take = takes[step % takes.length];
  const { line, excerpt } = take;
  const review = "review" in take ? take.review : undefined;
  const next = () => setStep(value => value + 1);

  return (
    <section ref={board} className={styles.board} aria-label="Introduction">
      {step > 0 && <WorkboardDots step={step} reduced={reduced} />}
      <div className={styles.sheet}>
        <a className={styles.agents} href="/for-machines.md" onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          toggle();
        }}>For agents</a>
        <div className={styles.intro}>
          <h1 className={styles.headline}>
            <TypeLayer onNext={next}>
              <Rewrite key={step} text={line} animate={!reduced && step !== 0} speed={36} />
            </TypeLayer>
          </h1>
          <figure id="reviews" className={styles.review} aria-live="polite" aria-atomic="true">
            {review ? (
              <>
                <blockquote key={step}>“{excerpt}”</blockquote>
                <figcaption>{review.name} <span>· {review.role}</span></figcaption>
              </>
            ) : (
              <p key={step}><span className="sr-only">{line} </span>{excerpt}</p>
            )}
          </figure>
          <button className={styles.next} onClick={next}>
            Another take
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 12a8 8 0 1 1-2.343-5.657L20 8.686" />
              <path d="M20 3.686v5h-5" />
            </svg>
          </button>
        </div>
        <a href="#projects">Projects ↓</a>
      </div>
    </section>
  );
}
