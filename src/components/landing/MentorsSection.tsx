import React from "react";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

export function MentorsSection() {
  const mentors = siteConfig.mentors;

  return (
    <section className="bg-[#F6F4FA] py-16 sm:py-22">
      <RevealOnScroll className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-[70ch]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            Mentors et experts
          </p>
          <h2 className="mt-2 font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-[#2A1650]">
            Des retours d&apos;expérience ancrés dans l&apos;écosystème béninois.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6B6577]">
            Des entrepreneurs et praticiens qui ont vécu les difficultés réelles
            de l&apos;écosystème béninois viendront témoigner, challenger les
            hypothèses et accompagner les équipes pendant et après le bootcamp.
          </p>
        </div>

        {mentors.length === 0 ? (
          <div className="mt-10 rounded-[16px] border border-dashed border-[#D3C6EA] bg-white px-6 py-10 text-center">
            <p className="font-serif text-lg font-medium text-[#2A1650]">
              Annonce prochaine des mentors
            </p>
            <p className="mt-2 text-sm text-[#6B6577]">
              La liste des mentors et experts confirmés sera publiée ici avant le
              lancement du bootcamp.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {mentors.map((mentor) => (
              <div
                key={mentor.id}
                className="flex min-w-0 items-center gap-4 rounded-[16px] border border-[#E6DDF5] bg-white p-5"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#E6DDF5] bg-[#F6F4FA]">
                  <Image
                    src={mentor.photoUrl}
                    alt={mentor.name}
                    width={64}
                    height={64}
                    sizes="64px"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif text-base font-semibold text-[#2A1650]">
                    {mentor.name}
                  </h3>
                  <p className="text-sm text-[#6B6577]">{mentor.role}</p>
                  {mentor.organization && (
                    <p className="text-xs font-medium text-[#6F42B8]">
                      {mentor.organization}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </RevealOnScroll>
    </section>
  );
}
