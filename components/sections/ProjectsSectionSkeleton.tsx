import { skeletonBarMutedClass } from "@/lib/skeleton-styles";
import styles from "./HomeSection.module.css";

export default function ProjectsSectionSkeleton() {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={`h-10 w-32 animate-pulse ${skeletonBarMutedClass}`} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={`h-48 animate-pulse ${skeletonBarMutedClass}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
