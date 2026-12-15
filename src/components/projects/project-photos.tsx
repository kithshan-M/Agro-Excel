"use client";

import { useT } from "@/i18n/context";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/components/ui/link";
import { placesOf, type Project, type ProjectPhoto } from "@/data/projects";
import { projectPhoto } from "@/lib/project-photo";

/** Photos shown before "See all". */
const first = 8;

type Shot = { photo: ProjectPhoto; project?: Project };

/**
 * Every photo in one grid: the ones of no project first, then the projects on show,
 * newest first. A photo opens full screen, with its project and a link to it, if it has one.
 */
export function ProjectPhotos({ projects, general = [] }: { projects: Project[]; general?: ProjectPhoto[] }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [all, setAll] = useState(false);
  const [current, setCurrent] = useState(0);
  const [startX, setStartX] = useState<number | null>(null);
  const shots: Shot[] = [
    ...general.map((photo) => ({ photo })),
    ...projects.flatMap((project) => (project.photos ?? []).map((photo) => ({ photo, project }))),
  ];

  useEffect(() => {
    // Leaving the page keeps it in memory, so close the viewer first.
    const element = dialog.current;
    return () => element?.close();
  }, []);

  if (shots.length === 0) return null;

  const shown = all ? shots : shots.slice(0, first);
  const shot = shots[current];
  const name = (project: Project) => (project.title ? t(project.title) : placesOf(project));
  const move = (by: number) => setCurrent((index) => Math.min(Math.max(index + by, 0), shots.length - 1));

  function open(index: number) {
    setCurrent(index);
    dialog.current?.showModal();
  }

  // Buttons at the ends stay focusable, so the arrow keys keep working.
  const round =
    "flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-ink transition-colors hover:bg-sun aria-disabled:cursor-default aria-disabled:bg-white/25 aria-disabled:text-white/60";
  const icon = "size-5 fill-none stroke-current stroke-[2.5] [stroke-linecap:round]";

  return (
    <section aria-labelledby="project-photos-title" className="mt-16 border-t border-line pt-12 md:mt-20 md:pt-16">
      <h2 id="project-photos-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
        {t("Photos")}
      </h2>
      <p className="mt-2 max-w-2xl text-lg leading-relaxed text-muted">
        {t("{count} photos of our work. Choose one to see it larger.", { count: shots.length })}
      </p>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {shown.map(({ photo, project }, index) => (
          <li key={photo.file}>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => open(index)}
              className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-lg bg-film"
            >
              <Image
                {...projectPhoto(photo)}
                alt=""
                fill
                sizes="(min-width: 1024px) 270px, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
              />
              {/* Screen readers hear what the photo shows, then the project written on it. */}
              <span className="sr-only">
                {t("Photo {count} of {total}: {text}", { count: index + 1, total: shots.length, text: t(photo.alt) })}.{" "}
              </span>
              {/* The project (or else the caption) under the photo, on a shade so it can always be read. */}
              {(project || photo.caption) && (
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/85 to-transparent px-3 pt-8 pb-2.5 text-left text-white">
                  <span className="block text-sm leading-tight font-semibold sm:text-base">
                    {project ? name(project) : t(photo.caption)}
                  </span>
                  {project && <span className="mt-0.5 block text-xs text-white/85 sm:text-sm">{project.year}</span>}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      {!all && shots.length > first && (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="mt-6 inline-flex min-h-12 cursor-pointer items-center rounded-md border border-leaf bg-white px-6 font-semibold text-leaf transition-colors hover:bg-film"
        >
          {t("See all {count} photos", { count: shots.length })}
        </button>
      )}

      <dialog
        ref={dialog}
        aria-label={t("Photos")}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(-1);
          else if (event.key === "ArrowRight") move(1);
          else return;
          event.preventDefault();
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-ink text-white"
      >
        {shot && (
          <div className="flex h-full flex-col">
            <div className="flex min-h-16 items-center justify-between px-4 sm:px-6">
              <p role="status" className="font-semibold">
                {t("{count} of {total}", { count: current + 1, total: shots.length })}
              </p>
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md px-2 font-semibold"
              >
                {t("Close")}
                <svg viewBox="0 0 24 24" aria-hidden="true" className={icon}>
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            {/* Swipe sideways on a phone to move between photos. */}
            <div
              className="relative min-h-0 flex-1"
              onPointerDown={(event) => setStartX(event.clientX)}
              onPointerUp={(event) => {
                if (startX !== null && Math.abs(event.clientX - startX) > 50) move(event.clientX < startX ? 1 : -1);
                setStartX(null);
              }}
            >
              <Image
                key={shot.photo.file}
                {...projectPhoto(shot.photo)}
                alt={t(shot.photo.alt)}
                fill
                sizes="100vw"
                className="enter object-contain select-none"
                draggable={false}
              />
            </div>
            <div className="flex items-center gap-4 px-4 py-4 sm:px-6">
              <button
                type="button"
                aria-label={t("Previous")}
                aria-disabled={current === 0}
                onClick={() => move(-1)}
                className={round}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true" className={icon}>
                  <path d="m12 4-6 6 6 6" />
                </svg>
              </button>
              <div className="min-w-0 flex-1 text-center">
                {(shot.photo.caption || shot.photo.alt) && <p className="leading-snug">{t(shot.photo.caption || shot.photo.alt)}</p>}
                {shot.project && (
                  <p className="mt-1 text-sm text-white/80">
                    {name(shot.project)} · {shot.project.year}{" "}
                    <Link href={`/projects/${shot.project.slug}`} className="ml-1 font-semibold text-sun underline underline-offset-4">
                      {t("View project")}
                    </Link>
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label={t("Next")}
                aria-disabled={current === shots.length - 1}
                onClick={() => move(1)}
                className={round}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true" className={icon}>
                  <path d="m8 4 6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
