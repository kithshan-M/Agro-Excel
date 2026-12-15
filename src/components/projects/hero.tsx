import { countProjects } from "@/data/projects";
import { projects } from "@/lib/projects";
import { HeroPanel } from "./hero-panel";

export function ProjectsHero() {
  const counts: Record<string, number> = {};
  for (const project of projects) {
    // One place is one project.
    for (const { district } of project.sites) counts[district] = (counts[district] ?? 0) + 1;
  }

  return <HeroPanel counts={counts} total={countProjects(projects)} />;
}
