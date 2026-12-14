"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
  useTransform,
  useSpring,
  type MotionValue,
} from "framer-motion";
import { Zap } from "lucide-react";
import { Reveal } from "./motion/Reveal";

type Step = {
  num: string;
  title: string;
  body: string;
};

const STEPS: Step[] = [
  {
    num: "01",
    title: "Drop your draft in",
    body: "Paste text from ChatGPT, Claude, Gemini or whatever model you use — up to 4,000 words a request on Pro.",
  },
  {
    num: "02",
    title: "Rewrite in one click",
    body: "We rephrase it so it reads natural, with your meaning kept intact. Compare versions and keep the one that sounds like you.",
  },
  {
    num: "03",
    title: "Double-check your score",
    body: "Not sure yet? Run a free AI check and see your human, AI and paraphrased scores before you hand it in.",
  },
];

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = Math.min(
      STEPS.length - 1,
      Math.max(0, Math.floor(latest * STEPS.length))
    );
    if (next !== active) setActive(next);
  });

  return (
    <section
      id="how"
      ref={sectionRef}
      className="relative lg:h-[320vh]"
    >
      <div className="mx-auto max-w-[1200px] px-6 pt-20 pb-16 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-10">
      {/* Heading */}
      <Reveal className="mb-10 flex flex-col items-center gap-3 text-center lg:mb-8">
        <span className="inline-flex items-center rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px] font-semibold text-ink">
          How it works
        </span>
        <h2 className="m-0 max-w-[920px] font-serif text-[clamp(1.75rem,4.5vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">
          Three steps to writing that{" "}
          <span className="italic" style={{ color: "#6642b6" }}>
            sounds like you
          </span>
        </h2>
      </Reveal>

      {/* Split: steps (left) + preview (right) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        {/* Left: step cards */}
        <ol className="m-0 flex list-none flex-col gap-3 p-0 lg:self-center">
          {STEPS.map((s, i) => {
            const isActive = i === active;
            return (
              <li key={s.num}>
                <motion.button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-current={isActive ? "step" : undefined}
                  initial={false}
                  animate={{
                    backgroundColor: isActive ? "#1a1233" : "#ffffff",
                    borderColor: isActive ? "#1a1233" : "#e2dbf7",
                    scale: isActive ? 1 : 0.985,
                  }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full cursor-pointer overflow-hidden rounded-[24px] border p-5 text-left sm:p-6"
                >
                  <div className="flex items-start gap-4">
                    <motion.span
                      initial={false}
                      animate={{
                        backgroundColor: isActive ? "#a88cf7" : "#f3effd",
                        color: isActive ? "#1a1233" : "#5c5670",
                      }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="flex size-11 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums"
                      aria-hidden
                    >
                      {s.num}
                    </motion.span>
                    <div className="flex flex-col gap-2">
                      <motion.h3
                        initial={false}
                        animate={{ color: isActive ? "#ffffff" : "#1a1233" }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="m-0 text-[20px] font-semibold tracking-[-0.01em]"
                      >
                        {s.title}
                      </motion.h3>
                      <motion.p
                        initial={false}
                        animate={{ color: isActive ? "#cfc6ea" : "#5c5670" }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="m-0 text-[14px] leading-[22px]"
                      >
                        {s.body}
                      </motion.p>
                    </div>
                  </div>
                  <AnimatePresence>
                    {isActive && (
                      <StepProgressBar
                        scrollYProgress={scrollYProgress}
                        index={i}
                        total={STEPS.length}
                      />
                    )}
                  </AnimatePresence>
                </motion.button>
              </li>
            );
          })}

          {/* Try it now button */}
          <li className="mt-2">
            <Link
              href="#humanizer"
              className="inline-flex items-center gap-2.5 rounded-full bg-ink py-1.5 pl-1.5 pr-5 text-[14px] font-bold text-white transition hover:bg-ink/90"
            >
              <span
                className="flex size-8 items-center justify-center rounded-full"
                style={{ background: "#a88cf7" }}
                aria-hidden
              >
                <Zap className="size-4 text-white" strokeWidth={2.5} />
              </span>
              Try it now
            </Link>
          </li>
        </ol>

        {/* Right: preview (section is already pinned so no extra sticky) */}
        <div className="lg:self-stretch">
          <div
            className="relative flex h-full flex-col overflow-hidden rounded-[32px] p-8 sm:p-10"
            style={{
              background:
                "linear-gradient(135deg, #b9a3fa 0%, #efe9ff 50%, #f7dfb0 100%)",
              backgroundSize: "100% 100%",
            }}
          >
            <div className="flex flex-1 items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 24, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -16, scale: 0.98 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full"
                >
                  {active === 0 && <PreviewPaste />}
                  {active === 1 && <PreviewHumanize />}
                  {active === 2 && <PreviewCheck />}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Progress dots */}
            <div className="relative mt-6 flex items-center justify-center gap-1.5">
              {STEPS.map((_, i) => (
                <StepDot key={i} filled={i === active} />
              ))}
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}

function StepProgressBar({
  scrollYProgress,
  index,
  total,
}: {
  scrollYProgress: MotionValue<number>;
  index: number;
  total: number;
}) {
  // Local progress within this step's slice of the total scroll range.
  const local = useTransform(scrollYProgress, (p) => {
    const start = index / total;
    const end = (index + 1) / total;
    const v = (p - start) / (end - start);
    return Math.max(0, Math.min(1, v));
  });
  const smooth = useSpring(local, { stiffness: 60, damping: 20, mass: 1 });
  const width = useTransform(smooth, (v) => `${v * 100}%`);
  return (
    <motion.span
      aria-hidden
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="pointer-events-none absolute bottom-0 left-0 h-1 rounded-r-full"
      style={{
        width,
        background: "linear-gradient(to right, #a88cf7, #c9b8ff)",
      }}
    />
  );
}

function StepDot({ filled }: { filled: boolean }) {
  return (
    <motion.span
      animate={{
        width: filled ? 28 : 8,
        backgroundColor: filled ? "#1a1233" : "#c9bdf0",
      }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="h-2 rounded-full"
      aria-hidden
    />
  );
}

/* ---------- Preview panels ---------- */

function PreviewShell({
  label,
  children,
  footer,
}: {
  label: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-[480px] rounded-[22px] bg-white shadow-[0_24px_60px_rgba(26,18,51,0.14)]">
      {/* Chrome */}
      <div
        className="flex items-center justify-between border-b px-5 py-3.5"
        style={{ borderColor: "#efeaff" }}
      >
        <div className="flex items-center gap-2.5">
          <span className="size-3 rounded-full" style={{ background: "#e2dbf7" }} />
          <span className="size-3 rounded-full" style={{ background: "#e2dbf7" }} />
          <span className="size-3 rounded-full" style={{ background: "#e2dbf7" }} />
          <span className="ml-2 text-[13px] font-semibold text-ink-muted">
            {label}
          </span>
        </div>
        <span
          className="rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted"
          style={{ borderColor: "#e2dbf7" }}
        >
          Demo
        </span>
      </div>
      <div className="flex flex-col gap-4 p-6">
        {children}
        {footer}
      </div>
    </div>
  );
}

function PreviewPaste() {
  return (
    <PreviewShell
      label="Your draft"
      footer={
        <div className="flex items-center justify-between">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-medium text-ink"
            style={{ borderColor: "#e2dbf7" }}
          >
            <span className="size-1.5 rounded-full bg-ink" aria-hidden />
            28 words
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-ink py-1.5 pl-1.5 pr-4 text-[13px] font-medium text-white">
            <span
              className="flex size-7 items-center justify-center rounded-full"
              style={{ background: "#a88cf7" }}
              aria-hidden
            >
              <Zap className="size-3.5 text-white" strokeWidth={2.5} />
            </span>
            Humanize AI Writing
          </span>
        </div>
      }
    >
      <div
        className="min-h-[200px] rounded-2xl border p-5 text-[15px] leading-[25px] text-ink"
        style={{ borderColor: "#e2dbf7", background: "#fcfbff" }}
      >
        Moreover, it is crucial to acknowledge that AI writing tools have
        fundamentally transformed the manner in which students approach essays
        and assignments across every academic discipline.
      </div>
    </PreviewShell>
  );
}

function PreviewHumanize() {
  return (
    <PreviewShell
      label="Humanized"
      footer={
        <div className="flex items-center justify-between">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-medium text-ink"
            style={{ borderColor: "#e2dbf7" }}
          >
            <span className="size-1.5 rounded-full bg-brand" aria-hidden />
            Version 1 of 2
          </span>
          <span
            className="rounded-full px-3.5 py-2 text-[12px] font-semibold"
            style={{ background: "#f3effd", color: "#6642b6" }}
          >
            Meaning kept
          </span>
        </div>
      }
    >
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">
          Before
        </p>
        <div
          className="rounded-xl border p-4 text-[14px] leading-[22px] text-ink-muted line-clamp-2"
          style={{ borderColor: "#e2dbf7", background: "#fcfbff" }}
        >
          Moreover, it is crucial to acknowledge that AI writing tools have
          fundamentally transformed the manner in which students approach…
        </div>
      </div>
      <div>
        <p
          className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em]"
          style={{ color: "#6642b6" }}
        >
          After
        </p>
        <div
          className="rounded-xl border p-4 text-[15px] leading-[25px] text-ink"
          style={{ borderColor: "#c9bdf0", background: "#f3effd" }}
        >
          AI writing tools have quietly changed how students tackle essays —
          and most of them aren&apos;t going back.
        </div>
      </div>
    </PreviewShell>
  );
}

function PreviewCheck() {
  const scores = [
    { label: "Human", value: 92, color: "#16a34a" },
    { label: "AI", value: 6, color: "#dc2626" },
    { label: "Paraphrased", value: 2, color: "#f59e0b" },
  ];
  return (
    <PreviewShell label="AI Detector">
      <div className="flex items-center justify-between">
        <div>
          <p
            className="m-0 text-[11px] font-bold uppercase tracking-[0.14em]"
            style={{ color: "#16a34a" }}
          >
            Reads human
          </p>
          <p className="m-0 font-serif text-[44px] font-semibold leading-[1.1] text-ink">
            92%
          </p>
          <p className="m-0 text-[12px] text-ink-muted">
            across 6 detectors
          </p>
        </div>
        <span
          className="flex size-16 items-center justify-center rounded-full font-serif text-[17px] font-semibold"
          style={{ background: "#f3effd", color: "#6642b6" }}
        >
          AI
        </span>
      </div>
      <div className="flex flex-col gap-3">
        {scores.map((s) => (
          <div key={s.label} className="flex items-center gap-3">
            <span className="w-28 shrink-0 text-[13px] font-medium text-ink-muted">
              {s.label}
            </span>
            <div
              className="relative h-2 flex-1 overflow-hidden rounded-full"
              style={{ background: "#efeaff" }}
            >
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ background: s.color }}
                initial={{ width: 0 }}
                animate={{ width: `${s.value}%` }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <span className="w-12 shrink-0 text-right text-[13px] font-semibold tabular-nums text-ink">
              {s.value}%
            </span>
          </div>
        ))}
      </div>
    </PreviewShell>
  );
}
