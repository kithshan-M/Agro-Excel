import { cacheLife, cacheTag } from "next/cache";
import { projects, type Project, type ProjectPhoto } from "@/data/projects";
import type { Dict } from "@/i18n/translate";

/** Sanity's webhook asks for this tag to be refreshed. See src/app/api/revalidate. */
export const photosTag = "photos";

/** Sinhala and Tamil descriptions and captions typed in Sanity, added to the dictionaries. */
export type PhotoText = { si?: Dict; ta?: Dict };

const projectId = process.env.SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET || "production";

// Main photos first, then by the order the admins chose, then oldest first.
const query = `*[_type == "projectPhoto" && !(_id in path("drafts.**")) && defined(photo.asset)]
  | order(main desc, order asc, _createdAt asc) {
  project, role, alt, altSi, altTa, caption, captionSi, captionTa, "url": photo.asset->url
}`;

type Row = {
  project?: string;
  role?: "before" | "after";
  alt?: string;
  altSi?: string;
  altTa?: string;
  caption?: string;
  captionSi?: string;
  captionTa?: string;
  url?: string;
};

type Found = { photos: ProjectPhoto[]; before?: ProjectPhoto; after?: ProjectPhoto };

/**
 * The project photos admins keep in Sanity, by project. Saved for an hour at
 * most on the live site; saving in Sanity refreshes it sooner through the webhook.
 */
async function getPhotos(): Promise<{ byProject: Record<string, Found>; general: ProjectPhoto[]; text: PhotoText }> {
  "use cache";
  // While testing with "npm run dev", a refresh fetches the latest photos in the background.
  if (process.env.NODE_ENV === "development") cacheLife({ stale: 300, revalidate: 1, expire: 3600 });
  else cacheLife("hours");
  cacheTag(photosTag);

  if (!projectId) return { byProject: {}, general: [], text: {} };

  // A failure throws, so the last good photos stay on show (or the build stops).
  const url = `https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}?query=${encodeURIComponent(query)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Sanity answered ${response.status} for the project photos`);
  const { result } = (await response.json()) as { result: Row[] };

  const known = new Set(projects.map((project) => project.slug));
  const byProject: Record<string, Found> = {};
  // Photos of our work that are not tied to one project.
  const general: ProjectPhoto[] = [];
  const si: Record<string, string> = {};
  const ta: Record<string, string> = {};
  const add = (english?: string, sinhala?: string, tamil?: string) => {
    if (!english) return;
    if (sinhala) si[english] = sinhala;
    if (tamil) ta[english] = tamil;
  };

  for (const row of result) {
    if (!row.url) continue;
    const photo: ProjectPhoto = {
      file: `${row.url}?w=2000&fit=max&auto=format`,
      alt: row.alt || "",
      caption: row.caption || undefined,
    };
    add(row.alt, row.altSi, row.altTa);
    add(row.caption, row.captionSi, row.captionTa);
    if (!row.project) {
      general.push(photo);
      continue;
    }
    // Photos for a project that is no longer listed are left out.
    if (!known.has(row.project)) continue;
    const found = (byProject[row.project] ??= { photos: [] });
    if (row.role === "before") found.before ??= photo;
    else {
      if (row.role === "after") found.after ??= photo;
      found.photos.push(photo);
    }
  }

  return { byProject, general, text: { si, ta } };
}

/**
 * The projects with their photos from Sanity, the photos that belong to no project,
 * and the translations of the photo texts.
 */
export async function getProjectsWithPhotos(): Promise<{ projects: Project[]; general: ProjectPhoto[]; text: PhotoText }> {
  const { byProject, general, text } = await getPhotos();
  return {
    general,
    text,
    projects: projects.map((project) => {
      const found = byProject[project.slug];
      if (!found) return project;
      // An only "before" photo is still a photo of the project.
      const photos = found.photos.length > 0 ? found.photos : found.before ? [found.before] : [];
      return {
        ...project,
        photos: [...(project.photos ?? []), ...photos],
        compare: project.compare ?? (found.before && found.after ? { before: found.before, after: found.after } : undefined),
      };
    }),
  };
}
