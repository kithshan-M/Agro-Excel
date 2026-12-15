"use client";

import { useT } from "@/i18n/context";
import { useId, useState } from "react";
import { placePins } from "@/data/places";
import type { Project } from "@/data/projects";
import { mapPoint, mapSize, outline } from "@/data/sri-lanka";
import { KindTags } from "./kind-tags";

/** Towns shown in grey so the map is easy to read. side: where the name sits. */
const towns: { name: string; at: [number, number]; side: "start" | "end" | "middle" }[] = [
  { name: "Jaffna", at: [9.66, 80.02], side: "start" },
  { name: "Anuradhapura", at: [8.31, 80.4], side: "middle" },
  { name: "Trincomalee", at: [8.58, 81.21], side: "end" },
  { name: "Batticaloa", at: [7.72, 81.69], side: "end" },
  { name: "Galle", at: [6.05, 80.22], side: "start" },
];

/** 50 km across the drawing, at the middle of the island. */
const fiftyKm = mapPoint(7.8, 80.5 + 50 / 110.3).x - mapPoint(7.8, 80.5).x;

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
  const id = useId();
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

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,24rem)_1fr] lg:grid-cols-[minmax(0,30rem)_1fr] lg:gap-12 xl:grid-cols-[minmax(0,34rem)_1fr]">
        {/* Pins sit close together around Kandy, too close to be good buttons. They are a
            shortcut for the mouse and touch; the list of places beside the map does the same
            for everyone, keyboards and screen readers included. */}
        <div aria-hidden="true" className="mx-auto w-full max-w-sm md:max-w-none">
          <div className="overflow-hidden rounded-xl bg-[#dcecf1] bg-[radial-gradient(circle_at_30%_20%,rgb(255_255_255/0.55),transparent_60%)] p-3 sm:p-5">
            <div className="relative">
              <svg viewBox={`0 0 ${mapSize.width} ${mapSize.height}`} className="block w-full">
                <defs>
                  <linearGradient id={`${id}-land`} x1="0" y1="0" x2="0.6" y2="1">
                    <stop offset="0" stopColor="#eef6ee" />
                    <stop offset="1" stopColor="#cfe5d3" />
                  </linearGradient>
                  <filter id={`${id}-shadow`} x="-10%" y="-10%" width="120%" height="120%">
                    <feDropShadow dx="0" dy="5" stdDeviation="6" floodColor="#1d5e3a" floodOpacity="0.2" />
                  </filter>
                </defs>
                <path
                  d={outline}
                  fill={`url(#${id}-land)`}
                  filter={`url(#${id}-shadow)`}
                  className="stroke-[#7fb08f] stroke-[1.5] [stroke-linejoin:round]"
                />
                {/* A few towns to find your way, in grey. */}
                {towns.map((town) => {
                  const { x, y } = mapPoint(...town.at);
                  const dx = town.side === "end" ? -7 : town.side === "start" ? 7 : 0;
                  return (
                    <g key={town.name} className="fill-[#5f7468]">
                      <circle cx={x} cy={y} r="2.5" className="fill-white stroke-[#5f7468] stroke-[1.2]" />
                      <text
                        x={x + dx}
                        y={town.side === "middle" ? y - 7 : y + 4}
                        textAnchor={town.side}
                        className="text-[11px] font-medium tracking-wide"
                      >
                        {town.name}
                      </text>
                    </g>
                  );
                })}
                {/* North arrow and a 50 km scale. */}
                <g className="fill-[#5f7468] stroke-[#5f7468]" transform="translate(372 34)">
                  <path d="M0 -16 6 4 0 0 -6 4Z" className="stroke-1 [stroke-linejoin:round]" />
                  <text y="20" textAnchor="middle" className="stroke-0 text-[11px] font-bold">
                    N
                  </text>
                </g>
                <g className="fill-[#5f7468] stroke-[#5f7468]" transform={`translate(16 ${mapSize.height - 18})`}>
                  <path d={`M0 -5V0H${fiftyKm}V-5`} className="fill-none stroke-[1.5]" />
                  <text x={fiftyKm / 2} y="-9" textAnchor="middle" className="stroke-0 text-[11px] font-medium">
                    {t("50 km")}
                  </text>
                </g>
              </svg>
              {/* Lower pins are drawn last, so their tips stay on top. */}
              {[...pins]
                .sort((a, b) => a.y - b.y)
                .map((each) => {
                  const on = each.name === chosen;
                  const size = each.work.length >= 4 ? "w-6" : each.work.length >= 2 ? "w-5" : "w-4";
                  return (
                    <span
                      key={each.name}
                      title={`${each.name}: ${count(each.work.length)}`}
                      onClick={() => setChosen(on ? "" : each.name)}
                      style={{ left: `${(each.x / mapSize.width) * 100}%`, top: `${(each.y / mapSize.height) * 100}%` }}
                      // The tip of the pin is on the place; the tap area is a little bigger than the pin.
                      className={`group absolute flex h-9 w-7 -translate-x-1/2 -translate-y-full cursor-pointer items-end justify-center ${on ? "z-10" : ""}`}
                    >
                      <svg
                        viewBox="0 0 24 32"
                        className={`${on ? "w-7 text-sun" : `${size} text-[#c63a27]`} h-auto origin-bottom drop-shadow-[0_2px_2px_rgb(19_37_29/0.35)] transition-transform duration-150 group-hover:scale-115 motion-reduce:transition-none`}
                      >
                        <path
                          d="M12 31s10-10.2 10-18a10 10 0 0 0-20 0c0 7.8 10 18 10 18Z"
                          className={`fill-current stroke-2 ${on ? "stroke-ink" : "stroke-white"}`}
                        />
                        <circle cx="12" cy="13" r="4" className={on ? "fill-ink" : "fill-white"} />
                      </svg>
                    </span>
                  );
                })}
              {pin && (
                <>
                  <span
                    style={{ left: `${(pin.x / mapSize.width) * 100}%`, top: `${(pin.y / mapSize.height) * 100}%` }}
                    className="pointer-events-none absolute size-4 -translate-1/2 rounded-full bg-sun/70 motion-safe:animate-ping"
                  />
                  <span
                    style={{ left: `${(pin.x / mapSize.width) * 100}%`, top: `${(pin.y / mapSize.height) * 100}%` }}
                    className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[calc(100%+2.75rem)] rounded bg-ink px-2 py-1 text-sm font-semibold whitespace-nowrap text-white shadow-md"
                  >
                    {pin.name}
                  </span>
                </>
              )}
            </div>
          </div>
          <p className="mt-3 flex items-center justify-center gap-2 text-sm text-muted">
            <svg viewBox="0 0 24 32" className="h-auto w-3 text-[#c63a27]">
              <path d="M12 31s10-10.2 10-18a10 10 0 0 0-20 0c0 7.8 10 18 10 18Z" className="fill-current" />
            </svg>
            <svg viewBox="0 0 24 32" className="h-auto w-4.5 text-[#c63a27]">
              <path d="M12 31s10-10.2 10-18a10 10 0 0 0-20 0c0 7.8 10 18 10 18Z" className="fill-current" />
            </svg>
            {t("Bigger pins mark more projects.")}
          </p>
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
