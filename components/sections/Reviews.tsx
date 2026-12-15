"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

import { REVIEWS, type Review } from "@/lib/reviews";

const COLUMN_X = [15, 38, 62, 85];
const COLUMNS = COLUMN_X.length;

function ReviewCard({
  review,
  index,
  progress,
  viewportH,
  isDesktop,
}: {
  review: Review;
  index: number;
  progress: MotionValue<number>;
  viewportH: number;
  isDesktop: boolean;
}) {
  const col = index % COLUMNS;
  const isEven = index % 2 === 0;

  const stagger = 0.085;
  const start = Math.min(index * stagger, 0.5);
  const end = Math.min(start + 0.55, 1);
  const mid = (start + end) / 2;

  const y = useTransform(
    progress,
    [start, end],
    [viewportH * 1.15, -viewportH * 1.25],
  );
  const opacity = useTransform(
    progress,
    [start, start + 0.05, end - 0.1, end],
    [0, 1, 1, 0],
  );
  const rotateX = useTransform(progress, [start, end], isDesktop ? [14, -10] : [0, 0]);
  const rotateZ = useTransform(
    progress,
    [start, mid, end],
    isDesktop ? [0, 0, 0] : isEven ? [-3, 0, 2] : [3, 0, -2],
  );
  const z = useTransform(
    progress,
    [start, mid, end],
    isDesktop ? [-140, 60, -100] : [0, 0, 0],
  );
  const scale = useTransform(
    progress,
    [start, mid, end],
    isDesktop ? [0.84, 1, 0.9] : [0.92, 1, 0.95],
  );

  const xOffset = isDesktop ? "-50%" : isEven ? "calc(-50% - 18px)" : "calc(-50% + 18px)";

  return (
    <motion.div
      style={{
        left: isDesktop ? `${COLUMN_X[col]}%` : "50%",
        x: xOffset,
        y,
        z,
        rotateX,
        rotateZ,
        scale,
        opacity,
      }}
      className="absolute top-0 w-[min(320px,calc(100vw-32px))] origin-bottom rounded-2xl border border-white/10 bg-black p-3 text-white shadow-[0_12px_40px_-8px_rgba(0,100,200,0.35),0_30px_60px_-20px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.18)] md:w-[340px] md:p-4"
    >
      <div className="flex items-center gap-2.5">
        <div className="relative size-8 shrink-0 overflow-hidden rounded-full bg-white/15 ring-1 ring-white/25 md:size-9">
          {review.photo ? (
            <Image
              src={review.photo}
              alt={review.name}
              fill
              className="object-cover"
              sizes="36px"
            />
          ) : null}
        </div>
        <div className="min-w-0">
          <p className="truncate font-mono text-[0.9375rem] font-bold leading-tight text-white md:text-base">
            {review.name}
          </p>
          <p className="truncate font-mono text-xs font-light text-white/70 md:text-[0.8125rem]">
            {review.role}
          </p>
        </div>
      </div>
      <p className="mt-2 line-clamp-4 text-[0.8125rem] leading-relaxed text-white/90 md:line-clamp-5 md:text-[0.9375rem] md:leading-relaxed lg:text-base">
        {review.text}
      </p>
    </motion.div>
  );
}

export default function Reviews() {
  const ref = useRef<HTMLElement>(null);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const [viewportH, setViewportH] = useState(0);
  useEffect(() => {
    const update = () => setViewportH(window.innerHeight);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <section ref={ref} id="reviews" className="relative h-[320vh]">
      <div
        className="sticky top-0 h-dvh overflow-hidden"
        style={
          isDesktop
            ? { perspective: "1200px", transformStyle: "preserve-3d" }
            : undefined
        }
      >
        {viewportH > 0 &&
          REVIEWS.map((review, i) => (
            <ReviewCard
              key={review.name}
              review={review}
              index={i}
              progress={scrollYProgress}
              viewportH={viewportH}
              isDesktop={isDesktop}
            />
          ))}
      </div>
    </section>
  );
}
