import Link from "next/link";
import type { BlogPost } from "@/data/notion-types";
import NotionRenderer from "@/components/blog/NotionRenderer";
import { blogPostSummary } from "@/lib/seo";
import styles from "./Article.module.css";

type BlogPostArticleContentProps = {
  post: BlogPost;
  codeHtmlMap: Record<number, string>;
  headingIdMap: Record<number, string>;
};

function BackLink({ home }: { home: boolean }) {
  return (
    <Link href={home ? "/" : "/blog"}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 12v1H7.83l5.59 5.59L12 20l-8-8 8-8 1.42 1.41L7.83 11H20z" />
      </svg>
      {home ? "Home" : "All posts"}
    </Link>
  );
}

export default function BlogPostArticleContent({
  post,
  codeHtmlMap,
  headingIdMap,
}: BlogPostArticleContentProps) {
  const summary = blogPostSummary(post);
  const isProject = post.tag === "project";

  return (
    <article className={`font-mono ${styles.article}`}>
      <nav aria-label={isProject ? "Project navigation" : "Blog post navigation"}>
        <BackLink home={isProject} />
        {!isProject && <Link href="/">Home</Link>}
      </nav>

      <header>
        {post.category && (
          <p className={styles.category}>{post.category.replace(/\s*\|\s*/g, " · ")}</p>
        )}
        <h1>{post.title}</h1>
        <div className={styles.meta}>
          <time>{post.date}</time>
          <span aria-hidden="true">·</span>
          <span>{post.readingTime}</span>
        </div>
        {summary && <p className={styles.summary}>{summary}</p>}
      </header>

      <NotionRenderer
        blocks={post.blocks}
        codeHtmlMap={codeHtmlMap}
        headingIdMap={headingIdMap}
      />

      <footer>
        <BackLink home={isProject} />
      </footer>
    </article>
  );
}
