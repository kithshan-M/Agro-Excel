import type { ProjectKind } from "@/data/projects";
import { getProjectsWithPhotos } from "@/lib/photos";
import { PreviewRow } from "./preview-row";

/** Up to three projects, with their photos. Hidden while there are none of these kinds. */
export async function ProjectPreview({
  title = "Our projects",
  kinds,
  href = "/projects",
  className = "",
}: {
  title?: string;
  kinds?: ProjectKind[];
  href?: string;
  className?: string;
}) {
  const { projects } = await getProjectsWithPhotos();
  const found = projects
    .filter((project) => !kinds || project.kinds.some((kind) => kinds.includes(kind)))
    .slice(0, 3);
  if (found.length === 0) return null;

  return <PreviewRow title={title} found={found} href={href} className={className} />;
}
