"use client"

import { useState, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/components/lib/utils"
import { uploadDocument } from "@/lib/supabase/storage"
import { createClient } from "@/lib/supabase/client"
import { saveToVault } from "@/lib/supabase/vault"

type Stage = "idle" | "uploading" | "processing" | "done" | "error"

const PIPELINE_STEPS = [
  { id: "upload",      label: "Uploading file",          sub: "Transferring to secure storage" },
  { id: "classify",    label: "Classifying document",    sub: "Detecting type, language & orientation" },
  { id: "extract",     label: "Extracting content",      sub: "OCR + handwriting + multilingual pass" },
  { id: "structure",   label: "Structuring layout",      sub: "Mapping fields, tables & image regions" },
  { id: "reconstruct", label: "Reconstructing document", sub: "Building editable digital copy" },
]

interface AnalysisResult {
  docType: string
  language: string
  pages: number
  confidence: number
  fraudFlag: boolean
  fraudReasons: string[]
  summary: string
  fields: { key: string; value: string }[]
  images: number
  tables: number
  anomalies: string[]
}

export default function ScanPage() {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [stage, setStage] = useState<Stage>("idle")
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [currentStep, setCurrentStep] = useState(-1)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [storagePath, setStoragePath] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState("")

  async function handleFile(f: File) {
    setFile(f)
    setErrorMsg("")
    if (f.type.startsWith("image/")) setPreview(URL.createObjectURL(f))
    else setPreview(null)

    setStage("processing")
    setCompletedSteps([])
    setCurrentStep(0)

    // Step 0 — upload to storage
    let path: string | null = null
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const uploaded = await uploadDocument(f, user.id)
        path = uploaded.path
        setStoragePath(path)
      }
    } catch { /* non-fatal */ }
    setCompletedSteps([0])
    setCurrentStep(1)

    // Steps 1-3 — animate while Gemini analyses
    const animInterval = setInterval(() => {
      setCurrentStep(prev => {
        const next = prev + 1
        setCompletedSteps(c => [...c, prev])
        return next < 4 ? next : prev
      })
    }, 1800)

    // Call real analysis API
    try {
      const fd = new FormData()
      fd.append("file", f)
      const res = await fetch("/api/analyse", { method: "POST", body: fd })
      const data = await res.json()

      clearInterval(animInterval)

      if (!res.ok) throw new Error(data.error ?? "Analysis failed")

      // Normalise API response to our shape
      const analysisResult: AnalysisResult = {
        docType:      data.doc_type ?? "Unknown",
        language:     data.language ?? "Unknown",
        pages:        data.pages ?? 1,
        confidence:   data.confidence ?? 0.8,
        fraudFlag:    data.fraud_flag ?? false,
        fraudReasons: data.fraud_reasons ?? [],
        summary:      data.summary ?? "",
        fields:       (data.fields ?? []).map((f: { key: string; value: string }) => ({ key: f.key, value: f.value })),
        images:       data.images ?? 0,
        tables:       data.tables ?? 0,
        anomalies:    data.anomalies ?? [],
      }

      setCompletedSteps([0, 1, 2, 3, 4])
      setCurrentStep(4)
      setTimeout(() => {
        setResult(analysisResult)
        setStage("done")
      }, 400)
    } catch (err) {
      clearInterval(animInterval)
      setErrorMsg(err instanceof Error ? err.message : "Analysis failed")
      setStage("error")
    }
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }, [])

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) handleFile(f)
  }

  function reset() {
    setStage("idle")
    setFile(null)
    setPreview(null)
    setCurrentStep(-1)
    setCompletedSteps([])
    setResult(null)
    setStoragePath(null)
    setErrorMsg("")
    if (inputRef.current) inputRef.current.value = ""
  }

  return (
    <div className="min-h-full p-8 text-white" style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-[24px] font-black tracking-[-0.03em] text-white mb-1">New Scan</h1>
          <p className="text-[13px] text-white/35">Upload any document — photo, PDF, scan, DOCX</p>
        </div>
        {stage !== "idle" && (
          <button
            onClick={reset}
            className="text-[12px] text-white/30 hover:text-white/60 transition-colors flex items-center gap-1.5"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            Start over
          </button>
        )}
      </div>

      {stage === "idle" && <UploadZone dragOver={dragOver} setDragOver={setDragOver} onDrop={onDrop} onInputChange={onInputChange} inputRef={inputRef} />}

      {stage === "processing" && (
        <ProcessingView file={file} preview={preview} currentStep={currentStep} completedSteps={completedSteps} />
      )}

      {stage === "error" && (
        <div className="max-w-2xl mx-auto">
          <div className="flex flex-col items-center gap-4 p-10 rounded-2xl border border-red-500/20 bg-red-500/5 text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-500/25 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 6v5M10 14h.01" stroke="#f87171" strokeWidth="1.6" strokeLinecap="round" />
                <circle cx="10" cy="10" r="8.5" stroke="#f87171" strokeWidth="1.3" />
              </svg>
            </div>
            <div>
              <p className="text-[15px] font-semibold text-red-300/90 mb-1">Analysis failed</p>
              <p className="text-[13px] text-red-400/50">{errorMsg}</p>
            </div>
            <button onClick={reset} className="px-5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] transition-colors text-[13px] text-white/60">
              Try again
            </button>
          </div>
        </div>
      )}

      {stage === "done" && result && (
        <ResultView
          file={file}
          preview={preview}
          result={result}
          storagePath={storagePath}
          onOpenEditor={() => router.push("/scan/editor/1")}
          onReset={reset}
        />
      )}
    </div>
  )
}

// ── Upload Zone ──────────────────────────────────────────────────────────────

function UploadZone({ dragOver, setDragOver, onDrop, onInputChange, inputRef }: {
  dragOver: boolean
  setDragOver: (v: boolean) => void
  onDrop: (e: React.DragEvent) => void
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  inputRef: React.RefObject<HTMLInputElement | null>
}) {
  return (
    <div className="max-w-2xl mx-auto">
      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "relative flex flex-col items-center justify-center gap-5 rounded-3xl border-2 border-dashed cursor-pointer transition-all duration-200 py-20 px-8",
          dragOver
            ? "border-[#C9A84C]/70 bg-[#C9A84C]/10"
            : "border-white/[0.1] bg-white/[0.02] hover:border-white/[0.2] hover:bg-white/[0.04]"
        )}
      >
        {/* Ambient glow on drag */}
        {dragOver && (
          <div className="absolute inset-0 rounded-3xl pointer-events-none"
            style={{ background: "radial-gradient(ellipse at center, rgba(201,168,76,0.12) 0%, transparent 70%)" }} />
        )}

        <div className={cn(
          "w-16 h-16 rounded-2xl border flex items-center justify-center transition-all duration-200",
          dragOver ? "bg-[#C9A84C]/30 border-[#C9A84C]/50" : "bg-white/[0.04] border-white/[0.08]"
        )}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M14 18V8M14 8l-4 4M14 8l4 4" stroke={dragOver ? "#E8C97A" : "rgba(255,255,255,0.4)"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 20v1a2 2 0 002 2h14a2 2 0 002-2v-1" stroke={dragOver ? "#E8C97A" : "rgba(255,255,255,0.2)"} strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>

        <div className="text-center">
          <p className="text-[16px] font-semibold text-white/70 mb-1">
            {dragOver ? "Drop it here" : "Drop your document here"}
          </p>
          <p className="text-[13px] text-white/30">or click to browse — PDF, JPG, PNG, DOCX, TIFF</p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.docx,.tiff,.webp"
          className="hidden"
          onChange={onInputChange}
        />
      </div>

      {/* Supported types */}
      <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
        {["PDF", "JPG / PNG", "DOCX", "TIFF", "WhatsApp photo"].map(t => (
          <span key={t} className="text-[11px] px-3 py-1 rounded-full border border-white/[0.07] bg-white/[0.03] text-white/30">
            {t}
          </span>
        ))}
      </div>

      {/* Tips */}
      <div className="mt-8 grid grid-cols-3 gap-3">
        {[
          { icon: "📄", tip: "Multi-page PDFs supported up to 200 pages" },
          { icon: "✍️", tip: "Handwritten text extracted automatically" },
          { icon: "🌐", tip: "50+ languages including all Indian scripts" },
        ].map(t => (
          <div key={t.tip} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
            <p className="text-xl mb-2">{t.icon}</p>
            <p className="text-[11px] text-white/30 leading-relaxed">{t.tip}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Processing View ──────────────────────────────────────────────────────────

function ProcessingView({ file, preview, currentStep, completedSteps }: {
  file: File | null
  preview: string | null
  currentStep: number
  completedSteps: number[]
}) {
  return (
    <div className="max-w-2xl mx-auto">
      {/* File card */}
      <div className="flex items-center gap-4 p-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] mb-8">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="preview" className="w-12 h-12 rounded-xl object-cover border border-white/[0.08]" />
        ) : (
          <div className="w-12 h-12 rounded-xl bg-[#C9A84C]/20 border border-[#C9A84C]/20 flex items-center justify-center flex-shrink-0">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M3 2h9l4 4v10a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z" stroke="#E8C97A" strokeWidth="1.3" />
              <path d="M12 2v4h4" stroke="#E8C97A" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-medium text-white/80 truncate">{file?.name}</p>
          <p className="text-[11px] text-white/30 mt-0.5">{file ? (file.size / 1024).toFixed(1) + " KB" : ""}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E8C97A] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E8C97A]" />
          </span>
          <span className="text-[11px] text-[#E8C97A]/70">Processing</span>
        </div>
      </div>

      {/* Pipeline steps */}
      <div className="flex flex-col gap-2">
        {PIPELINE_STEPS.map((step, i) => {
          const done = completedSteps.includes(i)
          const active = currentStep === i && !done
          const pending = i > currentStep

          return (
            <div
              key={step.id}
              className={cn(
                "flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300",
                done ? "border-emerald-500/20 bg-emerald-500/5" :
                active ? "border-[#C9A84C]/30 bg-[#C9A84C]/8" :
                "border-white/[0.05] bg-white/[0.01] opacity-40"
              )}
            >
              {/* Step indicator */}
              <div className={cn(
                "w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300",
                done ? "bg-emerald-500/20 border border-emerald-500/30" :
                active ? "bg-[#C9A84C]/30 border border-[#C9A84C]/40" :
                "bg-white/[0.04] border border-white/[0.07]"
              )}>
                {done ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : active ? (
                  <div className="w-3 h-3 rounded-full border-2 border-[#E8C97A] border-t-transparent animate-spin" />
                ) : (
                  <span className="text-[10px] font-mono text-white/20">{String(i + 1).padStart(2, "0")}</span>
                )}
              </div>

              <div className="flex-1">
                <p className={cn(
                  "text-[13px] font-medium transition-colors",
                  done ? "text-emerald-300/80" : active ? "text-white/80" : "text-white/30"
                )}>
                  {step.label}
                </p>
                <p className={cn(
                  "text-[11px] mt-0.5 transition-colors",
                  done ? "text-emerald-400/40" : active ? "text-white/30" : "text-white/15"
                )}>
                  {step.sub}
                </p>
              </div>

              {active && (
                <div className="flex gap-0.5">
                  {[0, 1, 2].map(d => (
                    <div
                      key={d}
                      className="w-1 h-1 rounded-full bg-[#E8C97A]/60 animate-bounce"
                      style={{ animationDelay: `${d * 0.15}s` }}
                    />
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Result View ──────────────────────────────────────────────────────────────

type VaultState = "idle" | "saving" | "saved" | "error"

function ResultView({ file, preview, result, storagePath, onOpenEditor, onReset }: {
  file: File | null
  preview: string | null
  result: AnalysisResult
  storagePath: string | null
  onOpenEditor: () => void
  onReset: () => void
}) {
  const router = useRouter()
  const [vaultState, setVaultState] = useState<VaultState>("idle")
  const [vaultError, setVaultError] = useState("")

  async function handleSaveToVault() {
    if (vaultState === "saved") {
      router.push("/vault")
      return
    }
    setVaultState("saving")
    setVaultError("")
    try {
      await saveToVault({
        name: file?.name ?? "Untitled document",
        file_path: storagePath ?? "",
        file_size: file?.size,
        doc_type: result.docType,
        language: result.language,
        pages: result.pages,
        confidence: result.confidence,
        fraud_flag: result.fraudFlag,
        fields: result.fields,
        images: result.images,
        tables: result.tables,
      })
      setVaultState("saved")
    } catch (e) {
      setVaultState("error")
      setVaultError(e instanceof Error ? e.message : "Failed to save")
    }
  }

  function handleDownloadJSON() {
    const json = JSON.stringify({
      doc_type: result.docType,
      language: result.language,
      pages: result.pages,
      confidence: result.confidence,
      fraud_flag: result.fraudFlag,
      fields: Object.fromEntries(result.fields.map(f => [f.key.toLowerCase().replace(/[^a-z0-9]/g, "_"), f.value])),
    }, null, 2)
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${file?.name?.replace(/\.[^.]+$/, "") ?? "document"}_nexscan.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Success banner */}
      <div className="flex items-center gap-3 p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 mb-6">
        <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 7l4 4 6-6" stroke="#34d399" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="flex-1">
          <p className="text-[13px] font-medium text-emerald-300/90">Document processed successfully</p>
          <p className="text-[11px] text-emerald-400/40 mt-0.5">{result.pages} page{result.pages > 1 ? "s" : ""} · {result.fields.length} fields extracted · {result.confidence * 100}% confidence</p>
        </div>
        <div className="flex items-center gap-2">
          {!result.fraudFlag ? (
            <span className="text-[11px] text-emerald-400/70 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2.5 py-1">✓ No fraud flags</span>
          ) : (
            <span className="text-[11px] text-red-400/70 bg-red-500/10 border border-red-500/20 rounded-full px-2.5 py-1">⚠ Fraud flag</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-5">
        {/* Left: doc preview + meta */}
        <div className="col-span-2 flex flex-col gap-4">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] overflow-hidden">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Document preview" className="w-full object-contain max-h-64" />
            ) : (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                  <path d="M6 4h14l8 8v16a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2z" stroke="#E8C97A" strokeWidth="1.5" />
                  <path d="M20 4v8h8" stroke="#E8C97A" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M10 16h12M10 20h8M10 24h10" stroke="#E8C97A" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
                <p className="text-[12px] text-white/30">{file?.name}</p>
              </div>
            )}
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 flex flex-col gap-3">
            <MetaRow label="Document type" value={result.docType} accent />
            <MetaRow label="Language" value={result.language} />
            <MetaRow label="Pages" value={String(result.pages)} />
            <MetaRow label="Images detected" value={String(result.images)} />
            <MetaRow label="Tables detected" value={String(result.tables)} />
            <MetaRow label="Confidence" value={`${(result.confidence * 100).toFixed(1)}%`} />
          </div>

          {/* Summary */}
          {result.summary && (
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <p className="text-[10px] text-white/25 uppercase tracking-widest mb-2">Summary</p>
              <p className="text-[12px] text-white/55 leading-relaxed">{result.summary}</p>
            </div>
          )}

          {/* Anomalies */}
          {result.anomalies.length > 0 && (
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4">
              <p className="text-[10px] text-amber-400/60 uppercase tracking-widest mb-2">Anomalies detected</p>
              <div className="flex flex-col gap-1.5">
                {result.anomalies.map((a, i) => (
                  <p key={i} className="text-[12px] text-amber-300/70 flex gap-2">
                    <span className="text-amber-500/50 flex-shrink-0">⚠</span>{a}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Fraud reasons */}
          {result.fraudFlag && result.fraudReasons.length > 0 && (
            <div className="rounded-2xl border border-red-500/25 bg-red-500/8 p-4">
              <p className="text-[10px] text-red-400/60 uppercase tracking-widest mb-2">Fraud signals</p>
              <div className="flex flex-col gap-1.5">
                {result.fraudReasons.map((r, i) => (
                  <p key={i} className="text-[12px] text-red-300/70 flex gap-2">
                    <span className="flex-shrink-0">✕</span>{r}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: extracted fields */}
        <div className="col-span-3 flex flex-col gap-4">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-white/[0.06] flex items-center justify-between">
              <p className="text-[12px] font-semibold text-white/50 tracking-wide uppercase">Extracted Fields</p>
              <span className="text-[11px] text-white/20">{result.fields.length} fields</span>
            </div>
            <div className="divide-y divide-white/[0.04]">
              {result.fields.map(f => (
                <div key={f.key} className="flex items-center justify-between px-5 py-3 hover:bg-white/[0.02] transition-colors group">
                  <span className="text-[12px] text-white/35">{f.key}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-white/80">{f.value}</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(f.value)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-white/20 hover:text-white/50"
                    >
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <rect x="1" y="4" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.2" />
                        <path d="M4 4V3a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H8" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* JSON preview */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#0b0d12] overflow-hidden">
            <div className="px-4 py-3 border-b border-white/[0.06] flex items-center gap-2">
              <div className="flex gap-1">
                <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
              </div>
              <span className="text-[11px] text-white/20 font-mono ml-2">response.json</span>
            </div>
            <pre className="p-4 text-[11px] leading-relaxed overflow-x-auto" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              <code>
                <span className="text-white/20">{"{"}</span>{"\n"}
                <span className="text-white/20">{"  "}</span><span className="text-sky-400">{'"doc_type"'}</span><span className="text-white/20">{": "}</span><span className="text-amber-300">{`"${result.docType}"`}</span><span className="text-white/20">{","}</span>{"\n"}
                <span className="text-white/20">{"  "}</span><span className="text-sky-400">{'"confidence"'}</span><span className="text-white/20">{": "}</span><span className="text-emerald-400">{result.confidence}</span><span className="text-white/20">{","}</span>{"\n"}
                <span className="text-white/20">{"  "}</span><span className="text-sky-400">{'"fraud_flag"'}</span><span className="text-white/20">{": "}</span><span className="text-emerald-400">{String(result.fraudFlag)}</span><span className="text-white/20">{","}</span>{"\n"}
                <span className="text-white/20">{"  "}</span><span className="text-sky-400">{'"fields"'}</span><span className="text-white/20">{": {"}</span>{"\n"}
                {result.fields.slice(0, 4).map(f => (
                  <span key={f.key}>
                    <span className="text-white/20">{"    "}</span>
                    <span className="text-sky-400">{`"${f.key.toLowerCase().replace(/[^a-z0-9]/g, "_")}"`}</span>
                    <span className="text-white/20">{": "}</span>
                    <span className="text-amber-300">{`"${f.value}"`}</span>
                    <span className="text-white/20">{","}</span>{"\n"}
                  </span>
                ))}
                <span className="text-white/20">{"    "}</span><span className="text-white/15">{"// ..."}{result.fields.length - 4}{" more fields"}</span>{"\n"}
                <span className="text-white/20">{"  }"}</span>{"\n"}
                <span className="text-white/20">{"}"}</span>
              </code>
            </pre>
          </div>
        </div>
      </div>

      {/* Error */}
      {vaultState === "error" && (
        <p className="mt-4 text-[12px] text-red-400/80 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5">{vaultError}</p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 mt-6">
        <button
          onClick={onOpenEditor}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A84C] hover:bg-[#B8943E] transition-colors text-[13px] font-semibold text-white"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 12l2-2 7-7 2 2-7 7-2 2z" stroke="white" strokeWidth="1.3" />
            <path d="M9 3l2 2" stroke="white" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          Open in Editor
        </button>

        <button
          onClick={handleDownloadJSON}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.06] transition-colors text-[13px] text-white/60"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v8M4 6l3 3 3-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M1 10v2a1 1 0 001 1h10a1 1 0 001-1v-2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          Download JSON
        </button>

        <button
          onClick={handleSaveToVault}
          disabled={vaultState === "saving"}
          className={cn(
            "flex items-center gap-2 px-5 py-2.5 rounded-xl border transition-colors text-[13px] font-medium",
            vaultState === "saved"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15"
              : vaultState === "saving"
              ? "border-white/[0.1] bg-white/[0.03] text-white/30 cursor-not-allowed"
              : "border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.06] text-white/60"
          )}
        >
          {vaultState === "saving" ? (
            <><div className="w-3.5 h-3.5 rounded-full border-2 border-white/20 border-t-white/60 animate-spin" /> Saving…</>
          ) : vaultState === "saved" ? (
            <><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7l4 4 6-6" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg> Saved — View in Vault</>
          ) : (
            <><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 3h10a1 1 0 011 1v7a1 1 0 01-1 1H2a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.3" /><path d="M4 3V1.5M7 3V1.5M10 3V1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg> Save to Vault</>
          )}
        </button>

        <button onClick={onReset} className="ml-auto text-[12px] text-white/25 hover:text-white/50 transition-colors">
          Scan another →
        </button>
      </div>
    </div>
  )
}

function MetaRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] text-white/30">{label}</span>
      <span className={cn("text-[12px] font-medium", accent ? "text-[#E8C97A]" : "text-white/65")}>{value}</span>
    </div>
  )
}
