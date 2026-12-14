"use client";

import { Pencil } from "lucide-react";
import { motion } from "framer-motion";
import { useDemoText, DEFAULT_DEMO_TEXT } from "@/app/context/DemoContext";

const EASE = [0.22, 1, 0.36, 1] as const;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const child = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

export default function HeroSection() {
  const { setDemoText } = useDemoText();

  const handleTryFree = () => {
    setDemoText(DEFAULT_DEMO_TEXT);
    const formSection = document.getElementById("humanizer");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <motion.section
      id="top"
      className="mx-auto flex max-w-[1200px] flex-col items-center gap-7 px-6 pt-20 pb-12 text-center"
      variants={container}
      initial="hidden"
      animate="show"
    >
      <motion.span
        variants={child}
        className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px] font-semibold text-ink"
      >
        <span className="size-2 rounded-full bg-brand" aria-hidden />
        Trusted by 50,000+ writers
      </motion.span>

      <motion.h1
        variants={child}
        className="max-w-[900px] font-serif text-[clamp(2.75rem,8vw,5rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink"
      >
        Write smarter.
        <br />
        <motion.span
          className="inline-block italic"
          initial={{ backgroundSize: "0% 100%" }}
          animate={{ backgroundSize: "100% 100%" }}
          transition={{ duration: 0.9, delay: 0.5, ease: [0.6, 0, 0.2, 1] }}
          style={{
            backgroundImage: "linear-gradient(#e9e0ff, #e9e0ff)",
            backgroundRepeat: "no-repeat",
            color: "#6642b6",
            padding: "0 14px",
            borderRadius: 14,
          }}
        >
          Sound human.
        </motion.span>
      </motion.h1>

      <motion.p
        variants={child}
        className="m-0 max-w-[600px] text-[19px] leading-[30px] text-ink-muted"
      >
        Paste an AI-assisted draft and get it back clear, natural and in your
        own voice in about two seconds. Your meaning and tone stay intact.
      </motion.p>

      <motion.div
        variants={child}
        className="flex flex-wrap items-center justify-center gap-3"
      >
        <motion.button
          type="button"
          onClick={handleTryFree}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-2.5 rounded-full bg-ink py-[7px] pl-[7px] pr-2 text-[15px] font-bold text-white transition hover:bg-ink/90"
        >
          <span
            className="flex size-[34px] items-center justify-center rounded-full"
            style={{ backgroundColor: "#a88cf7" }}
            aria-hidden
          >
            <Pencil className="size-[18px]" strokeWidth={2.2} color="#1a1233" />
          </span>
          <span>Try it free</span>
          <span
            className="rounded-full px-2.5 py-[5px] text-[12px] font-bold"
            style={{ backgroundColor: "#3a3058", color: "#e9e0ff" }}
          >
            250 words
          </span>
        </motion.button>
        <motion.a
          href="#demo"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center rounded-full border border-[#d9d0f5] bg-white px-[22px] py-[14px] text-[15px] font-bold text-ink transition hover:bg-surface-raised"
        >
          See how it works
        </motion.a>
      </motion.div>

      <motion.div variants={child} className="mt-2 flex items-center gap-8">
        <div>
          <div className="font-serif text-[30px] font-semibold text-ink">
            50K+
          </div>
          <div className="text-[13px] text-ink-muted">Writers</div>
        </div>
        <div className="h-10 w-px bg-line" aria-hidden />
        <div>
          <div className="font-serif text-[30px] font-semibold text-ink">
            4.9/5
          </div>
          <div className="text-[13px] text-ink-muted">From 1,200+ reviews</div>
        </div>
      </motion.div>
    </motion.section>
  );
}
