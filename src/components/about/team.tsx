"use client";

import { useT } from "@/i18n/context";
import Image from "next/image";
import { SectionHeading } from "@/components/sections/section-heading";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { team, workPhotos } from "@/data/about";

/** "S.B.S. Koralegedara" becomes "SK": the first initial and the surname. */
const initials = (name: string) => {
  const words = name.split(/[\s.]+/).filter(Boolean);
  return `${words[0]?.charAt(0) ?? ""}${words.length > 1 ? words[words.length - 1].charAt(0) : ""}`.toUpperCase();
};

/** Hidden until people are listed in src/data/about.ts. */
export function Team() {
  const t = useT();
  if (team.length === 0) return null;

  return (
    <section className="border-t border-line py-16 md:py-24">
      <Container>
        <SectionHeading title={t("Our directors")} />
        <ul className="mt-9 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {team.map((person, index) => (
            <Reveal as="li" key={person.fullName} index={index % 4} className="reveal-up">
              <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-film">
                {person.photo ? (
                  <Image
                    src={`/images/about/${person.photo}`}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 270px, (min-width: 768px) 33vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="font-display text-4xl font-bold text-leaf"
                  >
                    {initials(person.fullName)}
                  </span>
                )}
              </div>
              <h3 className="mt-4 text-lg font-semibold break-words">{person.fullName}</h3>
              <p className="text-muted">{t(person.role)}</p>
              {person.qualification && <p className="text-sm text-muted">{t(person.qualification)}</p>}
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/** Hidden until photos are listed in src/data/about.ts. */
export function WorkPhotos() {
  const t = useT();
  if (workPhotos.length === 0) return null;

  return (
    <section className="border-t border-line py-16 md:py-24">
      <Container>
        <SectionHeading title={t("Our work")} />
        <ul className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {workPhotos.map((photo, index) => (
            <Reveal
              as="li"
              key={photo.file}
              index={index % 3}
              className="reveal-up relative aspect-[4/3]"
            >
              <Image
                src={`/images/about/${photo.file}`}
                alt={t(photo.alt)}
                fill
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                className="rounded-lg bg-film object-cover"
              />
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
