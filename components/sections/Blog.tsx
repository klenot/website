import Link from "next/link";
import BlogList from "@/components/elements/BlogList";
import { getPostsFromNotion } from "@/lib/notion";
import styles from "./HomeSection.module.css";

export default async function Blog() {
  const posts = await getPostsFromNotion("blog");

  if (posts.length === 0) return null;

  return (
    <section id="blog" className={styles.section}>
      <div className={styles.container}>
        <h2 className="text-4xl font-mono font-bold text-black">Blog</h2>

        <BlogList posts={posts.slice(0, 6)} source="homepage" />

        <Link href="/blog" className="text-link-cta self-end pr-4">
          see all
        </Link>
      </div>
    </section>
  );
}
