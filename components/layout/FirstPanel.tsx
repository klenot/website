"use client";

import styles from "./FirstPanel.module.css";

/**
 * The opening scrolls over one continuous, pinned content layer. Keeping the
 * footer in that layer avoids an empty viewport after short project lists.
 * One viewport of overlap and an equal spacer cancel out: document height is
 * opening + content. CSS sizes all three together before hydration, with no
 * scroll interception or scroll-driven resizing of the artwork.
 */
export default function FirstPanel({
  children,
  revealedContent,
}: {
  children: React.ReactNode;
  revealedContent: React.ReactNode;
}) {
  return (
    <div className={`${styles.reveal} relative isolate flex flex-col`}>
      <section
        id="1st-panel"
        className={`${styles.opening} relative z-10 shrink-0`}
      >
        {children}
      </section>

      <div
        data-reveal-content
        className={`${styles.content} z-0 shrink-0 bg-white`}
      >
        {revealedContent}
      </div>
      <div aria-hidden className={`${styles.spacer} shrink-0`} />
    </div>
  );
}
