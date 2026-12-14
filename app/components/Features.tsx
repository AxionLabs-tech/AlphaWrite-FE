import { Lock, FileText, Target } from "lucide-react";
import { Reveal, StaggerGroup, StaggerItem } from "./motion/Reveal";

const DETECTORS = [
  "Turnitin",
  "GPTZero",
  "Copyleaks",
  "ZeroGPT",
  "QuillBot",
  "Grammarly",
];

export default function Features() {
  return (
    <section id="features" style={{ background: "#f3effd" }}>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-6 py-24">
        <Reveal className="flex flex-col items-center gap-3.5 text-center">
          <span className="inline-flex items-center rounded-full border border-[#d9d0f5] bg-white px-3 py-[5px] text-[12px] font-bold text-ink">
            Why AlphaWrite
          </span>
          <h2 className="m-0 font-serif text-[clamp(2rem,5vw,3rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">
            Built for writers.{" "}
            <span className="italic" style={{ color: "#6642b6" }}>
              Sounds
            </span>{" "}
            like you.
          </h2>
          <p className="m-0 text-[17px] leading-[26px] text-ink-muted">
            Everything you need to write with AI and still sound like yourself.
          </p>
        </Reveal>

        <StaggerGroup className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* 01 — dark, spans 2 rows */}
          <StaggerItem
            as="article"
            className="v3-lift flex min-h-[360px] flex-col gap-3.5 rounded-[24px] p-8 text-white md:row-span-2"
            style={{ background: "#1a1233" }}
          >
            <span
              className="text-[12px] font-bold"
              style={{ color: "#b5aecb" }}
            >
              01 / 04
            </span>
            <h3 className="m-0 font-serif text-[32px] font-semibold leading-[38px]">
              Six detectors, one click
            </h3>
            <p
              className="m-0 flex-1 text-[15px] leading-[23px]"
              style={{ color: "#cfc6ea" }}
            >
              The AI detector checks your text against six major detectors at
              once, so you can see how it reads in seconds. Detectors are not
              always reliable, so treat scores as a guide.
            </p>
            <div className="flex flex-wrap gap-2">
              {DETECTORS.map((d) => (
                <span
                  key={d}
                  className="rounded-full px-3 py-1.5 text-[12px] font-bold"
                  style={{ background: "#2a2148", color: "#e9e0ff" }}
                >
                  ● {d}
                </span>
              ))}
            </div>
          </StaggerItem>

          {/* 02 — Private by default */}
          <StaggerItem as="article" className="v3-lift flex flex-col gap-2.5 rounded-[24px] bg-white p-6">
            <FeatureCardHeader icon={Lock} index="02 / 04" />
            <h3 className="m-0 text-[18px] font-extrabold text-ink">
              Private by default
            </h3>
            <p className="m-0 text-[14px] leading-[21px] text-ink-muted">
              Never used for training. Deleted after 30 days or when you say.{" "}
              <a
                href="/privacy"
                className="font-semibold text-brand hover:text-brand-deep"
              >
                Privacy policy
              </a>
            </p>
          </StaggerItem>

          {/* 03 — Works with any AI */}
          <StaggerItem as="article" className="v3-lift flex flex-col gap-2.5 rounded-[24px] bg-white p-6">
            <FeatureCardHeader icon={FileText} index="03 / 04" />
            <h3 className="m-0 text-[18px] font-extrabold text-ink">
              Works with any AI
            </h3>
            <p className="m-0 text-[14px] leading-[21px] text-ink-muted">
              ChatGPT, Claude, Gemini or whatever you use. Paste the output or
              upload a file.
            </p>
          </StaggerItem>

          {/* 04 — Your meaning, kept — spans 2 cols */}
          <StaggerItem as="article" className="v3-lift flex flex-col gap-2.5 rounded-[24px] bg-white p-6 md:col-span-2">
            <FeatureCardHeader icon={Target} index="04 / 04" />
            <h3 className="m-0 text-[18px] font-extrabold text-ink">
              Your meaning, kept
            </h3>
            <p className="m-0 text-[14px] leading-[21px] text-ink-muted">
              Rewrites keep your ideas, tone and structure, with error-free
              grammar, in 20 languages. Compare versions and keep your
              favourite.
            </p>
          </StaggerItem>
        </StaggerGroup>
      </div>
    </section>
  );
}

function FeatureCardHeader({
  icon: Icon,
  index,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  index: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span
        className="flex size-9 items-center justify-center rounded-[10px]"
        style={{ backgroundColor: "#e9e0ff", color: "#6642b6" }}
      >
        <Icon className="size-[18px]" aria-hidden />
      </span>
      <span className="text-[12px] font-bold text-ink-muted">{index}</span>
    </div>
  );
}
