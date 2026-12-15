"use client";

import { useT } from "@/i18n/context";
import { useState } from "react";
import { placePins } from "@/data/places";
import type { Project } from "@/data/projects";
import { mapPoint, mapSize, outline } from "@/data/sri-lanka";
import { KindTags } from "./kind-tags";

type Pin = {
  name: string;
  x: number;
  y: number;
  /** One line per project at this place, newest first. */
  work: { year: string; project: Project }[];
};

/** Gathers the places of these projects into pins. One place is one project. */
function pinsOf(projects: Project[]) {
  const pins = new Map<string, Pin>();
  for (const project of projects) {
    for (const site of project.sites) {
      const known = placePins[site.place];
      if (!known) continue;
      const { x, y } = mapPoint(...known.at);
      const pin = pins.get(known.pin) ?? { name: known.pin, x, y, work: [] };
      pin.work.push({ year: project.year, project });
      pins.set(known.pin, pin);
    }
  }
  // Busiest places first in the list; on the map, southern pins are drawn last so they sit on top.
  return [...pins.values()].sort((a, b) => b.work.length - a.work.length || a.name.localeCompare(b.name));
}

/**
 * Map of Sri Lanka with a pin at every place we have worked, for the projects on
 * show. Choosing a pin, or a place in the list, shows what was built there.
 */
export function ProjectMap({ projects }: { projects: Project[] }) {
  const t = useT();
  const pins = pinsOf(projects);
  const [chosen, setChosen] = useState("");
  const pin = pins.find((each) => each.name === chosen);
  if (pins.length === 0) return null;

  const count = (n: number) => t(n === 1 ? "{count} project" : "{count} projects", { count: n });

  return (
    <section aria-labelledby="project-map-title" className="mt-16 border-t border-line pt-12 md:mt-20 md:pt-16">
      <h2 id="project-map-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
        {t("Where we have worked")}
      </h2>
      <p className="mt-2 max-w-2xl text-lg leading-relaxed text-muted">
        {t("{count} places across Sri Lanka. Choose a place to see the projects there.", { count: pins.length })}
      </p>

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,22rem)_1fr] lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-12">
        {/* Pins sit close together around Kandy, too close to be good buttons. They are a
            shortcut for the mouse and touch; the list of places beside the map does the same
            for everyone, keyboards and screen readers included. */}
        <div aria-hidden="true" className="relative mx-auto w-full max-w-sm md:max-w-none">
          <svg viewBox={`0 0 ${mapSize.width} ${mapSize.height}`} className="block w-full">
            <path d={outline} className="fill-film stroke-leaf/40 stroke-[1.5] [stroke-linejoin:round]" />
          </svg>
          {[...pins]
            .sort((a, b) => a.y - b.y)
            .map((each) => {
              const on = each.name === chosen;
              return (
                <span
                  key={each.name}
                  title={`${each.name}: ${count(each.work.length)}`}
                  onClick={() => setChosen(on ? "" : each.name)}
                  style={{ left: `${(each.x / mapSize.width) * 100}%`, top: `${(each.y / mapSize.height) * 100}%` }}
                  // The tap area is bigger than the dot, centred on the place.
                  className={`group absolute flex size-7 -translate-1/2 cursor-pointer items-center justify-center rounded-full ${on ? "z-10" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className={`block rounded-full ring-2 ring-white transition-transform duration-150 motion-reduce:transition-none ${on ? "size-4.5 scale-125 bg-sun ring-ink" : "size-3 bg-[#c63a27] group-hover:scale-125"}`}
                  />
                </span>
              );
            })}
          {pin && (
            <span
              style={{ left: `${(pin.x / mapSize.width) * 100}%`, top: `${(pin.y / mapSize.height) * 100}%` }}
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[calc(100%+0.875rem)] rounded bg-ink px-2 py-1 text-sm font-semibold whitespace-nowrap text-white"
            >
              {pin.name}
            </span>
          )}
        </div>

        <div>
          <div aria-live="polite">
            {pin ? (
              <div className="enter rounded-lg border border-line bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-xl font-bold tracking-tight">{pin.name}</h3>
                  <p className="text-muted">{count(pin.work.length)}</p>
                </div>
                <ul className="mt-4 grid gap-3">
                  {pin.work.map(({ year, project }) => (
                    <li key={project.slug} className="flex gap-3 border-t border-line pt-3">
                      <span className="w-24 shrink-0 font-display font-bold text-leaf-dark">{year}</span>
                      <span className="min-w-0">
                        <span className="block font-semibold">{project.title ? t(project.title) : t("Projects")}</span>
                        {project.kinds.length > 0 && (
                          <span className="mt-1.5 block">
                            <KindTags kinds={project.kinds} small />
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-field p-5 text-muted">
                {t("Choose a place on the map or in the list.")}
              </p>
            )}
          </div>

          <h3 className="mt-8 font-semibold">{t("Places")}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {pins.map((each) => {
              const on = each.name === chosen;
              return (
                <li key={each.name}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setChosen(on ? "" : each.name)}
                    className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 text-left transition-colors ${on ? "border-leaf bg-leaf text-white" : "border-field bg-white hover:border-leaf"}`}
                  >
                    {each.name}
                    <span className={on ? "opacity-90" : "text-muted"}>({each.work.length})</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
