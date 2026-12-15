import type { ProjectPhoto } from "@/data/projects";

/** Settings for next/image. Drawings are used as they are; photos from Sanity are full addresses. */
export function projectPhoto({ file, alt }: ProjectPhoto) {
  const src = /^(\/|https:)/.test(file) ? file : `/images/projects/${file}`;
  return { src, alt, unoptimized: src.endsWith(".svg") };
}
