import { revalidateTag } from "next/cache";
import { seedsTag } from "@/lib/sanity";

/**
 * Sanity calls this after an admin saves a seed, so the site shows the change
 * on the next visit. The webhook sends "Authorization: Bearer <secret>", where
 * the secret matches SANITY_REVALIDATE_SECRET.
 */
export async function POST(request: Request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ revalidated: false }, { status: 401 });
  }
  revalidateTag(seedsTag, { expire: 0 });
  return Response.json({ revalidated: true });
}
