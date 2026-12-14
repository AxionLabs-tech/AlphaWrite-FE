"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Reveal } from "./motion/Reveal";

export default function Demo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    const video = videoRef.current;
    if (!el || !video) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !video.src) {
            video.src = "/how-it-works.mp4";
            video.load();
            video.play().catch(() => {});
            io.disconnect();
            break;
          }
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="demo"
      ref={containerRef}
      className="mx-auto flex max-w-[1200px] flex-col items-center gap-9 px-6 pt-10 pb-24"
    >
      <Reveal className="flex flex-col items-center gap-3.5 text-center">
        <span className="inline-flex items-center rounded-full border border-line bg-white px-3 py-[5px] text-[12px] font-bold text-ink">
          Live demo
        </span>
        <h2 className="m-0 max-w-[820px] font-serif text-[clamp(2rem,5vw,3rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">
          The full round-trip,{" "}
          <span className="italic" style={{ color: "#6642b6" }}>
            in one take
          </span>
        </h2>
        <p className="m-0 max-w-[560px] text-[17px] leading-[26px] text-ink-muted">
          Paste, humanize, detect — watch AlphaWrite do the whole loop in
          about a minute.
        </p>
      </Reveal>

      <Reveal
        delay={0.1}
        className="v3-drift w-full max-w-[1000px] rounded-[32px] p-6"
        style={{
          background:
            "linear-gradient(135deg, #b9a3fa 0%, #efe9ff 50%, #f7dfb0 100%)",
        }}
      >
        <div
          className="relative overflow-hidden rounded-[20px] shadow-[0_20px_50px_rgba(26,18,51,0.2)]"
          style={{ aspectRatio: "16 / 9", background: "#1a1233" }}
        >
          <video
            ref={videoRef}
            loop
            muted
            playsInline
            preload="none"
            onLoadedData={() => setLoaded(true)}
            className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${
              loaded ? "opacity-100" : "opacity-0"
            }`}
          />
          {/* LIVE badge */}
          <span
            className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full px-2.5 py-[5px] text-[12px] font-extrabold text-ink"
            style={{ backgroundColor: "#f2b84b" }}
          >
            <span className="size-1.5 rounded-full bg-ink" aria-hidden />
            LIVE
          </span>
          {/* Play overlay (hidden once video is playing) */}
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3.5 transition-opacity duration-500 ${
              loaded ? "opacity-0" : "opacity-100"
            }`}
          >
            <span
              className="v3-ring flex size-[72px] items-center justify-center rounded-full border"
              style={{
                background: "rgba(255,255,255,0.14)",
                borderColor: "rgba(255,255,255,0.3)",
              }}
            >
              <Play
                className="size-7 translate-x-0.5 text-white"
                fill="currentColor"
                strokeWidth={0}
                aria-hidden
              />
            </span>
            <span
              className="text-[13px] font-bold tracking-[0.06em]"
              style={{ color: "#cfc6ea" }}
            >
              LIVE DEMO VIDEO
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
