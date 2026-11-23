"use client";

import Image from "next/image";
import { useLayoutEffect, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

import styles from "./CvHero.module.css";

const START_ASPECT = 16 / 9;
const END_ASPECT = 1;
const MORPH_VH = 0.55;
const HOLD_VH = 0.5;
const MOBILE_MQ = "(max-width: 767px), (max-width: 1023px) and (max-height: 500px), (hover: none) and (pointer: coarse)";

function easeOutQuad(t: number) {
  return 1 - (1 - t) ** 2;
}

function morphDistance() {
  return Math.max(1, window.innerHeight * MORPH_VH);
}

function holdDistance() {
  return Math.max(1, window.innerHeight * HOLD_VH);
}

function lockDistance() {
  return morphDistance() + holdDistance();
}

export default function CvHero({
  nav,
  children,
}: {
  nav?: ReactNode;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const progress = useMotionValue(reduced ? 1 : 0);

  useLayoutEffect(() => {
    const media = window.matchMedia(MOBILE_MQ);
    let disposeMode = () => {};

    const setupMode = () => {
      disposeMode();
      // Phones use a static square and completely native scrolling.
      if (media.matches) {
        disposeMode = () => {};
        return;
      }

      if (reduced) {
        progress.set(1);
        disposeMode = () => {};
        return;
      }

      // The existing desktop morph/hold interaction is kept desktop-only.
      let accumulated = window.scrollY > 0 ? lockDistance() : 0;
      progress.set(window.scrollY > 0 ? 1 : 0);
      const applyLock = (next: number) => {
        const morph = morphDistance();
        accumulated = Math.min(lockDistance(), Math.max(0, next));
        progress.set(easeOutQuad(Math.min(1, accumulated / morph)));
      };
      const finishDesktop = () => {
        progress.set(1);
        accumulated = lockDistance();
      };
      const move = (delta: number, event: WheelEvent | TouchEvent) => {
        if (window.scrollY > 0) { finishDesktop(); return; }
        if ((delta > 0 && accumulated < lockDistance()) || (delta < 0 && accumulated > 0)) {
          applyLock(accumulated + delta);
          event.preventDefault();
        }
      };
      const onWheel = (event: WheelEvent) => move(event.deltaY, event);
      let touchY = 0;
      const onTouchStart = (event: TouchEvent) => {
        touchY = event.touches[0]?.clientY ?? 0;
      };
      const onTouchMove = (event: TouchEvent) => {
        const y = event.touches[0]?.clientY ?? touchY;
        const delta = touchY - y;
        touchY = y;
        move(delta, event);
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (window.scrollY > 0) return;
        const target = event.target;
        if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
        const step = Math.round(window.innerHeight * 0.12);
        if ([" ", "PageDown", "ArrowDown"].includes(event.key) && accumulated < lockDistance()) {
          applyLock(accumulated + step);
          event.preventDefault();
        } else if (["PageUp", "ArrowUp"].includes(event.key) && accumulated > 0) {
          applyLock(accumulated - step);
          event.preventDefault();
        }
      };
      const onScroll = () => { if (window.scrollY > 0) finishDesktop(); };
      window.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("scroll", onScroll, { passive: true });
      disposeMode = () => {
        window.removeEventListener("wheel", onWheel);
        window.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("scroll", onScroll);
      };
    };

    setupMode();
    media.addEventListener("change", setupMode);
    return () => {
      disposeMode();
      media.removeEventListener("change", setupMode);
    };
  }, [progress, reduced]);

  const width = useMotionTemplate`calc(100% - (100% - var(--cv-hero-end)) * ${progress})`;
  const aspectRatio = useTransform(
    progress,
    (p) => START_ASPECT + (END_ASPECT - START_ASPECT) * p,
  );

  return (
    <div className={`cv-hero-track relative md:h-[70dvh] ${styles.heroTrack}`}>
      <header className={`cv-hero-header flex w-full flex-col items-center bg-white pt-[calc(env(safe-area-inset-top,0px)+4.5rem)] text-center md:sticky md:top-0 md:min-h-[70dvh] md:justify-center md:pt-0 ${styles.heroHeader}`}>
        {nav ? (
          <div className="absolute inset-x-0 top-[max(1.25rem,calc(env(safe-area-inset-top,0px)+0.5rem))] z-10 text-left">
            {nav}
          </div>
        ) : null}

        <span className="mb-5 block font-mono text-[0.6875rem] tracking-wider text-black/50 uppercase">
          Curriculum Vitae
        </span>

        <div className={styles.mobilePhoto}>
          <Image
            src="/about/cv-klenoticmarek/portrait.jpg"
            alt="Portrait of Marek Klenotič wearing a white TALENT INSIDE t-shirt"
            fill
            priority
            className="object-cover object-top"
            sizes="(max-width: 640px) 100vw, 640px"
          />
        </div>

        <motion.div
          style={{ width, aspectRatio }}
          className={`cv-hero-photo relative mb-6 max-w-full overflow-hidden rounded-md border border-black/10 ${styles.desktopPhoto}`}
        >
          <Image
            src="/about/cv-klenoticmarek/portrait.jpg"
            alt="Portrait of Marek Klenotič wearing a white TALENT INSIDE t-shirt"
            fill
            priority
            className="object-cover object-top"
            sizes="(max-width: 640px) 100vw, 640px"
          />
        </motion.div>

        <h1 className="font-mono text-[1.802rem] font-bold leading-[1.3] tracking-[-0.02em] md:text-[2.25rem]">
          <span className="text-neutral-500">Hi!</span>{" "}
          <span className="text-black">I&apos;m Marek Klenotič.</span>
        </h1>

        <div className="mt-6">{children}</div>
      </header>
    </div>
  );
}
