"use client";

import Image from "next/image";
import { Reveal } from "./motion/Reveal";

const logos = [
  { src: "/ply.svg", alt: "Ply" },
  { src: "/harvard.svg", alt: "Harvard" },
  { src: "/stanford.svg", alt: "Stanford" },
  { src: "/durham.svg", alt: "Durham" },
];

export default function TrustedByUniversities() {
  return (
    <section
      className="mx-auto flex max-w-[1200px] flex-col items-center gap-8 px-4 pt-4 pb-24 text-center sm:px-6"
      aria-labelledby="trusted-heading"
    >
      {/* Heading block */}
      <Reveal className="w-full text-center">
        <h2
          id="trusted-heading"
          className="m-0 font-serif text-[clamp(1.75rem,4vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink"
        >
          Trusted by students in{" "}
          <span className="italic" style={{ color: "#6642b6" }}>
            top universities
          </span>
        </h2>
        <p className="mt-3 text-[15px] text-ink-muted sm:text-base">
          Join thousands of students leveling up their academics worldwide.
        </p>
      </Reveal>

      {/* Carousel container */}
      <div className="group relative w-full max-w-full overflow-hidden">
        {/* Left gradient edge */}
        <div
          className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-12 bg-gradient-to-r from-[#fcfbff] to-transparent sm:w-16"
          aria-hidden
        />
        {/* Right gradient edge */}
        <div
          className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-12 bg-gradient-to-l from-[#fcfbff] to-transparent sm:w-16"
          aria-hidden
        />

        {/* Marquee strip: two identical sets for seamless -50% loop */}
        <div
          className="flex items-center gap-12 whitespace-nowrap will-change-transform animate-trusted-marquee group-hover:[animation-play-state:paused] sm:gap-16 md:gap-24 lg:gap-28"
          style={{ width: "max-content" }}
        >
          {/* Set 1: full opacity */}
          {logos.map(({ src, alt }) => (
            <div key={`a-${alt}`} className="shrink-0">
              <Image
                src={src}
                alt={alt}
                width={120}
                height={48}
                className="h-8 w-auto object-contain sm:h-10 md:h-12"
              />
            </div>
          ))}
          {/* Set 2: same four, de-emphasized and ignored by assistive tech */}
          {logos.map(({ src, alt }) => (
            <div key={`b-${alt}`} className="shrink-0 opacity-70" aria-hidden>
              <Image
                src={src}
                alt=""
                width={120}
                height={48}
                className="h-8 w-auto object-contain sm:h-10 md:h-12"
              />
            </div>
          ))}
        </div>
      </div>

      <style jsx global>{`
        @keyframes trusted-marquee-keyframes {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-trusted-marquee {
          animation: trusted-marquee-keyframes 14s linear infinite;
        }
      `}</style>
    </section>
  );
}
