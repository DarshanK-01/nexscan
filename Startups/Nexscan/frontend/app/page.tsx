"use client"

import { ShaderAnimation } from "@/components/ui/shader-lines"
import { LiquidButton } from "@/components/ui/designali-in/liquid-glass-button"
import { useEffect, useRef, useState } from "react"

const docTypes = [
  "Aadhaar card","PAN card","GST Invoice","Land record",
  "Bank statement","Prescription","Salary slip","Court order",
  "Degree certificate","Passport","Driving licence","Rent agreement",
]

const stats = [
  { value: "<1s",   label: "Extraction time", sub: "per document" },
  { value: "50+",   label: "Document types",  sub: "recognised" },
  { value: "12+",   label: "Indian scripts",  sub: "supported" },
  { value: "99.4%", label: "Field accuracy",  sub: "on test set" },
]

const features = [
  { icon: "✦", color: "violet", title: "Handwriting + Multilingual OCR",  desc: "Reads printed, handwritten, and mixed-script documents. Supports Hindi, Tamil, Bengali, Marathi and 12+ Indian scripts natively." },
  { icon: "⬡", color: "sky",    title: "Document Intelligence",           desc: "Identifies fields, tables, signatures, stamps, and image regions — laid out exactly as in the original document." },
  { icon: "◈", color: "emerald",title: "Word-like Editor",                desc: "Every scan produces a fully editable digital copy. Click any field to edit, reposition elements, export as PDF or DOCX." },
  { icon: "◎", color: "amber",  title: "AI Document Chat",                desc: "Ask anything about your document in plain English. Get cited answers in seconds, even across 200-page files." },
  { icon: "⬙", color: "rose",   title: "Searchable Vault",                desc: "Every document indexed by content, field value, and type. Find anything across your entire archive instantly." },
  { icon: "⟁", color: "indigo", title: "REST API & Webhooks",             desc: "POST a file, GET structured JSON with confidence scores and fraud flags. SDKs for Node, Python, Go." },
]

const testimonials = [
  { quote: "We process 4,000 loan applications a month. Nexscan cut our document verification time from 3 days to 40 minutes.", name: "Priya Menon",   role: "Head of Operations, FinServ NBFC",   avatar: "PM" },
  { quote: "The handwriting recognition on old land records is genuinely impressive. Nothing else we tried came close.",         name: "Arjun Tiwari", role: "CTO, PropTech Startup",              avatar: "AT" },
  { quote: "Our CA team stopped manually entering GST data entirely. The JSON output plugs straight into our ERP.",              name: "Sneha Kapoor", role: "Finance Director, Logistics Co.",    avatar: "SK" },
]

const pricing = [
  {
    name: "Free", price: "₹0", period: "forever",
    desc: "For individuals and small teams.",
    features: ["500 scans / month","5 document types","JSON export","7-day vault","Community support"],
    cta: "Start for free", href: "/auth/signup", highlight: false,
  },
  {
    name: "Pro", price: "₹2,499", period: "/ month",
    desc: "For growing teams with real document volume.",
    features: ["10,000 scans / month","All 50+ document types","AI chat & summarisation","Unlimited vault","Word-like editor","API + webhooks","Priority support"],
    cta: "Start Pro trial", href: "/auth/signup", highlight: true,
  },
  {
    name: "Enterprise", price: "Custom", period: "pricing",
    desc: "For high-volume teams with compliance needs.",
    features: ["Unlimited scans","On-premise option","Custom document types","SSO & audit logs","SLA guarantee","Dedicated CSM"],
    cta: "Talk to us", href: "#", highlight: false,
  },
]

const colorMap: Record<string, string> = {
  violet:  "text-[#E8C97A] bg-[#C9A84C]/10 border-[#C9A84C]/20",
  sky:     "text-[#E8C97A] bg-[#C9A84C]/10 border-[#C9A84C]/20",
  emerald: "text-[#E8C97A] bg-[#C9A84C]/10 border-[#C9A84C]/20",
  amber:   "text-[#E8C97A] bg-[#C9A84C]/10 border-[#C9A84C]/20",
  rose:    "text-[#E8C97A] bg-[#C9A84C]/10 border-[#C9A84C]/20",
  indigo:  "text-[#E8C97A] bg-[#C9A84C]/10 border-[#C9A84C]/20",
}

export default function NexscanLanding() {
  const [scrolled, setScrolled] = useState(false)
  const [heroPassed, setHeroPassed] = useState(false)
  const [activeDoc, setActiveDoc] = useState(0)
  const tickerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40)
      setHeroPassed(window.scrollY > window.innerHeight * 0.6)
    }
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const id = setInterval(() => setActiveDoc(p => (p + 1) % docTypes.length), 1600)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="bg-[#06080C] text-white selection:bg-[#C9A84C]/30 selection:text-[#F5E6B8]" style={{ fontFamily: "'DM Sans','Helvetica Neue',sans-serif" }}>

      {/* NAV — hidden until past intro */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${
        heroPassed
          ? scrolled
            ? "opacity-100 translate-y-0 bg-[#06080C]/90 backdrop-blur-xl border-b border-white/[0.06]"
            : "opacity-100 translate-y-0 bg-transparent"
          : "opacity-0 -translate-y-2 pointer-events-none"
      }`}>
        <div className="max-w-7xl mx-auto px-6 h-[62px] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Logo size={22} />
            <span className="text-[15px] font-bold tracking-[-0.03em] text-white">Nexscan</span>
          </div>
          <div className="hidden md:flex items-center gap-7 text-[13px] text-white/40">
            {[["Features","#features"],["How it works","#how"],["Pricing","#pricing"],["API","#api"]].map(([l,h]) => (
              <a key={l} href={h} className="hover:text-white/80 transition-colors">{l}</a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <a href="/auth/signin" className="hidden md:inline text-[13px] text-white/40 hover:text-white transition-colors px-3 py-1.5">Sign in</a>
            <a href="/auth/signup" className="text-[13px] font-semibold px-4 py-2 rounded-xl bg-[#C9A84C] hover:bg-[#B8943E] transition-colors text-black">Start for free</a>
          </div>
        </div>
      </nav>

      {/* ── INTRO — full screen shader + Nexscan only ── */}
      <section className="relative w-full h-screen overflow-hidden flex items-center justify-center">
        <ShaderAnimation />

        {/* dark vignette */}
        <div className="absolute inset-0 bg-black/35 z-[1]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#06080C] z-[2]" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40 z-[2]" />

        {/* Nexscan wordmark */}
        <div className="relative z-10 text-center select-none">
          <h1
            className="text-[clamp(5rem,16vw,14rem)] font-black leading-none tracking-[-0.05em] text-transparent bg-clip-text"
            style={{
              backgroundImage: "linear-gradient(135deg, #ffffff 0%, #F5E6B8 30%, #E8C97A 55%, #C9A84C 80%, #8B6914 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 0 80px rgba(201,168,76,0.7))",
            }}
          >
            Nexscan
          </h1>
          <p className="mt-5 text-[clamp(0.7rem,1.5vw,1rem)] text-white/30 tracking-[0.4em] uppercase font-light">
            Document Intelligence
          </p>
        </div>

        {/* scroll cue */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 animate-bounce">
          <p className="text-[10px] text-white/20 tracking-[0.2em] uppercase">Scroll</p>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 3v10M4 9l4 4 4-4" stroke="rgba(255,255,255,0.25)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </section>
      {/* HERO */}
      <section className="relative bg-[#06080C] flex flex-col items-center justify-center overflow-hidden py-32 px-6">
        <div className="absolute inset-0 z-[1] opacity-[0.025]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />
        <div className="absolute inset-0 z-[1]" style={{ background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(201,168,76,0.08), transparent)" }} />

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 border border-[#C9A84C]/25 bg-[#C9A84C]/8 rounded-full px-4 py-1.5 mb-10 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C9A84C] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C9A84C]" />
            </span>
            <span className="text-[11px] text-[#E8C97A]/80 tracking-[0.15em] uppercase font-medium">DocSense Engine — Now in beta</span>
          </div>

          <h1 className="text-[clamp(2.8rem,8vw,7rem)] font-black leading-[0.9] mb-6 text-white" style={{ letterSpacing: "-0.04em" }}>
            Every document.
            <br />
            <span className="text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg,#F5E6B8 0%,#E8C97A 40%,#C9A84C 100%)" }}>
              Understood instantly.
            </span>
          </h1>

          <div className="flex items-center justify-center gap-2.5 mb-8">
            <span className="text-white/30 text-[13px]">Works on</span>
            <div ref={tickerRef} className="relative overflow-hidden h-7 w-44 rounded-lg bg-white/[0.06] border border-white/[0.08] backdrop-blur-sm">
              {docTypes.map((d, i) => (
                <span key={d} className="absolute inset-0 flex items-center justify-center text-[12px] font-medium text-[#E8C97A] transition-all duration-500"
                  style={{ opacity: i === activeDoc ? 1 : 0, transform: i === activeDoc ? "translateY(0)" : "translateY(6px)" }}>
                  {d}
                </span>
              ))}
            </div>
            <span className="text-white/30 text-[13px]">and 40+ more</span>
          </div>

          <p className="text-[clamp(1rem,1.8vw,1.2rem)] text-white/45 max-w-2xl mx-auto leading-relaxed mb-12">
            Upload any document — photo, PDF, multi-page scan, WhatsApp forward — and get structured,
            searchable, editable intelligence in under a second.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
            <a href="/auth/signup">
              <LiquidButton className="text-white border border-[#C9A84C]/25 rounded-full" size="xl">
                Start for free
              </LiquidButton>
            </a>
            <a href="#how" className="group text-[14px] text-white/40 hover:text-white/70 transition-colors flex items-center gap-2">
              See how it works
              <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
            </a>
          </div>

          {/* Mini product preview */}
          <div className="relative mx-auto max-w-3xl">
            <div className="absolute -inset-4 rounded-3xl opacity-30" style={{ background: "radial-gradient(ellipse at center, rgba(201,168,76,0.3) 0%, transparent 70%)" }} />
            <div className="relative rounded-2xl border border-white/[0.1] bg-[#0b0d14] overflow-hidden shadow-2xl">
              <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/[0.07] bg-white/[0.02]">
                <div className="w-3 h-3 rounded-full bg-[#FF5F57]" />
                <div className="w-3 h-3 rounded-full bg-[#FEBC2E]" />
                <div className="w-3 h-3 rounded-full bg-[#28C840]" />
                <span className="ml-3 text-[11px] text-white/25 font-mono">Nexscan — Invoice_Aug_2024.pdf</span>
                <div className="ml-auto flex items-center gap-2">
                  <span className="text-[10px] text-emerald-400/70 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2 py-0.5">✓ Processed</span>
                  <span className="text-[10px] text-[#E8C97A]/60 bg-[#C9A84C]/10 border border-[#C9A84C]/20 rounded-full px-2 py-0.5">GST Invoice</span>
                </div>
              </div>
              <div className="grid grid-cols-2 divide-x divide-white/[0.06]">
                {/* Left: doc preview */}
                <div className="p-5 bg-white/[0.01]">
                  <p className="text-[10px] text-white/25 uppercase tracking-widest mb-3">Document</p>
                  <div className="bg-white rounded-lg p-4 text-[#1a1a1a]">
                    <p className="text-[11px] font-black text-center tracking-widest border-b border-[#ddd] pb-2 mb-3">TAX INVOICE</p>
                    {[["Invoice No.","INV-2024-00847"],["Date","12 Aug 2024"],["Seller","Reliance Retail Ltd."],["Total","₹1,24,000"]].map(([k,v]) => (
                      <div key={k} className="flex justify-between text-[10px] py-1 border-b border-[#f0f0f0]">
                        <span className="text-[#888]">{k}</span>
                        <span className="font-medium">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Right: extracted fields */}
                <div className="p-5">
                  <p className="text-[10px] text-white/25 uppercase tracking-widest mb-3">Extracted Fields</p>
                  <div className="flex flex-col gap-2">
                    {[
                      { k: "doc_type",   v: '"GST Invoice"',      c: "text-amber-300" },
                      { k: "confidence", v: "0.97",               c: "text-emerald-400" },
                      { k: "fraud_flag", v: "false",              c: "text-emerald-400" },
                      { k: "total",      v: '"₹1,24,000"',        c: "text-sky-300" },
                      { k: "gstin",      v: '"27AAACR5055K1ZS"',  c: "text-[#E8C97A]" },
                    ].map(f => (
                      <div key={f.k} className="flex items-center gap-2 text-[11px]" style={{ fontFamily: "monospace" }}>
                        <span className="text-sky-400/70">{f.k}</span>
                        <span className="text-white/20">:</span>
                        <span className={f.c}>{f.v}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/[0.06]">
                    <p className="text-[10px] text-white/25 mb-1.5">AI Answer</p>
                    <p className="text-[11px] text-white/60 leading-relaxed">&ldquo;Total amount due is ₹1,24,000 including 18% GST (CGST + SGST).&rdquo;</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-8 text-[11px] text-white/20 tracking-widest uppercase">
            Used by NBFCs · Hospital chains · Logistics firms · CA offices
          </p>
        </div>
      </section>

      {/* STATS */}
      <section className="border-y border-white/[0.06] relative overflow-hidden">
        <div className="absolute inset-0 opacity-25" style={{ background: "radial-gradient(ellipse 80% 60% at 50% 50%,rgba(201,168,76,0.1),transparent)" }} />
        <div className="relative max-w-6xl mx-auto px-6 py-16 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map(s => (
            <div key={s.label} className="text-center">
              <p className="text-[3rem] md:text-[3.8rem] font-black tracking-[-0.05em] leading-none mb-1"
                style={{ backgroundImage: "linear-gradient(135deg,#F5E6B8,#E8C97A,#C9A84C)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {s.value}
              </p>
              <p className="text-[13px] font-medium text-white/55">{s.label}</p>
              <p className="text-[11px] text-white/25 mt-0.5">{s.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="py-32 max-w-6xl mx-auto px-6">
        <div className="text-center mb-20">
          <p className="text-[11px] tracking-[0.2em] text-[#C9A84C]/60 uppercase mb-3">Process</p>
          <h2 className="text-4xl md:text-5xl font-black text-white" style={{ letterSpacing: "-0.035em" }}>
            From paper to intelligence{" "}
            <span className="text-white/20">in seconds</span>
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { n:"1", title:"Upload anything", body:"Drop a photo, PDF, scan, or forward from WhatsApp. Any quality, any length, any language.", icon:"↑" },
            { n:"2", title:"DocSense analyses", body:"Classifies document type, extracts every field, detects language, maps layout, flags anomalies.", icon:"◎" },
            { n:"3", title:"Use it your way", body:"Edit in the Word-like editor, query with AI, export JSON, search your vault, or trigger a webhook.", icon:"✦" },
          ].map((step, i) => (
            <div key={step.n} className="relative group">
              {i < 2 && <div className="hidden md:block absolute top-10 left-[calc(100%+10px)] w-5 h-px bg-gradient-to-r from-[#C9A84C]/30 to-transparent z-10" />}
              <div className="relative p-8 rounded-2xl border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04] hover:border-[#C9A84C]/20 transition-all duration-300 overflow-hidden h-full">
                <div className="absolute inset-0 bg-gradient-to-br from-[#C9A84C]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative z-10">
                  <div className="w-11 h-11 rounded-2xl bg-[#C9A84C]/15 border border-[#C9A84C]/25 flex items-center justify-center mb-6">
                    <span className="text-[18px] text-[#E8C97A]">{step.icon}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[10px] font-mono text-white/20 tracking-widest">STEP {step.n}</span>
                  </div>
                  <h3 className="text-[18px] font-bold text-white mb-3" style={{ letterSpacing: "-0.02em" }}>{step.title}</h3>
                  <p className="text-[13px] text-white/40 leading-relaxed">{step.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-16 max-w-7xl mx-auto px-6">
        <div className="mb-16 flex flex-col md:flex-row md:items-end gap-6 justify-between">
          <div>
            <p className="text-[11px] tracking-[0.2em] text-[#C9A84C]/60 uppercase mb-3">Platform</p>
            <h2 className="text-4xl md:text-5xl font-black text-white" style={{ letterSpacing: "-0.035em" }}>
              Built for real-world<br /><span className="text-white/20">document chaos.</span>
            </h2>
          </div>
          <p className="text-[14px] text-white/35 max-w-sm leading-relaxed">
            Indian paperwork is messy — smudged stamps, mixed scripts, 5th-generation photocopies.
            Nexscan was designed for this, not against it.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {features.map(f => (
            <div key={f.title} className="group relative p-7 rounded-2xl border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300 overflow-hidden">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `radial-gradient(ellipse 80% 60% at 0% 0%, rgba(201,168,76,0.08), transparent)` }} />
              <div className="relative z-10">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center mb-5 text-[15px] ${colorMap[f.color]}`}>
                  {f.icon}
                </div>
                <h3 className="text-[16px] font-bold text-white mb-2.5 group-hover:text-[#F5E6B8] transition-colors" style={{ letterSpacing: "-0.02em" }}>{f.title}</h3>
                <p className="text-[13px] text-white/38 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MARQUEE */}
      <section className="py-14 overflow-hidden border-y border-white/[0.04]">
        <p className="text-center text-[11px] tracking-[0.2em] text-white/20 uppercase mb-7">Recognises every document type Indians actually use</p>
        <div className="relative">
          <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[#06080C] to-transparent z-10" />
          <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[#06080C] to-transparent z-10" />
          <div className="flex gap-3 w-max" style={{ animation: "marquee 24s linear infinite" }}>
            {[...docTypes,...docTypes].map((d,i) => (
              <span key={i} className="flex-shrink-0 text-[12px] px-4 py-2 rounded-full border border-white/[0.08] bg-white/[0.03] text-white/40 font-medium">{d}</span>
            ))}
          </div>
        </div>
        <style>{`@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
      </section>

      {/* API SECTION */}
      <section id="api" className="py-32 border-b border-white/[0.06] relative overflow-hidden">
        <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 80% at 15% 50%,rgba(184,148,62,0.1),transparent)" }} />
        <div className="relative max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-[11px] tracking-[0.2em] text-[#C9A84C]/60 uppercase mb-4">Developer API</p>
            <h2 className="text-3xl md:text-4xl font-black text-white leading-tight mb-5" style={{ letterSpacing: "-0.035em" }}>
              One API call.<br /><span className="text-white/25">Fully structured output.</span>
            </h2>
            <p className="text-[14px] text-white/40 leading-relaxed mb-8 max-w-sm">
              POST a file to <code className="text-[#E8C97A] bg-white/5 px-1.5 py-0.5 rounded text-[12px]">/v1/scan</code>. Get back structured JSON with every field labelled, confidence-scored, and fraud-flagged.
            </p>
            <div className="flex flex-col gap-3 mb-8">
              {["Auto-detects document type — zero config","Handles 200-page PDFs natively","Webhooks on completion — no polling","SDKs for Node, Python, Go"].map(t => (
                <div key={t} className="flex items-center gap-3">
                  <span className="w-4 h-4 rounded-full border border-[#C9A84C]/40 flex items-center justify-center flex-shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C]" />
                  </span>
                  <p className="text-[13px] text-white/50">{t}</p>
                </div>
              ))}
            </div>
            <a href="#" className="inline-flex items-center gap-2 text-[13px] text-[#C9A84C] hover:text-[#E8C97A] transition-colors">View API docs →</a>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-[#0b0d12] overflow-hidden">
            <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/[0.06]">
              <div className="w-3 h-3 rounded-full bg-[#FF5F57]" />
              <div className="w-3 h-3 rounded-full bg-[#FEBC2E]" />
              <div className="w-3 h-3 rounded-full bg-[#28C840]" />
              <span className="ml-3 text-[11px] text-white/20 font-mono">nexscan.ts</span>
            </div>
            <pre className="p-6 text-[12px] leading-[1.9] overflow-x-auto" style={{ fontFamily: "'JetBrains Mono','Fira Code',monospace" }}>
              <code>
                <span className="text-white/20">{"// One call. Full intelligence."}</span>{"\n"}
                <span className="text-[#C9A84C]">const</span><span className="text-white/70"> res = </span><span className="text-[#C9A84C]">await</span><span className="text-white/70"> nexscan.</span><span className="text-[#E8C97A]">scan</span><span className="text-white/70">{"({"}</span>{"\n"}
                <span className="text-white/70">{"  file:  "}</span><span className="text-emerald-300">{'"aadhaar_scan.jpg"'}</span><span className="text-white/30">{",  // any format"}</span>{"\n"}
                <span className="text-white/70">{"  query: "}</span><span className="text-emerald-300">{'"What is the DOB?"'}</span><span className="text-white/30">{"  // optional"}</span>{"\n"}
                <span className="text-white/70">{"})"}</span>{"\n\n"}
                <span className="text-white/20">{"// → Structured response"}</span>{"\n"}
                <span className="text-white/30">{"{ "}</span>{"\n"}
                <span className="text-white/30">{"  doc_type:   "}</span><span className="text-amber-300">{'"Aadhaar Card"'}</span><span className="text-white/20">{","}</span>{"\n"}
                <span className="text-white/30">{"  fields:     "}</span><span className="text-sky-300">{"{ name, dob, uid, address }"}</span><span className="text-white/20">{","}</span>{"\n"}
                <span className="text-white/30">{"  confidence: "}</span><span className="text-emerald-400">{"0.99"}</span><span className="text-white/20">{","}</span>{"\n"}
                <span className="text-white/30">{"  answer:     "}</span><span className="text-amber-300">{'"15 March 1992"'}</span>{"\n"}
                <span className="text-white/30">{"}"}</span>
              </code>
            </pre>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-32 max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="text-[11px] tracking-[0.2em] text-[#C9A84C]/60 uppercase mb-3">Social proof</p>
          <h2 className="text-4xl md:text-5xl font-black text-white" style={{ letterSpacing: "-0.035em" }}>
            Teams that switched<br /><span className="text-white/20">don&apos;t go back.</span>
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {testimonials.map(t => (
            <div key={t.name} className="group p-7 rounded-2xl border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04] hover:border-[#C9A84C]/15 transition-all duration-300">
              <div className="flex gap-1 mb-5">
                {[1,2,3,4,5].map(s => <span key={s} className="text-amber-400 text-[12px]">★</span>)}
              </div>
              <p className="text-[14px] text-white/60 leading-relaxed mb-6 italic">&ldquo;{t.quote}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#C9A84C]/20 border border-[#C9A84C]/25 flex items-center justify-center flex-shrink-0">
                  <span className="text-[11px] font-bold text-[#E8C97A]">{t.avatar}</span>
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-white/80">{t.name}</p>
                  <p className="text-[11px] text-white/30">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-24 border-t border-white/[0.06] relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 0%,rgba(201,168,76,0.15),transparent)" }} />
        <div className="relative max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-[11px] tracking-[0.2em] text-[#C9A84C]/60 uppercase mb-3">Pricing</p>
            <h2 className="text-4xl md:text-5xl font-black text-white" style={{ letterSpacing: "-0.035em" }}>
              Simple, honest pricing
            </h2>
            <p className="text-[14px] text-white/35 mt-4">No hidden fees. No per-field charges. Just scans.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {pricing.map(p => (
              <div key={p.name} className={`relative flex flex-col rounded-2xl border p-7 transition-all duration-300 ${p.highlight ? "border-[#C9A84C]/40 bg-[#C9A84C]/8 shadow-[0_0_60px_rgba(201,168,76,0.15)]" : "border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04]"}`}>
                {p.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="text-[10px] font-bold text-black bg-[#C9A84C] rounded-full px-3 py-1 tracking-wide uppercase">Most popular</span>
                  </div>
                )}
                <div className="mb-6">
                  <p className="text-[12px] font-semibold text-white/40 uppercase tracking-widest mb-2">{p.name}</p>
                  <div className="flex items-baseline gap-1.5 mb-1">
                    <span className="text-[2.8rem] font-black text-white tracking-[-0.04em]">{p.price}</span>
                    <span className="text-[13px] text-white/30">{p.period}</span>
                  </div>
                  <p className="text-[13px] text-white/35">{p.desc}</p>
                </div>
                <div className="flex flex-col gap-2.5 flex-1 mb-8">
                  {p.features.map(f => (
                    <div key={f} className="flex items-center gap-2.5">
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M2.5 7l3 3 6-6" stroke={p.highlight ? "#E8C97A" : "rgba(255,255,255,0.3)"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="text-[13px] text-white/55">{f}</span>
                    </div>
                  ))}
                </div>
                <a href={p.href} className={`w-full py-2.5 rounded-xl text-[13px] font-semibold text-center transition-colors ${p.highlight ? "bg-[#C9A84C] hover:bg-[#B8943E] text-black" : "border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] text-white/70"}`}>
                  {p.cta}
                </a>
              </div>
            ))}
          </div>
          <p className="text-center text-[12px] text-white/20 mt-8">All plans include SOC 2 ready infrastructure · Data stored in India · DPDP compliant</p>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative py-44 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[900px] h-[600px] rounded-full" style={{ background: "radial-gradient(ellipse at center,rgba(201,168,76,0.18) 0%,rgba(184,148,62,0.06) 50%,transparent 80%)" }} />
        </div>
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.4) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.4) 1px,transparent 1px)", backgroundSize: "80px 80px" }} />
        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          <p className="text-[11px] tracking-[0.2em] text-[#C9A84C]/50 uppercase mb-6">Get started today</p>
          <h2 className="text-[clamp(2.4rem,6vw,5.5rem)] font-black text-white leading-[0.9] mb-8" style={{ letterSpacing: "-0.04em" }}>
            Stop entering data.<br />
            <span className="text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg,#F5E6B8 0%,#E8C97A 50%,#C9A84C 100%)" }}>
              Start understanding it.
            </span>
          </h2>
          <p className="text-[15px] text-white/35 max-w-md mx-auto mb-12 leading-relaxed">
            Free tier — 500 scans/month, no credit card required.<br />
            Enterprise plans for high-volume teams.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="/auth/signup">
              <LiquidButton className="text-white border border-[#C9A84C]/25 rounded-full" size="xl">
                Create free account
              </LiquidButton>
            </a>
            <a href="#" className="text-[14px] text-white/35 hover:text-white/60 transition-colors">Talk to our team →</a>
          </div>
          <p className="mt-10 text-[11px] text-white/15 tracking-wider uppercase">SOC 2 ready · Data stays in India · DPDP compliant</p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.06] py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-start justify-between gap-10 mb-12">
            <div className="max-w-[220px]">
              <div className="flex items-center gap-2 mb-3">
                <Logo size={18} />
                <span className="text-[14px] font-bold tracking-[-0.03em] text-white">Nexscan</span>
              </div>
              <p className="text-[12px] text-white/25 leading-relaxed">AI document intelligence for the real world. Built for India.</p>
              <div className="flex items-center gap-3 mt-4">
                {["𝕏","in","gh"].map(s => (
                  <a key={s} href="#" className="w-7 h-7 rounded-lg border border-white/[0.08] bg-white/[0.03] flex items-center justify-center text-[11px] text-white/30 hover:text-white/60 hover:border-white/[0.15] transition-all">{s}</a>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-x-14 gap-y-3 text-[12px]">
              {[
                ["Product",  ["Features","API","Pricing","Changelog","Status"]],
                ["Company",  ["About","Blog","Careers","Press","Contact"]],
                ["Legal",    ["Privacy","Terms","Security","DPA","Cookies"]],
              ].map(([heading, links]) => (
                <div key={heading as string}>
                  <p className="text-white/25 mb-3 text-[10px] uppercase tracking-widest">{heading as string}</p>
                  {(links as string[]).map(l => (
                    <a key={l} href="#" className="block text-white/35 hover:text-white/65 transition-colors mb-2">{l}</a>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-white/[0.05] pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-[11px] text-white/15">© 2025 Nexscan Technologies Pvt. Ltd. · Mumbai, India</p>
            <p className="text-[11px] text-white/15">Built with DocSense Engine™</p>
          </div>
        </div>
      </footer>

    </div>
  )
}

function Logo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none">
      <rect width="22" height="22" rx="5" fill="#C9A84C" />
      <path d="M6 8h10M6 11h7M6 14h9" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="16" cy="14" r="2.5" fill="none" stroke="white" strokeWidth="1.2" />
      <path d="M17.8 15.8L19.5 17.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}
