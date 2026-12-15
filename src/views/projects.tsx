import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectsHero } from "@/components/projects/hero";
import { FilteredProjects, ProjectList } from "@/components/projects/project-list";
import { ContactCta } from "@/components/sections/contact-cta";
import { MoreText } from "@/i18n/context";
import { getProjectsWithPhotos } from "@/lib/photos";
import { hasProjects } from "@/lib/projects";

export async function ProjectsView() {
  if (!hasProjects) notFound();
  const { projects, text } = await getProjectsWithPhotos();

  return (
    <MoreText text={text}>
      <ProjectsHero />
      <Suspense fallback={<ProjectList projects={projects} />}>
        <FilteredProjects projects={projects} />
      </Suspense>
      <ContactCta topic="a project" />
    </MoreText>
  );
}
