import { notFound } from "next/navigation";
import { ProjectDetail } from "@/components/projects/project-detail";
import { placesOf, type Project } from "@/data/projects";
import { MoreText } from "@/i18n/context";
import type { Lang } from "@/i18n/translate";
import { pageMeta } from "@/i18n/meta";
import { checkProjects } from "@/lib/check-projects";
import { getProjectsWithPhotos } from "@/lib/photos";
import { projectPhoto } from "@/lib/project-photo";
import { hasPage } from "@/lib/projects";

type Params = Promise<{ slug: string }>;

/** Projects with photos, each with a page of its own, and the photo texts. */
async function pages() {
  const { projects, text } = await getProjectsWithPhotos();
  return { pages: projects.filter(hasPage), text };
}

export async function projectParams() {
  const { projects } = await getProjectsWithPhotos();
  checkProjects(projects);
  const { pages: found } = await pages();
  // Next needs at least one address, so an empty list gives one that is not found.
  // Pages for photos added later are made on their first visit.
  return found.length > 0 ? found.map(({ slug }) => ({ slug })) : [{ slug: "none" }];
}

const find = async (params: Params) => {
  const { slug } = await params;
  const { pages: found, text } = await pages();
  return { project: found.find((project) => project.slug === slug), found, text };
};

export async function projectMeta(lang: Lang, params: Params) {
  const { project } = await find(params);
  if (!project) return {};

  const photo = projectPhoto(project.photos![0]);
  const name = project.title ?? placesOf(project);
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
  const { project, found, text } = await find(params);
  if (!project) notFound();

  const others = [
    ...found.filter((other) => sharesKind(other, project)),
    ...found.filter((other) => !sharesKind(other, project)),
  ]
    .filter((other) => other !== project)
    .slice(0, 3);
  const place = found.indexOf(project);

  return (
    <MoreText text={text}>
      <ProjectDetail project={project} previous={found[place - 1]} next={found[place + 1]} others={others} />
    </MoreText>
  );
}

function sharesKind(a: Project, b: Project) {
  return a.kinds.some((kind) => b.kinds.includes(kind));
}
