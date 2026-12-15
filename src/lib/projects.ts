import { navLinks } from "@/config/site";
import { projects as added, type Project, type ProjectKind } from "@/data/projects";

/** Use this list, not the one in src/data. Server only, to keep pages small. */
export const projects: Project[] = added;

export const hasProjects = projects.length > 0;

/** Only projects with photos get a page of their own. */
export const hasPage = (project: Project) => (project.photos?.length ?? 0) > 0;

/** Projects with a page of their own. */
export const projectPages = projects.filter(hasPage);

/** Menu without the projects page while there are no projects. */
export const shownLinks = navLinks.filter(
  (link) => hasProjects || link.href !== "/projects",
);

export const projectsOf = (kinds?: ProjectKind[]) =>
  kinds
    ? projects.filter((project) => project.kinds.some((kind) => kinds.includes(kind)))
    : projects;
