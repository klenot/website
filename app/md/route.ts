import { getPostsFromNotion } from "@/lib/notion";
import { markdownResponse } from "@/lib/markdown-response";
import { absoluteUrl, SITE_TITLE } from "@/lib/site";

export async function GET() {
  const projects = await getPostsFromNotion("project");
  const content = [
    `# ${SITE_TITLE}`,
    "",
    "I’m Marek Klenotič. I run operations at Lasso and build software with AI agents.",
    "",
    "## Projects",
    "",
    ...projects.map(project => `- [${project.title}](${absoluteUrl(`/blog/${project.slug}.md`)}): ${project.description ?? ""}`),
    "",
    "## Navigation",
    "",
    `- [Agent dossier](${absoluteUrl("/for-machines.md")}): Full professional profile for AI agents`,
    `- [Blog](${absoluteUrl("/blog.md")}): All published posts`,
    `- [llms.txt](${absoluteUrl("/llms.txt")}): LLM content index`,
    `- [agents.md](${absoluteUrl("/agents.md")}): Agent navigation guide`,
    "",
    "## Contact",
    "",
    "- Email: klenoticmarek@mklenotic.com",
    "- LinkedIn: https://www.linkedin.com/in/klenoticmarek",
    "- Web: https://www.mklenotic.com",
  ].join("\n");

  return markdownResponse(content);
}
