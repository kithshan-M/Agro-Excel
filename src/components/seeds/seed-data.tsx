import { getSeeds } from "@/lib/sanity";
import { SeedsProvider } from "./seeds-context";

/** Loads the seeds for everything inside. Wrap any page that shows or lists seeds. */
export async function SeedData({ children }: { children: React.ReactNode }) {
  const { seeds, text } = await getSeeds();
  return (
    <SeedsProvider seeds={seeds} text={text}>
      {children}
    </SeedsProvider>
  );
}
