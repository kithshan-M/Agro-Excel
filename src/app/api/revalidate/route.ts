import { revalidatePath, revalidateTag } from "next/cache";
import { photosTag } from "@/lib/photos";
import { seedsTag } from "@/lib/sanity";

// Pages built from Sanity, in every language: the seeds (views that use <SeedData>) and
// the project photos (the projects page and the project previews).
const pages = ["/", "/seeds", "/consulting", "/irrigation", "/greenhouses", "/projects"].flatMap((page) => [
  page,
  page === "/" ? "/si" : `/si${page}`,
  page === "/" ? "/ta" : `/ta${page}`,
]);

/**
 * Sanity calls this after an admin saves a seed or a photo, so the site shows the change
 * on the next visit. The webhook sends "Authorization: Bearer <secret>", where
 * the secret matches SANITY_REVALIDATE_SECRET.
 */
export async function POST(request: Request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret || request.headers.get("authorization")?.trim() !== `Bearer ${secret}`) {
    return Response.json({ revalidated: false }, { status: 401 });
  }
  // The saved lists, then each page built from them. Hosts such as Netlify
  // also keep whole pages, and clear them by address.
  revalidateTag(seedsTag, { expire: 0 });
  revalidateTag(photosTag, { expire: 0 });
  for (const page of pages) revalidatePath(page);
  for (const lang of ["", "/si", "/ta"]) revalidatePath(`${lang}/projects/[slug]`, "page");
  return Response.json({ revalidated: true, pages });
}
