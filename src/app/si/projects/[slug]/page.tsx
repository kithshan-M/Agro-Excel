import type { Metadata } from "next";
import { ProjectView, projectMeta, projectParams } from "@/views/project";

// Projects with photos are built ahead of time; ones that get photos later are made on
// their first visit, so there is nothing to show while waiting.
export const instant = false;

export const generateStaticParams = () => projectParams();

export function generateMetadata({ params }: PageProps<"/si/projects/[slug]">): Promise<Metadata> {
  return projectMeta("si", params);
}

export default function Page({ params }: PageProps<"/si/projects/[slug]">) {
  return <ProjectView params={params} />;
}
