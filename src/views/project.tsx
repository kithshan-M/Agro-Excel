import { notFound } from "next/navigation";
import { ProjectDetail } from "@/components/projects/project-detail";
import type { Project } from "@/data/projects";
import type { Lang } from "@/i18n/translate";
import { pageMeta } from "@/i18n/meta";
import { checkProjects } from "@/lib/check-projects";
import { projectPhoto } from "@/lib/project-photo";
import { projectPages, projects } from "@/lib/projects";

type Params = Promise<{ slug: string }>;

export function projectParams() {
  checkProjects(projects);
  // Next needs at least one address, so an empty list gives one that is not found.
  return projectPages.length > 0 ? projectPages.map(({ slug }) => ({ slug })) : [{ slug: "none" }];
}

const find = async (params: Params) => {
  const { slug } = await params;
  return projectPages.find((project) => project.slug === slug);
};

export async function projectMeta(lang: Lang, params: Params) {
  const project = await find(params);
  if (!project) return {};

  const photo = projectPhoto(project.photos![0]);
  const name = project.title ?? project.places ?? project.year;
  return pageMeta(lang, `/projects/${project.slug}`, {
    title: name,
    description: project.summary ?? name,
    // A drawing cannot be a link picture. Photos are sent at a small size.
    images: photo.unoptimized
      ? undefined
      : [{ url: `/_next/image?url=${encodeURIComponent(photo.src)}&w=1200&q=75`, alt: photo.alt }],
  });
}

export async function ProjectView({ params }: { params: Params }) {
  const project = await find(params);
  if (!project) notFound();

  const others = [
    ...projectPages.filter((other) => sharesKind(other, project)),
    ...projectPages.filter((other) => !sharesKind(other, project)),
  ]
    .filter((other) => other !== project)
    .slice(0, 3);
  const place = projectPages.indexOf(project);

  return (
    <>
      <ProjectDetail
        project={project}
        previous={projectPages[place - 1]}
        next={projectPages[place + 1]}
        others={others}
      />
    </>
  );
}

function sharesKind(a: Project, b: Project) {
  return a.kinds.some((kind) => b.kinds.includes(kind));
}
