import { cacheLife, cacheTag } from "next/cache";
import { seedKinds, seeds as sampleSeeds, type Seed, type SeedArea } from "@/data/seeds";
import type { Dict } from "@/i18n/translate";

/** Sinhala and Tamil text typed in Sanity, added to the dictionaries. */
export type SeedText = { si?: Dict; ta?: Dict };
export type SeedData = { seeds: Seed[]; text: SeedText };

/** Sanity's webhook asks for this tag to be refreshed. See src/app/api/revalidate. */
export const seedsTag = "seeds";

const projectId = process.env.SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET || "production";

const query = `*[_type == "seed" && !(_id in path("drafts.**"))] | order(order asc, name asc) {
  "slug": slug.current, name, nameSi, nameTa, localName, kind, area, greenhouse, start, support,
  spacing, spacingSi, spacingTa, harvest, harvestSi, harvestTa, inStock, "photo": photo.asset->url
}`;

type Row = {
  slug?: string;
  name?: string;
  nameSi?: string;
  nameTa?: string;
  localName?: string;
  kind?: string;
  area?: string;
  greenhouse?: boolean;
  start?: string;
  support?: boolean;
  spacing?: string;
  spacingSi?: string;
  spacingTa?: string;
  harvest?: string;
  harvestSi?: string;
  harvestTa?: string;
  inStock?: boolean;
  photo?: string;
};

const areas: readonly string[] = ["Up-country", "Low-country", "Most areas"];
const starts: readonly string[] = ["In a nursery, then plant out", "Sow where it will grow"];

/**
 * The seeds admins keep in Sanity, or the sample seeds in src/data/seeds.ts
 * until SANITY_PROJECT_ID is set. On the live site it is saved for an hour at
 * most; saving in Sanity refreshes it sooner through the webhook.
 */
export async function getSeeds(): Promise<SeedData> {
  "use cache";
  // While testing with "npm run dev", a refresh fetches the latest seeds in the
  // background and the one after shows them. Shorter lifetimes ("seconds") would
  // keep the seeds out of the prebuilt page and need a loading placeholder.
  if (process.env.NODE_ENV === "development") cacheLife({ stale: 300, revalidate: 1, expire: 3600 });
  else cacheLife("hours");
  cacheTag(seedsTag);

  if (!projectId) return { seeds: sampleSeeds, text: {} };

  // A failure throws, so the last good list stays on show (or the build stops)
  // instead of showing sample seeds as if they were real.
  const url = `https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}?query=${encodeURIComponent(query)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Sanity answered ${response.status} for the seeds`);
  const { result } = (await response.json()) as { result: Row[] };

  const seeds: Seed[] = [];
  const si: Record<string, string> = {};
  const ta: Record<string, string> = {};
  const add = (english?: string, sinhala?: string, tamil?: string) => {
    if (!english) return;
    if (sinhala) si[english] = sinhala;
    if (tamil) ta[english] = tamil;
  };

  for (const row of result) {
    const kind = seedKinds.find((item) => item.name === row.kind)?.name;
    // Rows missing what the page needs are left out rather than breaking it.
    if (!row.slug || !row.name || !kind) continue;
    seeds.push({
      slug: row.slug,
      name: row.name,
      localName: row.localName || undefined,
      kind,
      area: (areas.includes(row.area ?? "") ? row.area : "Most areas") as SeedArea,
      greenhouse: row.greenhouse || undefined,
      start: starts.includes(row.start ?? "") ? row.start! : starts[0],
      support: row.support || undefined,
      spacing: row.spacing || undefined,
      harvest: row.harvest || undefined,
      photo: row.photo ? `${row.photo}?w=800&fit=max&auto=format` : undefined,
      inStock: row.inStock !== false,
    });
    add(row.name, row.nameSi, row.nameTa);
    add(row.spacing, row.spacingSi, row.spacingTa);
    add(row.harvest, row.harvestSi, row.harvestTa);
  }

  return { seeds, text: { si, ta } };
}
