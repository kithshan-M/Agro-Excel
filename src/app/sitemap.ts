import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { langs, localHref, type Lang } from "@/i18n/translate";
import { getProjectsWithPhotos } from "@/lib/photos";
import { hasPage, shownLinks } from "@/lib/projects";

const url = (lang: Lang, path: string) => new URL(localHref(lang, path), siteConfig.url).toString();

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getProjectsWithPhotos();
  const paths = [
    "/",
    ...shownLinks.map((link) => link.href),
    ...projects.filter(hasPage).map((project) => `/projects/${project.slug}`),
  ];
  return paths.flatMap((path) =>
    langs.map((lang) => ({
      url: url(lang, path),
      alternates: { languages: Object.fromEntries(langs.map((each) => [each, url(each, path)])) },
    })),
  );
}
