"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";

// Lead-score colour rule: the colour always comes from the score.
function getBadgeClasses(score: number): string {
  if (score >= 60) return "bg-[#FDE7E5] text-[#B42318]"; // red
  if (score >= 30) return "bg-[#FEEFDD] text-[#A84B06]"; // orange
  return "bg-[#E3F4E8] text-[#1A7F37]"; // green
}

const PREVIEW_ROWS = [
  { score: 85, name: "Salon Mèche Rebelle", area: "Plateau", tags: ["No website", "3 reviews", "No hours"] },
  { score: 70, name: "Restaurant Chez Lina", area: "Little Italy", tags: ["No website", "9 reviews"] },
  { score: 50, name: "Atelier Vélo Rosemont", area: "Rosemont", tags: ["No website", "3.9 rating"] },
];

function LogoMark() {
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1F7A72]">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="white" strokeWidth={2.2} strokeLinecap="round">
        <circle cx="11" cy="11" r="6" />
        <path d="M20 20l-4.5-4.5" />
      </svg>
    </div>
  );
}

export default function LeftPanel() {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Play the background video at one-fifth speed (5x slower).
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.2;
    }
  }, []);

  return (
    <motion.aside
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative hidden w-1/2 flex-col items-center justify-center overflow-hidden bg-white px-16 lg:flex"
    >
      {/* Video container: 7px top/bottom/right, left flush */}
      <div className="absolute top-1.75 bottom-1.75 left-0 right-1.75 overflow-hidden rounded-r-2xl">
        {/* Background video (muted, looping, no audio) */}
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src="/15744913_3840_2160_24fps%20(online-video-cutter.com)(1).mp4"
          autoPlay
          loop
          muted
          playsInline
        />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/70 backdrop-blur-xs" />
      </div>

      <div className="relative z-10 mb-10 flex items-center justify-center gap-2.5">
        <LogoMark />
        <span className="text-base font-semibold tracking-tight text-white">Scoutly</span>
      </div>

      <h2 className="relative z-10 mb-8 text-center text-4xl font-semibold tracking-tight text-white">
        Know who to call next.
      </h2>

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white/60 p-3 shadow-sm ring-1 ring-[#D5E9E5]">
        <div className="flex flex-col gap-2">
          {PREVIEW_ROWS.map((row, i) => (
            <motion.div
              key={row.name}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08, duration: 0.35 }}
              className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-sm"
            >
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${getBadgeClasses(row.score)}`}>
                {row.score}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="truncate text-sm font-medium">{row.name}</span>
                  <span className="truncate text-[11px] text-neutral-400">{row.area}</span>
                </div>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {row.tags.map((tag) => (
                    <span key={tag} className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[10px] text-neutral-600">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className="flex shrink-0 items-center gap-1 rounded-md bg-[#111] px-2.5 py-1 text-[11px] font-medium text-white transition-transform hover:bg-neutral-800 active:scale-95"
              >
                <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
                </svg>
                Call
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.aside>
  );
}
