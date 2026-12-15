"use client";

import { useHref, useT, useWhatsapp } from "@/i18n/context";
import { useRef, useState } from "react";
import { Container } from "@/components/ui/container";
import { countProjects, districts, milestones, projectKinds, type Project, type ProjectPhoto } from "@/data/projects";
import { step } from "@/lib/motion";
import { noFilter, setProjectFilter, useProjectFilter, type ProjectFilter } from "@/lib/project-filter";
import { kindColours } from "./kind-tags";
import { ProjectCard, TextCard } from "./project-card";
import { ProjectMap } from "./project-map";
import { ProjectPhotos } from "./project-photos";

export const showProjectList = (behavior?: ScrollBehavior) =>
  document.getElementById("project-list")?.scrollIntoView({ behavior });

export function FilteredProjects({ projects, photos }: { projects: Project[]; photos?: ProjectPhoto[] }) {
  return <ProjectList projects={projects} photos={photos} filter={useProjectFilter()} />;
}

export function ProjectList({
  projects,
  photos = [],
  filter = noFilter,
}: {
  projects: Project[];
  /** Photos of our work that belong to no project. */
  photos?: ProjectPhoto[];
  filter?: ProjectFilter;
}) {
  const t = useT();
  const to = useHref();
  const whatsappLink = useWhatsapp();
  const { kind, district } = filter;
  const kinds = projectKinds.filter((name) =>
    projects.some((project) => project.kinds.includes(name)),
  );
  const inDistrict = projects.filter(
    (project) => !district || project.sites.some((site) => site.district === district),
  );
  const shown = inDistrict.filter((project) => !kind || project.kinds.includes(kind));
  const filtered = Boolean(kind || district);
  // One place is one project.
  const count = (name: (typeof districts)[number]) =>
    countProjects(projects.filter((project) => !kind || project.kinds.includes(kind)), name);
  const worked = districts.filter((name) =>
    projects.some((project) => project.sites.some((site) => site.district === name)),
  );
  const total = countProjects(projects);
  const shownCount = countProjects(shown, district);
  const others = districts.filter((name) => !worked.includes(name));

  function choose(change: Partial<ProjectFilter>) {
    setProjectFilter({ ...filter, ...change });
    // A shorter list could leave the visitor at the footer.
    const list = document.getElementById("project-list");
    if (list && list.getBoundingClientRect().top < 0) showProjectList("instant");
  }

  const names = { kind: t(kind), district: t(district) };
  const title = t(
    kind
      ? district
        ? "{kind} projects in {district}"
        : "{kind} projects"
      : district
        ? "Projects in {district}"
        : "Our journey since 1995",
    names,
  );
  const topic = kind
    ? district
      ? "{kind} in {district}"
      : "{kind}"
    : district
      ? "a project in {district}"
      : "a project";
  const control =
    "min-h-11 shrink-0 cursor-pointer whitespace-nowrap rounded-md border px-4 font-medium transition-colors hover:border-leaf";
  const off = "border-field bg-white";
  const on = "border-leaf bg-leaf text-white";

  return (
    <section id="project-list" aria-labelledby="project-list-title" className="scroll-mt-16">
      <div className="sticky top-[var(--header-offset,0px)] z-[5] border-b border-line bg-paper transition-[top] duration-300 motion-reduce:transition-none">
        <Container>
          {/* One sideways-scrolling row, the district first. */}
          {/* The right edge fades, so it is clear more buttons are off to the side. */}
          <div className="-mx-4 flex items-center gap-2.5 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] [mask-image:linear-gradient(to_right,#000_calc(100%-2rem),transparent)] max-sm:pr-10 sm:-mx-6 sm:px-6 sm:pr-12 lg:mx-0 lg:-ml-1 lg:pl-1">
            {kinds.length > 1 && (
              <div role="group" aria-label={t("Kind of work")} className="flex gap-2.5">
                <button type="button" aria-pressed={kind === ""} onClick={() => choose({ kind: "" })} className={`${control} ${kind === "" ? on : off}`}>
                  {t("All")}
                </button>
                {kinds.map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={kind === name}
                    onClick={() => choose({ kind: kind === name ? "" : name })}
                    className={`${control} inline-flex items-center gap-2 ${kind === name ? on : off}`}
                  >
                    {/* Same colour as the tag on the cards. */}
                    <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${kindColours[name].dot} ${kind === name ? "ring-2 ring-white" : ""}`} />
                    {t(name)}{" "}
                    <span className="opacity-75">
                      ({countProjects(inDistrict.filter((project) => project.kinds.includes(name)), district)})
                    </span>
                  </button>
                ))}
              </div>
            )}
            <select
              aria-label={t("District")}
              value={district}
              onChange={(event) => choose({ district: event.target.value as ProjectFilter["district"] })}
              className={`${control} order-first w-40 lg:w-44 ${district ? "border-leaf bg-film text-leaf-dark" : off}`}
            >
              <option value="">{t("All districts")}</option>
              <optgroup label={t("Where we have worked")}>
                {worked.map((name) => (
                  <option key={name} value={name}>
                    {t(name)} ({count(name)})
                  </option>
                ))}
              </optgroup>
              <optgroup label={t("Other districts")}>
                {others.map((name) => (
                  <option key={name}>{t(name)}</option>
                ))}
              </optgroup>
            </select>
          </div>
        </Container>
      </div>

      <Container className="pt-8 pb-16 md:pt-10 md:pb-24">
        <div className="flex min-h-11 flex-wrap items-center gap-x-5 gap-y-1">
          <h2 id="project-list-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t(title)}
          </h2>
          <p role="status" className="text-muted">
            {filtered
              ? t("{count} of {total}", { count: shownCount, total })
              : t(total === 1 ? "{count} project" : "{count} projects", { count: total })}
          </p>
          {filtered && (
            <button
              type="button"
              onClick={() => choose(noFilter)}
              className="min-h-11 cursor-pointer font-semibold text-leaf underline underline-offset-4 hover:text-leaf-dark"
            >
              {t("Clear filters")}
            </button>
          )}
        </div>
        {shown.length > 0 ? (
          <>
            <Roadmap key={title} projects={shown} full={!filtered} district={district} />
            {/* Photos of no project show only while nothing is filtered. */}
            <ProjectPhotos key={`photos-${title}`} projects={shown} general={filtered ? [] : photos} />
            <ProjectMap key={`map-${title}`} projects={shown} />
          </>
        ) : (
          <div className="enter mt-5 rounded-lg border border-line bg-white p-8 sm:p-12">
            <p className="font-display text-2xl font-semibold">{t("No projects to show here yet")}</p>
            <p className="mt-2 max-w-xl text-lg leading-relaxed text-muted">
              {t("Tell us what you have in mind and we will talk it through, or look at our other projects.")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={whatsappLink(topic, { kind: names.kind.toLowerCase(), district: names.district }) ?? to("/contact")}
                className="inline-flex min-h-12 items-center rounded-md bg-leaf px-6 font-semibold text-white transition-colors hover:bg-leaf-dark"
              >
                {district ? t("Ask us about {district}", names) : t("Ask us")}
              </a>
              <button
                type="button"
                onClick={() => choose(noFilter)}
                className="min-h-12 cursor-pointer rounded-md border border-leaf px-6 font-semibold text-leaf transition-colors hover:bg-film"
              >
                {t("See all projects")}
              </button>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}

/** "1999–2000" and "2008" as numbers, for putting the periods in order. */
const span = (year: string) => {
  const [start, end = start] = year.split(/[–-]/).map((part) => Number(part.trim()));
  return [start, end];
};

/** Newest stops shown before "Show earlier years", when nothing is filtered. */
const recent = 6;

/**
 * The projects as a journey, newest first: one stop per year or period, with its
 * projects beside it. Unfiltered, it starts with an invitation to be next, shows
 * the recent years and folds the earlier ones, ending with how it all began.
 */
function Roadmap({ projects, full, district }: { projects: Project[]; full: boolean; district: ProjectFilter["district"] }) {
  const t = useT();
  const to = useHref();
  const whatsappLink = useWhatsapp();
  const [open, setOpen] = useState(false);
  // The heading of each stop, for moving there with the keyboard.
  const heads = useRef(new Map<string, HTMLHeadingElement>());
  const keep = (key: string) => (element: HTMLHeadingElement | null) => {
    if (element) heads.current.set(key, element);
    else heads.current.delete(key);
  };

  const periods: { year: string; projects: Project[] }[] = [];
  for (const project of [...projects].sort((a, b) => {
    const [aStart, aEnd] = span(a.year);
    const [bStart, bEnd] = span(b.year);
    return bEnd - aEnd || bStart - aStart;
  })) {
    const last = periods[periods.length - 1];
    if (last?.year === project.year) last.projects.push(project);
    else periods.push({ year: project.year, projects: [project] });
  }

  // Filtered lists are short, so only the full roadmap folds.
  const folds = full && periods.length > recent + 2;
  const folded = folds && !open;
  const earlier = folds ? periods.slice(recent) : [];
  const earliest = span(milestones[0]?.year ?? earlier[earlier.length - 1]?.year ?? "")[0];
  const earlierYears = earlier.length > 0 ? `${earliest}–${span(earlier[0].year)[1]}` : "";

  // The newest stop of each decade, by the year it started: 2019–2020 is in the 2010s.
  const decades = new Map<number, string>();
  const keys = [
    ...periods.map((period) => period.year),
    ...(full ? [...milestones].reverse().map((item) => item.year) : []),
  ];
  for (const key of keys) {
    const decade = Math.floor(span(key)[0] / 10) * 10;
    if (!decades.has(decade)) decades.set(decade, key);
  }

  function unfold() {
    setOpen(true);
    // Keyboard and screen reader users carry on from the first year that appeared.
    requestAnimationFrame(() => heads.current.get(earlier[0].year)?.focus());
  }

  /** Opens the earlier years if needed, then moves to the decade's newest stop. */
  function jump(decade: number) {
    const key = decades.get(decade);
    if (!key) return;
    if (folded) setOpen(true);
    requestAnimationFrame(() => {
      const heading = heads.current.get(key);
      if (!heading) return;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      heading.closest("li")?.scrollIntoView({ behavior: still ? "instant" : "smooth", block: "start" });
      heading.focus({ preventScroll: true });
    });
  }

  // The line runs down the left on phones, and between the years and the projects on large screens.
  // The last stop hides the line below its dot, so the road ends there.
  const end =
    "after:absolute after:top-[1.375rem] after:bottom-0 after:left-[0.6875rem] after:w-0.5 after:bg-paper lg:after:left-[calc(9rem+1.5rem-1px)]";
  const stop =
    "relative scroll-mt-[calc(var(--header-offset,0px)+5.5rem)] pb-10 pl-10 last:pb-0 last:after:absolute last:after:top-[1.375rem] last:after:bottom-0 last:after:left-[0.6875rem] last:after:w-0.5 last:after:bg-paper lg:grid lg:grid-cols-[9rem_1fr] lg:gap-x-12 lg:pl-0 lg:last:after:left-[calc(9rem+1.5rem-1px)]";
  const dot = "absolute top-1.5 left-1 size-4 rounded-full ring-4 ring-paper lg:left-[calc(9rem+1.5rem-0.5rem)]";
  // The newest stop has a bigger dot, centred on the same line.
  const bigDot = "absolute top-1 left-0.5 size-5 rounded-full ring-4 ring-paper lg:left-[calc(9rem+1.5rem-0.625rem)]";
  const year = "font-display text-2xl leading-tight font-bold tracking-tight lg:text-right";

  const periodStop = (period: (typeof periods)[number], index: number) => {
    const newest = index === 0;
    const single = period.projects.length === 1;
    const count = countProjects(period.projects, district);
    return (
      <li
        key={period.year}
        hidden={folded && index >= recent}
        style={step(Math.min(index + 1, 4))}
        className={`enter ${stop}`}
      >
        <span aria-hidden="true" className={newest ? `${bigDot} bg-leaf ring-leaf/25` : `${dot} bg-leaf`} />
        <h3
          ref={keep(period.year)}
          tabIndex={-1}
          className={`${year} outline-none lg:sticky lg:top-[calc(var(--header-offset,0px)+5.5rem)] lg:self-start`}
        >
          {period.year}
          <span className="mt-0.5 block font-sans text-sm font-normal tracking-normal text-muted">
            {t(count === 1 ? "{count} project" : "{count} projects", { count })}
          </span>
          {newest && (
            <span className="mt-1.5 inline-block rounded bg-sun px-2 py-0.5 font-sans text-xs font-bold tracking-normal text-ink">
              {t("Latest")}
            </span>
          )}
        </h3>
        {/* A year with one project gets one wide card, with its facts side by side. */}
        <ul className={`mt-3 grid gap-4 lg:mt-0 ${single ? "" : "sm:grid-cols-2 xl:grid-cols-3"}`}>
          {period.projects.map((project) => (
            <li key={project.slug}>
              {project.photos?.length ? (
                <ProjectCard project={project} />
              ) : (
                <TextCard project={project} showYear={false} heading="h4" wide={single} />
              )}
            </li>
          ))}
        </ul>
      </li>
    );
  };

  return (
    <>
      {decades.size > 1 && (
        <nav aria-label={t("Jump to years")} className="mt-5">
          {/* One sideways-scrolling row on phones. */}
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
            {[...decades.keys()].map((decade) => (
              <li key={decade} className="shrink-0">
                <button
                  type="button"
                  onClick={() => jump(decade)}
                  className="flex min-h-11 cursor-pointer items-center rounded-full border border-field bg-white px-4 font-semibold transition-colors hover:border-leaf hover:text-leaf"
                >
                  {t("{year}s", { year: decade })}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <ol className="relative mt-8 before:absolute before:top-3 before:bottom-3 before:left-[0.6875rem] before:w-0.5 before:bg-line lg:before:left-[calc(9rem+1.5rem-1px)]">
        {full && (
          <li className={`enter ${stop}`}>
            <span aria-hidden="true" className={`${dot} border-2 border-leaf bg-paper`} />
            <h3 className={`${year} text-leaf`}>{t("Your project next")}</h3>
            <div className="mt-1 lg:mt-0.5">
              <p className="max-w-xl text-lg leading-snug">{t("Tell us about your land and what you want to grow.")}</p>
              <a
                href={whatsappLink("a project") ?? to("/contact")}
                className="mt-4 inline-flex min-h-12 items-center rounded-md bg-leaf px-6 font-semibold text-white transition-colors hover:bg-leaf-dark"
              >
                {t("Ask us")}
              </a>
            </div>
          </li>
        )}
        {periods.slice(0, folds ? recent : undefined).map(periodStop)}
        {folded && (
          // Ends the line while the earlier years are folded away.
          <li className={`${stop} pb-0 ${end}`}>
            <span aria-hidden="true" className={`${dot} border-2 border-dashed border-leaf bg-paper`} />
            <p className="text-sm text-muted lg:pt-1 lg:text-right">
              {t("{count} projects", { count: countProjects(earlier.flatMap((period) => period.projects)) })}
            </p>
            <div className="mt-2 lg:mt-0">
              <button
                type="button"
                aria-expanded={false}
                onClick={unfold}
                className="inline-flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-md border border-leaf bg-white px-5 py-2 text-left leading-snug font-semibold text-leaf transition-colors hover:bg-film max-sm:w-full"
              >
                {t("Show earlier years ({years})", { years: earlierYears })}
                <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4 shrink-0 fill-none stroke-current stroke-[2.5]">
                  <path d="m5 8 5 5 5-5" />
                </svg>
              </button>
            </div>
          </li>
        )}
        {/* Earlier years stay in the page while folded, for search engines and find in page. */}
        {earlier.map((period, index) => periodStop(period, index + recent))}
        {full &&
          [...milestones].reverse().map((item) => (
            <li key={item.year} hidden={folded} className={`enter ${stop}`}>
              <span aria-hidden="true" className={`${dot} bg-sun`} />
              <h3 ref={keep(item.year)} tabIndex={-1} className={`${year} outline-none`}>
                {item.year}
              </h3>
              <p className="mt-1 max-w-xl text-lg leading-snug lg:mt-0.5">{t(item.text)}</p>
            </li>
          ))}
      </ol>
    </>
  );
}
