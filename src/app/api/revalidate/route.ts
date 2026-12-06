import { revalidatePath, revalidateTag } from "next/cache";
import { seedsTag } from "@/lib/sanity";

// Pages that show seeds, in every language. Keep in step with the views that use <SeedData>.
const seedPages = ["/", "/seeds", "/consulting", "/irrigation"].flatMap((page) => [
  page,
  page === "/" ? "/si" : `/si${page}`,
  page === "/" ? "/ta" : `/ta${page}`,
]);

/**
 * Sanity calls this after an admin saves a seed, so the site shows the change
 * on the next visit. The webhook sends "Authorization: Bearer <secret>", where
 * the secret matches SANITY_REVALIDATE_SECRET.
 */
export async function POST(request: Request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret || request.headers.get("authorization")?.trim() !== `Bearer ${secret}`) {
    return Response.json({ revalidated: false }, { status: 401 });
  }
  // The saved seed list, then each page built from it. Hosts such as Netlify
  // also keep whole pages, and clear them by address.
  revalidateTag(seedsTag, { expire: 0 });
  for (const page of seedPages) revalidatePath(page);
  return Response.json({ revalidated: true, pages: seedPages });
}
