import { skeletonBarMutedClass } from "@/lib/skeleton-styles";
import styles from "./HomeSection.module.css";

export default function BlogSectionSkeleton() {
  return (
    <section id="blog" className={styles.section}>
      <div className={styles.container}>
        <div className={`h-10 w-24 animate-pulse ${skeletonBarMutedClass}`} />
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={`h-16 animate-pulse ${skeletonBarMutedClass}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
