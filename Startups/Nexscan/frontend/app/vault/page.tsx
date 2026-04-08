"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/components/lib/utils"
import { getVaultDocuments, deleteVaultDocument, searchVaultDocuments, type VaultDocument } from "@/lib/supabase/vault"

const DOC_TYPE_COLORS: Record<string, string> = {
  "GST Invoice":    "text-amber-400 bg-amber-500/10 border-amber-500/20",
  "Aadhaar Card":   "text-sky-400 bg-sky-500/10 border-sky-500/20",
  "PAN Card":       "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  "Bank Statement": "text-[#C9A84C] bg-[#C9A84C]/10 border-[#C9A84C]/20",
  "Legal Contract": "text-rose-400 bg-rose-500/10 border-rose-500/20",
}

function docTypeColor(type: string | null) {
  if (!type) return "text-white/40 bg-white/[0.05] border-white/[0.08]"
  return DOC_TYPE_COLORS[type] ?? "text-[#C9A84C] bg-[#C9A84C]/10 border-[#C9A84C]/20"
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}

export default function VaultPage() {
  const router = useRouter()
  const [docs, setDocs] = useState<VaultDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [searching, setSearching] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [view, setView] = useState<"grid" | "list">("list")

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getVaultDocuments()
      setDocs(data)
    } catch {
      setDocs([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (!search.trim()) { load(); return }
    const t = setTimeout(async () => {
      setSearching(true)
      try {
        const data = await searchVaultDocuments(search.trim())
        setDocs(data)
      } finally {
        setSearching(false)
      }
    }, 350)
    return () => clearTimeout(t)
  }, [search, load])

  async function handleDelete(id: string) {
    setDeletingId(id)
    try {
      await deleteVaultDocument(id)
      setDocs(prev => prev.filter(d => d.id !== id))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="p-8 text-white min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[24px] font-black tracking-[-0.03em] text-white mb-1">Document Vault</h1>
          <p className="text-[13px] text-white/35">{docs.length} document{docs.length !== 1 ? "s" : ""} stored</p>
        </div>
        <button
          onClick={() => router.push("/scan")}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C9A84C] hover:bg-[#B8943E] transition-colors text-[13px] font-semibold text-white"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M6 1v10M1 6h10" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          New scan
        </button>
      </div>

      {/* Search + view toggle */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 relative">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25" width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3" />
            <path d="M9.5 9.5L12 12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, document type…"
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-9 pr-4 py-2.5 text-[13px] text-white placeholder:text-white/20 outline-none focus:border-[#C9A84C]/50 transition-colors"
          />
          {searching && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 border-white/20 border-t-white/60 animate-spin" />
          )}
        </div>
        <div className="flex items-center gap-1 bg-white/[0.04] rounded-xl p-1 border border-white/[0.07]">
          {(["list","grid"] as const).map(v => (
            <button key={v} onClick={() => setView(v)}
              className={cn("px-3 py-1.5 rounded-lg text-[12px] transition-all", view === v ? "bg-[#C9A84C]/80 text-white" : "text-white/30 hover:text-white/60")}>
              {v === "list" ? "≡ List" : "⊞ Grid"}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSkeleton />
      ) : docs.length === 0 ? (
        <EmptyState search={search} onUpload={() => router.push("/scan")} />
      ) : view === "list" ? (
        <ListView docs={docs} deletingId={deletingId} onDelete={handleDelete} onOpen={id => router.push(`/scan/editor/${id}`)} />
      ) : (
        <GridView docs={docs} deletingId={deletingId} onDelete={handleDelete} onOpen={id => router.push(`/scan/editor/${id}`)} />
      )}
    </div>
  )
}

// ── List View ────────────────────────────────────────────────────────────────

function ListView({ docs, deletingId, onDelete, onOpen }: {
  docs: VaultDocument[]
  deletingId: string | null
  onDelete: (id: string) => void
  onOpen: (id: string) => void
}) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] overflow-hidden">
      <div className="grid grid-cols-[2fr_1fr_1fr_1fr_80px] px-5 py-3 border-b border-white/[0.06] text-[11px] text-white/25 uppercase tracking-wider">
        <span>Document</span><span>Type</span><span>Pages</span><span>Added</span><span />
      </div>
      <div className="divide-y divide-white/[0.04]">
        {docs.map(doc => (
          <div key={doc.id} className="grid grid-cols-[2fr_1fr_1fr_1fr_80px] items-center px-5 py-3.5 hover:bg-white/[0.02] transition-colors group">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white/[0.05] border border-white/[0.07] flex items-center justify-center flex-shrink-0">
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <path d="M2 1h7l3 3v8a1 1 0 01-1 1H2a1 1 0 01-1-1V2a1 1 0 011-1z" stroke="#E8C97A" strokeWidth="1.2" />
                  <path d="M9 1v3h3" stroke="#E8C97A" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-white/80 truncate">{doc.name}</p>
                {doc.confidence && (
                  <p className="text-[10px] text-white/25 mt-0.5">{(doc.confidence * 100).toFixed(0)}% confidence</p>
                )}
              </div>
            </div>
            <span className={cn("text-[11px] font-medium border rounded-full px-2.5 py-0.5 w-fit", docTypeColor(doc.doc_type))}>
              {doc.doc_type ?? "Unknown"}
            </span>
            <span className="text-[13px] text-white/40">{doc.pages}p</span>
            <span className="text-[12px] text-white/30">{timeAgo(doc.created_at)}</span>
            <div className="flex items-center gap-1.5 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => onOpen(doc.id)}
                className="p-1.5 rounded-lg hover:bg-[#C9A84C]/20 text-white/30 hover:text-[#E8C97A] transition-all" title="Open in editor">
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <path d="M2 11l2-2 6-6 2 2-6 6-2 2z" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M8 3l2 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
              </button>
              <button onClick={() => onDelete(doc.id)} disabled={deletingId === doc.id}
                className="p-1.5 rounded-lg hover:bg-red-500/20 text-white/30 hover:text-red-400 transition-all disabled:opacity-40" title="Delete">
                {deletingId === doc.id
                  ? <div className="w-3 h-3 rounded-full border-2 border-white/20 border-t-red-400 animate-spin" />
                  : <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 4h9M5 4V2.5h3V4M10 4l-.5 7H3.5L3 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                }
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Grid View ────────────────────────────────────────────────────────────────

function GridView({ docs, deletingId, onDelete, onOpen }: {
  docs: VaultDocument[]
  deletingId: string | null
  onDelete: (id: string) => void
  onOpen: (id: string) => void
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {docs.map(doc => (
        <div key={doc.id} className="group relative rounded-2xl border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04] hover:border-[#C9A84C]/20 transition-all p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#C9A84C]/15 border border-[#C9A84C]/20 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 2h8l4 4v8a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z" stroke="#E8C97A" strokeWidth="1.3" />
                <path d="M11 2v4h4" stroke="#E8C97A" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => onOpen(doc.id)} className="p-1.5 rounded-lg hover:bg-[#C9A84C]/20 text-white/30 hover:text-[#E8C97A] transition-all">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 10l1.5-1.5 5-5 1.5 1.5-5 5L2 10z" stroke="currentColor" strokeWidth="1.3" /><path d="M7 3l1.5 1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>
              </button>
              <button onClick={() => onDelete(doc.id)} disabled={deletingId === doc.id} className="p-1.5 rounded-lg hover:bg-red-500/20 text-white/30 hover:text-red-400 transition-all disabled:opacity-40">
                {deletingId === doc.id
                  ? <div className="w-3 h-3 rounded-full border-2 border-white/20 border-t-red-400 animate-spin" />
                  : <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 3.5h8M4.5 3.5V2h3v1.5M9 3.5l-.5 6.5h-5L3 3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                }
              </button>
            </div>
          </div>
          <p className="text-[13px] font-medium text-white/80 truncate mb-1.5">{doc.name}</p>
          <span className={cn("text-[10px] font-medium border rounded-full px-2 py-0.5", docTypeColor(doc.doc_type))}>
            {doc.doc_type ?? "Unknown"}
          </span>
          <div className="flex items-center justify-between mt-3">
            <span className="text-[11px] text-white/25">{doc.pages}p</span>
            <span className="text-[11px] text-white/25">{timeAgo(doc.created_at)}</span>
          </div>
          {doc.fraud_flag && (
            <div className="mt-2 text-[10px] text-red-400/70 bg-red-500/10 border border-red-500/15 rounded-lg px-2 py-1">⚠ Fraud flag</div>
          )}
        </div>
      ))}
    </div>
  )
}

// ── Empty / Loading ──────────────────────────────────────────────────────────

function EmptyState({ search, onUpload }: { search: string; onUpload: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-5">
      <div className="w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
          <path d="M5 4h13l7 7v13a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
          <path d="M18 4v7h7" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-[16px] font-semibold text-white/50 mb-1">
          {search ? `No results for "${search}"` : "Your vault is empty"}
        </p>
        <p className="text-[13px] text-white/25">
          {search ? "Try a different search term" : "Scan a document and save it to see it here"}
        </p>
      </div>
      {!search && (
        <button onClick={onUpload} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A84C] hover:bg-[#B8943E] transition-colors text-[13px] font-semibold text-white">
          Upload first document →
        </button>
      )}
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] overflow-hidden">
      {[1,2,3,4].map(i => (
        <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-white/[0.04] last:border-0">
          <div className="w-8 h-8 rounded-xl bg-white/[0.05] animate-pulse" />
          <div className="flex-1 flex flex-col gap-1.5">
            <div className="h-3 w-48 rounded bg-white/[0.05] animate-pulse" />
            <div className="h-2.5 w-24 rounded bg-white/[0.03] animate-pulse" />
          </div>
          <div className="h-5 w-20 rounded-full bg-white/[0.05] animate-pulse" />
          <div className="h-3 w-12 rounded bg-white/[0.03] animate-pulse" />
        </div>
      ))}
    </div>
  )
}
