"use client"

import { ShaderAnimation } from "@/components/ui/shader-lines"

export default function TestBg() {
  return (
    <div className="relative w-full h-screen overflow-hidden bg-black flex items-center justify-center">
      <ShaderAnimation />

      {/* Overlays */}
      <div className="absolute inset-0 bg-black/40 z-[1]" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60 z-[1]" />

      {/* Content */}
      <section className="relative z-10 text-center select-none">
        <h1
          className="text-[clamp(4rem,14vw,12rem)] font-black leading-none tracking-[-0.05em] text-transparent bg-clip-text"
          style={{
            backgroundImage: "linear-gradient(135deg, #ffffff 0%, #a78bfa 40%, #818cf8 70%, #60a5fa 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 0 60px rgba(139,92,246,0.5))",
          }}
        >
          Nexscan
        </h1>
        <p className="mt-4 text-[clamp(0.9rem,2vw,1.2rem)] text-white/40 tracking-[0.3em] uppercase font-light">
          Document Intelligence
        </p>
      </section>
    </div>
  )
}
