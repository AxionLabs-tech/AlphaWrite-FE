"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useDemoText, DEFAULT_DEMO_TEXT } from "@/app/context/DemoContext";
import { Reveal } from "./motion/Reveal";

export default function FinalCTA() {
  const { setDemoText } = useDemoText();

  const handleTryFree = () => {
    setDemoText(DEFAULT_DEMO_TEXT);
    const formSection = document.getElementById("humanizer");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="cta"
      className="mx-auto max-w-[1200px] px-6 pb-20"
    >
      <Reveal
        className="flex flex-wrap items-center gap-12 overflow-hidden rounded-[32px] p-10 sm:p-14"
        style={{
          background:
            "linear-gradient(135deg, #8d69f3 0%, #6642b6 100%)",
        }}
      >
        {/* Left: copy */}
        <div className="flex min-w-0 flex-1 basis-[420px] flex-col gap-5 text-white">
          <span
            className="inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-bold text-white"
            style={{ background: "rgba(255,255,255,0.16)" }}
          >
            <Sparkles className="size-4" aria-hidden />
            Free to start
          </span>
          <h2 className="m-0 font-serif text-[clamp(2.25rem,5vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.02em]">
            Write smarter.
            <br />
            <span className="italic">Sound like you.</span>
          </h2>
          <p
            className="m-0 max-w-[440px] text-[17px] leading-[26px]"
            style={{ color: "#f1edfa" }}
          >
            Join 50,000+ writers who turn AI drafts into natural writing in
            about two seconds. Free to try, no card needed.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleTryFree}
              className="rounded-full bg-white px-6 py-[15px] text-[15px] font-extrabold transition hover:bg-white/90"
              style={{ color: "#6642b6" }}
            >
              Try it free
            </button>
            <Link
              href="#pricing"
              className="rounded-full border px-6 py-[14px] text-[15px] font-bold text-white transition hover:bg-white/10"
              style={{ borderColor: "rgba(255,255,255,0.5)" }}
            >
              See pricing
            </Link>
          </div>
        </div>

        {/* Right: floating cards */}
        <div className="relative min-h-[320px] min-w-0 flex-1 basis-[420px]">
          {/* Before card (top, slight -2deg tilt) */}
          <div
            className="v3-bob absolute right-0 top-0 flex flex-col gap-2.5 rounded-[18px] bg-white px-5 py-[18px] shadow-[0_18px_40px_rgba(18,13,34,0.25)]"
            style={{
              left: "6%",
              transform: "rotate(-2deg)",
              ["--r" as string]: "-2deg",
            }}
          >
            <div className="flex justify-between text-[12px] font-bold text-ink-muted">
              <span>Before</span>
              <span>AI draft</span>
            </div>
            <p className="m-0 text-[14px] leading-[21px] text-ink">
              It is important to note that the implementation of sustainable
              practices can significantly impact performance metrics.
            </p>
          </div>

          {/* After card (middle, dark, slight +1.5deg tilt) */}
          <div
            className="v3-bob v3-bob2 absolute left-0 flex flex-col gap-1.5 rounded-[16px] px-[18px] py-4 text-white shadow-[0_18px_40px_rgba(18,13,34,0.3)]"
            style={{
              top: 132,
              width: "74%",
              background: "#1a1233",
              transform: "rotate(1.5deg)",
              ["--r" as string]: "1.5deg",
            }}
          >
            <div
              className="text-[12px] font-extrabold"
              style={{ color: "#c9b8ff" }}
            >
              After · Humanized
            </div>
            <div className="text-[14px] leading-[20px]">
              When companies go sustainable, they often see real gains in
              performance.
            </div>
          </div>

          {/* ~2s badge card (bottom) */}
          <div
            className="v3-bob v3-bob3 absolute bottom-0 flex items-center gap-3 rounded-[16px] bg-white px-[18px] py-3.5 shadow-[0_18px_40px_rgba(18,13,34,0.25)]"
            style={{ right: "4%" }}
          >
            <span
              className="flex size-10 items-center justify-center rounded-full font-serif font-bold text-ink"
              style={{ background: "#f2b84b" }}
            >
              ~2s
            </span>
            <div>
              <div className="text-[14px] font-extrabold text-ink">
                Meaning preserved
              </div>
              <div className="text-[12px] text-ink-muted">
                Tone: Natural · Clarity: Clear
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
