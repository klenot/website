import ProjectCard from "@/components/elements/ProjectCard";
import { getPostsFromNotion } from "@/lib/notion";
import styles from "./HomeSection.module.css";

export default async function Projects() {
  const projects = await getPostsFromNotion("project");
  const solo = projects.length === 1;
  if (projects.length === 0) return null;

  return (
    <section id="projects" className={styles.section}>
      <div className={styles.container}>
        <h2 className="text-4xl font-mono font-bold text-black">Projects</h2>

        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 border border-blue-500 pb-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.slug}
              id={project.slug}
              slug={project.slug}
              headline={project.title}
              description={project.description}
              coverImage={project.coverImage}
              fullWidthMobile={solo}
            />
          ))}

          <span className="absolute top-[-5px] left-[-5px] size-2 bg-blue-500" />
          <span className="absolute top-[-5px] right-[-5px] size-2 bg-blue-500" />
          <span className="absolute bottom-[-5px] left-[-5px] size-2 bg-blue-500" />
          <span className="absolute bottom-[-5px] right-[-5px] size-2 bg-blue-500" />
        </div>
      </div>
    </section>
  );
}
