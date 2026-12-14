"use client";

import { Reveal } from "./motion/Reveal";

type Testimonial = {
  quote: string;
  author: string;
  role: string;
};

const row1: Testimonial[] = [
  {
    quote:
      "AlphaWrite made my writing feel genuinely human. Fast, simple, and the AI scores finally stopped flagging me.",
    author: "Sonia Jonah",
    role: "Content writer",
  },
  {
    quote:
      "The Humanizer doesn't just rewrite — it keeps my voice. I use it on every long-form piece now.",
    author: "Marcus T.",
    role: "Editor",
  },
  {
    quote:
      "Six detectors in one click saved me hours. I can hand my essay in and actually sleep.",
    author: "Jordan P.",
    role: "Graduate student",
  },
  {
    quote:
      "I was skeptical. Three drafts later it's the only AI tool I kept paying for.",
    author: "Alex M.",
    role: "Copywriter",
  },
  {
    quote:
      "My tone came through perfectly. It reads like something I'd actually write at 2 a.m.",
    author: "Priya R.",
    role: "Journalism student",
  },
];

const row2: Testimonial[] = [
  {
    quote:
      "The side-by-side compare is the detail I didn't know I needed. I pick my favorite line and ship.",
    author: "Dr. Sarah K.",
    role: "Researcher",
  },
  {
    quote:
      "I run every ChatGPT draft through AlphaWrite before sending. Clients stopped asking if I used AI.",
    author: "Sam L.",
    role: "Freelance writer",
  },
  {
    quote:
      "Fastest humanizer I've used, and the detector actually agrees with Turnitin for once.",
    author: "Ben O.",
    role: "Student",
  },
  {
    quote:
      "Clean UI, no gimmicks, the output just sounds like me. That's the whole product.",
    author: "Nora V.",
    role: "Marketing lead",
  },
  {
    quote:
      "I write for three brand voices. It keeps each one distinct — I don't have to over-edit.",
    author: "Ethan W.",
    role: "Brand writer",
  },
];

export default function Testimonials() {
  return (
    <section
      id="testimonials"
      className="overflow-hidden px-4 py-24 sm:px-6 sm:py-28 lg:px-8"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal className="mb-14 flex flex-col items-center gap-3.5 text-center">
          <span className="inline-flex items-center rounded-full border border-line bg-white px-3 py-[5px] text-[12px] font-bold text-ink">
            Testimonials
          </span>
          <h2 className="m-0 max-w-[720px] font-serif text-[clamp(2rem,5vw,3rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">
            Loved by writers{" "}
            <span className="italic" style={{ color: "#6642b6" }}>
              who write for a living
            </span>
          </h2>
          <div className="mt-2 inline-flex items-center gap-2.5 rounded-full border border-line bg-white px-3.5 py-2 text-[13px] text-ink-muted">
            <span className="flex gap-0.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} />
              ))}
            </span>
            <span>
              <strong className="font-semibold text-ink">4.9 / 5</strong> ·
              1,200+ writers
            </span>
          </div>
        </Reveal>
      </div>

      {/* Dual marquee */}
      <Reveal delay={0.1}>
        <MarqueeRow items={row1} direction="left" />
        <div className="h-4" />
        <MarqueeRow items={row2} direction="right" />
      </Reveal>
    </section>
  );
}

function MarqueeRow({
  items,
  direction,
}: {
  items: Testimonial[];
  direction: "left" | "right";
}) {
  // Duplicate the list so a translateX(-50%) loop reads seamlessly.
  const doubled = [...items, ...items];
  return (
    <div className="group relative w-full overflow-hidden">
      {/* Edge fades */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-16 sm:w-28"
        style={{
          background:
            "linear-gradient(to right, var(--background), transparent)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-16 sm:w-28"
        style={{
          background:
            "linear-gradient(to left, var(--background), transparent)",
        }}
      />

      <div
        className={`flex gap-4 py-3 group-hover:[animation-play-state:paused] ${
          direction === "left"
            ? "animate-testimonial-marquee-left"
            : "animate-testimonial-marquee-right"
        }`}
        style={{ width: "max-content" }}
      >
        {doubled.map((t, i) => (
          <TestimonialCard key={`${t.author}-${i}`} t={t} />
        ))}
      </div>

      <style jsx global>{`
        @keyframes testimonial-marquee-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes testimonial-marquee-right {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        .animate-testimonial-marquee-left {
          animation: testimonial-marquee-left 48s linear infinite;
          will-change: transform;
        }
        .animate-testimonial-marquee-right {
          animation: testimonial-marquee-right 52s linear infinite;
          will-change: transform;
        }
      `}</style>
    </div>
  );
}

function TestimonialCard({ t }: { t: Testimonial }) {
  const initials = t.author
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <article
      className="relative flex w-[340px] shrink-0 flex-col gap-5 rounded-[22px] border bg-white p-6 shadow-[0_8px_24px_-12px_rgba(26,18,51,0.12)] sm:w-[380px]"
      style={{ borderColor: "#efeaff" }}
    >
      <span
        aria-hidden
        className="absolute right-5 top-3 font-serif text-[64px] leading-none"
        style={{ color: "#e9e0ff" }}
      >
        &ldquo;
      </span>

      <div className="flex gap-0.5" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} />
        ))}
      </div>

      <p className="relative m-0 text-[15px] leading-[24px] text-ink">
        {t.quote}
      </p>

      <div
        className="mt-auto flex items-center gap-3 border-t pt-4"
        style={{ borderColor: "#efeaff" }}
      >
        <div
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white"
          style={{
            background:
              "linear-gradient(135deg, #8d69f3 0%, #6642b6 100%)",
          }}
          aria-hidden
        >
          {initials}
        </div>
        <div>
          <p className="m-0 text-[14px] font-semibold tracking-tight text-ink">
            {t.author}
          </p>
          <p className="m-0 text-[12px] text-ink-muted">{t.role}</p>
        </div>
      </div>
    </article>
  );
}

function Star() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="#f2b84b"
      aria-hidden
    >
      <path d="M12 .587l3.668 7.568L24 9.75l-6 5.847L19.336 24 12 19.897 4.664 24 6 15.597 0 9.75l8.332-1.595z" />
    </svg>
  );
}
