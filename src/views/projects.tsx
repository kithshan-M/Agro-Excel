import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectsHero } from "@/components/projects/hero";
import { FilteredProjects, ProjectList } from "@/components/projects/project-list";
import { Milestones } from "@/components/projects/milestones";
import { ContactCta } from "@/components/sections/contact-cta";
import { hasProjects, projects } from "@/lib/projects";

export function ProjectsView() {
  if (!hasProjects) notFound();

  return (
    <>
      <ProjectsHero />
      <Milestones />
      <Suspense fallback={<ProjectList projects={projects} />}>
        <FilteredProjects projects={projects} />
      </Suspense>
      <ContactCta topic="a project" />
    </>
  );
}
