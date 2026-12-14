"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal, StaggerGroup, StaggerItem } from "./motion/Reveal";

const faqs = [
  {
    question: "What is AlphaWrite?",
    answer:
      "An AI writing platform with three tools: a Humanizer that rewrites stiff, AI-sounding text into natural writing, an AI Detector that checks text against six detectors at once, and a Writing Assistant.",
  },
  {
    question: "How does the Humanizer work?",
    answer:
      "Paste or upload your text, pick a tone, and it rewrites sentence structure and word choice while keeping your meaning. Compare versions and keep the one you like.",
  },
  {
    question: "How accurate is the AI Detector?",
    answer:
      "AI detectors are not always reliable and can give different results for the same text. Use the scores as a guide, not as proof.",
  },
  {
    question: "What happens to my text?",
    answer:
      "Your text is never used to train AI models and you can delete it anytime. See our privacy policy for details.",
  },
  {
    question: "Can I cancel anytime?",
    answer:
      "Yes. Every plan can be cancelled anytime, and you keep access until the end of the period.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-[1200px] px-6 py-24">
      <div className="flex flex-wrap items-start gap-10">
        {/* Left: header */}
        <Reveal className="flex min-w-0 flex-1 basis-[300px] flex-col gap-3.5">
          <span className="inline-flex w-fit items-center rounded-full border border-line bg-white px-3 py-[5px] text-[12px] font-bold text-ink">
            FAQ
          </span>
          <h2 className="m-0 font-serif text-[clamp(1.75rem,4.5vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">
            Questions,{" "}
            <span className="italic" style={{ color: "#6642b6" }}>
              answered.
            </span>
          </h2>
          <p className="m-0 text-[15px] text-ink-muted">
            Still curious?{" "}
            <a
              href="mailto:alphawriteai@gmail.com"
              className="font-semibold text-brand hover:text-brand-deep"
            >
              Email us
            </a>
            .
          </p>
        </Reveal>

        {/* Right: accordion */}
        <StaggerGroup
          className="flex min-w-0 flex-[2_1_520px] flex-col gap-2.5"
          staggerChildren={0.06}
        >
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const num = String(index + 1).padStart(2, "0");
            return (
              <StaggerItem
                key={index}
                className="rounded-[18px] border bg-white px-5"
                style={{
                  borderColor: isOpen ? "#c9bdf0" : "#e2dbf7",
                  boxShadow: isOpen
                    ? "0 6px 20px rgba(26,18,51,0.06)"
                    : "none",
                }}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenIndex(isOpen ? null : index)
                  }
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center gap-4 py-[18px] text-left"
                >
                  <span className="text-[13px] font-bold text-ink-muted">
                    {num}
                  </span>
                  <span className="flex-1 text-[17px] font-bold text-ink">
                    {faq.question}
                  </span>
                  <span
                    className="flex size-9 shrink-0 items-center justify-center rounded-full transition-all duration-200"
                    style={{
                      background: isOpen ? "#1a1233" : "#f3effd",
                      color: isOpen ? "#ffffff" : "#6642b6",
                      transform: isOpen ? "rotate(180deg)" : "none",
                    }}
                  >
                    <ChevronDown
                      className="size-[18px]"
                      strokeWidth={2.4}
                      aria-hidden
                    />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        duration: 0.3,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="overflow-hidden"
                    >
                      <p className="m-0 mb-5 ml-9 text-[15px] leading-[23px] text-ink-muted">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
