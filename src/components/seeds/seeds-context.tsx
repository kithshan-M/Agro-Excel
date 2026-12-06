"use client";

import { createContext, useContext } from "react";
import { seeds as sampleSeeds, type Seed } from "@/data/seeds";
import { MoreText } from "@/i18n/context";
import type { SeedText } from "@/lib/sanity";

const SeedsContext = createContext<Seed[]>(sampleSeeds);

/** Gives the seeds, and their Sinhala and Tamil text, to everything inside. */
export function SeedsProvider({
  seeds,
  text,
  children,
}: {
  seeds: Seed[];
  text: SeedText;
  children: React.ReactNode;
}) {
  return (
    <SeedsContext value={seeds}>
      <MoreText text={text}>{children}</MoreText>
    </SeedsContext>
  );
}

/** The seeds on sale. Outside a SeedData, the sample seeds. */
export const useSeeds = () => useContext(SeedsContext);
