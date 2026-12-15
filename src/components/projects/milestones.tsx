"use client";

import { useT } from "@/i18n/context";
import { Container } from "@/components/ui/container";
import { milestones } from "@/data/projects";

/** Where it all began, before the first projects in the list. */
export function Milestones() {
  const t = useT();
  return (
    <section aria-labelledby="milestones-title" className="border-b border-line bg-white">
      <Container className="py-8 md:py-10">
        <h2 id="milestones-title" className="text-xl font-bold tracking-tight sm:text-2xl">
          {t("How it started")}
        </h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-2 md:gap-6">
          {milestones.map((item) => (
            <li key={item.year} className="flex gap-4">
              <span className="shrink-0 rounded bg-sun px-2.5 py-1 font-display text-lg leading-tight font-bold">
                {item.year}
              </span>
              <span className="min-w-0 pt-0.5 text-lg leading-snug">{t(item.text)}</span>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
