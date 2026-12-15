import { projects } from "@/lib/projects";
import { HeroPanel } from "./hero-panel";

export function ProjectsHero() {
  const counts: Record<string, number> = {};
  for (const project of projects) {
    for (const district of project.districts) counts[district] = (counts[district] ?? 0) + 1;
  }

  return <HeroPanel counts={counts} total={projects.length} />;
}
