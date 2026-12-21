import BlogPostSkeleton from "@/components/blog/BlogPostSkeleton";

export default function BlogPostLoading() {
  return (
    <main className="flex min-h-dvh flex-col items-center bg-white px-4 pb-12 pt-4 sm:px-6 sm:pb-16 sm:pt-8">
      <BlogPostSkeleton />
    </main>
  );
}
