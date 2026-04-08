"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { cn } from "@/components/lib/utils"
import { getVaultDocuments, type VaultDocument } from "@/lib/supabase/vault"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  ts: Date
  error?: boolean
}

const SUGGESTED_BY_TYPE: Record<string, string[]> = {
  "GST Invoice":    ["What is the total amount due?", "Who is the seller and buyer?", "What are the GST details?", "Summarise this invoice"],
  "Aadhaar Card":   ["What is the Aadhaar number?", "What is the date of birth?", "What is the address?", "Summarise this document"],
  "Bank Statement": ["What is the closing balance?", "What is the account holder name?", "Summarise this statement", "Are there any large transactions?"],
  "Legal Contract": ["Does this contract have a penalty clause?", "What is the duration?", "What are the termination conditions?", "Summarise this agreement"],
  "PAN Card":       ["What is the PAN number?", "What is the name on the card?", "What is the date of birth?", "Summarise this document"],
}

const DEFAULT_SUGGESTIONS = ["Summarise this document", "What are the key details?", "What is the document type?", "List all extracted fields"]

export default function ChatPage() {
  const [docs, setDocs] = useState<VaultDocument[]>([])
  const [docsLoading, setDocsLoading] = useState(true)
  const [activeDocId, setActiveDocId] = useState<string | null>(null)
  const [sessions, setSessions] = useState<Record<string, Message[]>>({})
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const loadDocs = useCallback(async () => {
    setDocsLoading(true)
    try {
      const data = await getVaultDocuments()
      setDocs(data)
      if (data.length > 0 && !activeDocId) setActiveDocId(data[0].id)
    } finally {
      setDocsLoading(false)
    }
  }, [activeDocId])

  useEffect(() => { loadDocs() }, [loadDocs])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [sessions, loading, activeDocId])

  const activeDoc = docs.find(d => d.id === activeDocId) ?? null
  const messages = activeDocId ? (sessions[activeDocId] ?? []) : []
  const suggestions = activeDoc
    ? (SUGGESTED_BY_TYPE[activeDoc.doc_type ?? ""] ?? DEFAULT_SUGGESTIONS)
    : DEFAULT_SUGGESTIONS

  function switchDoc(id: string) {
    setActiveDocId(id)
    if (!sessions[id]) setSessions(prev => ({ ...prev, [id]: [] }))
  }

  async function send(text?: string) {
    const q = (text ?? input).trim()
    if (!q || loading || !activeDocId || !activeDoc) return
    setInput("")

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: q, ts: new Date() }
    setSessions(prev => ({ ...prev, [activeDocId]: [...(prev[activeDocId] ?? []), userMsg] }))
    setLoading(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, document: activeDoc }),
      })

      const data = await res.json()

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: res.ok ? data.answer : (data.error ?? "Something went wrong."),
        ts: new Date(),
        error: !res.ok,
      }
      setSessions(prev => ({ ...prev, [activeDocId]: [...(prev[activeDocId] ?? []), assistantMsg] }))
    } catch {
      const errMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Network error — please try again.",
        ts: new Date(),
        error: true,
      }
      setSessions(prev => ({ ...prev, [activeDocId]: [...(prev[activeDocId] ?? []), errMsg] }))
    } finally {
      setLoading(false)
    }
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send() }
  }

  const isEmpty = messages.length === 0

  return (
    <>
      {/* Doc sidebar */}
      <DocSidebar docs={docs} loading={docsLoading} activeId={activeDocId} onSelect={switchDoc} />

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="h-[52px] border-b border-white/[0.07] flex items-center px-5 gap-3 flex-shrink-0">
          <div className="w-7 h-7 rounded-lg bg-[#C9A84C]/20 border border-[#C9A84C]/25 flex items-center justify-center">
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <path d="M11 8a1 1 0 01-1 1H4l-2 2V3a1 1 0 011-1h7a1 1 0 011 1v5z" stroke="#E8C97A" strokeWidth="1.3" />
            </svg>
          </div>
          {activeDoc ? (
            <div>
              <p className="text-[13px] font-semibold text-white/80 leading-none">{activeDoc.name}</p>
              <p className="text-[10px] text-white/30 mt-0.5">{activeDoc.doc_type ?? "Document"} · {activeDoc.pages} page{activeDoc.pages > 1 ? "s" : ""}</p>
            </div>
          ) : (
            <p className="text-[13px] text-white/40">Select a document to start chatting</p>
          )}
          <div className="ml-auto flex items-center gap-2">
            {activeDocId && (
              <button
                onClick={() => setSessions(prev => ({ ...prev, [activeDocId]: [] }))}
                className="text-[11px] text-white/25 hover:text-white/50 transition-colors flex items-center gap-1.5"
              >
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                  <path d="M1 5.5A4.5 4.5 0 019.5 3M10 5.5A4.5 4.5 0 011.5 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                  <path d="M9.5 1v2h-2M1.5 10V8h2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Clear chat
              </button>
            )}
            {activeDoc && (
              <a href={`/scan/editor/${activeDoc.id}`}
                className="text-[11px] text-[#C9A84C]/60 hover:text-[#E8C97A] transition-colors border border-[#C9A84C]/20 rounded-lg px-2.5 py-1">
                Open in Editor →
              </a>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-4">
          {!activeDoc ? (
            <NoDocState docsExist={docs.length > 0} />
          ) : isEmpty ? (
            <EmptyState doc={activeDoc} suggestions={suggestions} onSuggest={send} />
          ) : (
            <>
              {messages.map(msg => <MessageBubble key={msg.id} msg={msg} />)}
              {loading && <TypingIndicator />}
              <div ref={bottomRef} />
            </>
          )}
          {!isEmpty && <div ref={bottomRef} />}
        </div>

        {/* Suggestions strip */}
        {!isEmpty && activeDoc && (
          <div className="px-6 pb-3 flex gap-2 overflow-x-auto flex-shrink-0" style={{ scrollbarWidth: "none" }}>
            {suggestions.map(s => (
              <button key={s} onClick={() => send(s)} disabled={loading}
                className="flex-shrink-0 text-[11px] text-white/40 border border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05] hover:text-white/60 rounded-full px-3 py-1.5 transition-all disabled:opacity-40">
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        {activeDoc && (
          <div className="px-6 pb-6 flex-shrink-0">
            <div className="flex items-end gap-3 bg-white/[0.03] border border-white/[0.09] rounded-2xl px-4 py-3 focus-within:border-[#C9A84C]/40 transition-colors">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder={`Ask anything about ${activeDoc.name}…`}
                rows={1}
                className="flex-1 bg-transparent text-[13px] text-white/80 placeholder:text-white/20 outline-none resize-none leading-relaxed max-h-32 overflow-y-auto"
                style={{ scrollbarWidth: "none" }}
              />
              <button onClick={() => send()} disabled={!input.trim() || loading}
                className={cn(
                  "w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all",
                  input.trim() && !loading ? "bg-[#C9A84C] hover:bg-[#B8943E] text-white" : "bg-white/[0.05] text-white/20 cursor-not-allowed"
                )}>
                {loading
                  ? <div className="w-3 h-3 rounded-full border-2 border-white/30 border-t-white/80 animate-spin" />
                  : <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 11V2M2 6.5l4.5-4.5 4.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                }
              </button>
            </div>
            <p className="text-[10px] text-white/15 text-center mt-2">Powered by Gemini · Shift+Enter for new line</p>
          </div>
        )}
      </div>
    </>
  )
}

// ── Sub-components ────────────────────────────────────────────────────────────

function DocSidebar({ docs, loading, activeId, onSelect }: {
  docs: VaultDocument[]
  loading: boolean
  activeId: string | null
  onSelect: (id: string) => void
}) {
  return (
    <div className="w-[240px] flex-shrink-0 border-r border-white/[0.07] flex flex-col">
      <div className="px-4 py-3.5 border-b border-white/[0.06]">
        <p className="text-[11px] font-semibold text-white/30 uppercase tracking-wider">Your Documents</p>
      </div>
      <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
        {loading ? (
          [1,2,3].map(i => (
            <div key={i} className="flex items-center gap-3 px-3 py-3 rounded-xl">
              <div className="w-8 h-8 rounded-lg bg-white/[0.05] animate-pulse flex-shrink-0" />
              <div className="flex-1 flex flex-col gap-1.5">
                <div className="h-2.5 w-28 rounded bg-white/[0.05] animate-pulse" />
                <div className="h-2 w-16 rounded bg-white/[0.03] animate-pulse" />
              </div>
            </div>
          ))
        ) : docs.length === 0 ? (
          <div className="px-3 py-6 text-center">
            <p className="text-[12px] text-white/25 leading-relaxed">No documents yet.<br />Scan one first.</p>
          </div>
        ) : (
          docs.map(doc => (
            <button key={doc.id} onClick={() => onSelect(doc.id)}
              className={cn(
                "w-full text-left flex items-start gap-3 px-3 py-3 rounded-xl transition-all border",
                activeId === doc.id ? "bg-[#C9A84C]/15 border-[#C9A84C]/20" : "hover:bg-white/[0.03] border-transparent"
              )}>
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5",
                activeId === doc.id ? "bg-[#C9A84C]/30 border border-[#C9A84C]/30" : "bg-white/[0.05] border border-white/[0.07]")}>
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <path d="M2 1h7l3 3v8a1 1 0 01-1 1H2a1 1 0 01-1-1V2a1 1 0 011-1z" stroke={activeId === doc.id ? "#E8C97A" : "rgba(255,255,255,0.3)"} strokeWidth="1.2" />
                  <path d="M9 1v3h3" stroke={activeId === doc.id ? "#E8C97A" : "rgba(255,255,255,0.3)"} strokeWidth="1.2" strokeLinecap="round" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className={cn("text-[12px] font-medium truncate", activeId === doc.id ? "text-white/90" : "text-white/50")}>{doc.name}</p>
                <p className="text-[10px] text-white/25 mt-0.5 truncate">{doc.doc_type ?? "Document"}</p>
                <p className="text-[10px] text-white/15 mt-0.5">{doc.pages}p</p>
              </div>
            </button>
          ))
        )}
      </div>
      <div className="p-3 border-t border-white/[0.06]">
        <a href="/scan" className="flex items-center justify-center gap-2 w-full py-2 rounded-xl border border-dashed border-white/[0.1] text-[12px] text-white/30 hover:text-white/50 hover:border-white/[0.2] transition-all">
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
            <path d="M5.5 1v9M1 5.5h9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          Upload new doc
        </a>
      </div>
    </div>
  )
}

function NoDocState({ docsExist }: { docsExist: boolean }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 py-16">
      <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M4 4h11l5 5v11a1 1 0 01-1 1H4a1 1 0 01-1-1V5a1 1 0 011-1z" stroke="rgba(255,255,255,0.2)" strokeWidth="1.3" />
          <path d="M15 4v5h5" stroke="rgba(255,255,255,0.2)" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-[15px] font-semibold text-white/40 mb-1">{docsExist ? "Select a document" : "No documents yet"}</p>
        <p className="text-[13px] text-white/20">{docsExist ? "Pick one from the left to start chatting" : "Scan a document and save it to vault first"}</p>
      </div>
      {!docsExist && (
        <a href="/scan" className="text-[13px] text-[#C9A84C]/70 hover:text-[#E8C97A] transition-colors">Upload your first document →</a>
      )}
    </div>
  )
}

function EmptyState({ doc, suggestions, onSuggest }: { doc: VaultDocument; suggestions: string[]; onSuggest: (s: string) => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 py-12">
      <div className="w-16 h-16 rounded-2xl bg-[#C9A84C]/15 border border-[#C9A84C]/20 flex items-center justify-center">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
          <path d="M14 24a10 10 0 100-20 10 10 0 000 20z" stroke="#E8C97A" strokeWidth="1.3" />
          <path d="M10 14h8M14 10v8" stroke="#E8C97A" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
      <div className="text-center">
        <h2 className="text-[18px] font-black text-white/80 tracking-[-0.02em] mb-1">Ask anything about this document</h2>
        <p className="text-[13px] text-white/30">{doc.name} · {doc.pages} page{doc.pages > 1 ? "s" : ""} · {doc.doc_type ?? "Document"}</p>
      </div>
      <div className="grid grid-cols-2 gap-2 w-full max-w-lg">
        {suggestions.map(s => (
          <button key={s} onClick={() => onSuggest(s)}
            className="text-left p-3.5 rounded-xl border border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05] hover:border-[#C9A84C]/25 transition-all group">
            <p className="text-[12px] text-white/50 group-hover:text-white/70 transition-colors leading-relaxed">{s}</p>
          </button>
        ))}
      </div>
      <p className="text-[11px] text-white/15">Powered by Gemini 1.5 Flash · Answers grounded in your document</p>
    </div>
  )
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user"
  return (
    <div className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="w-7 h-7 rounded-xl bg-[#C9A84C]/20 border border-[#C9A84C]/25 flex items-center justify-center flex-shrink-0 mt-0.5">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M6 1a5 5 0 100 10A5 5 0 006 1z" stroke="#E8C97A" strokeWidth="1.2" />
            <path d="M4 6h4M6 4v4" stroke="#E8C97A" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </div>
      )}
      <div className={cn("max-w-[75%] flex flex-col gap-1.5", isUser ? "items-end" : "items-start")}>
        <div className={cn(
          "px-4 py-3 rounded-2xl text-[13px] leading-relaxed",
          isUser ? "bg-[#C9A84C]/80 text-white rounded-br-sm" :
          msg.error ? "bg-red-500/10 border border-red-500/20 text-red-300/80 rounded-bl-sm" :
          "bg-white/[0.04] border border-white/[0.07] text-white/80 rounded-bl-sm"
        )}>
          <FormattedContent content={msg.content} />
        </div>
        <p className="text-[10px] text-white/15">{msg.ts.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
      </div>
      {isUser && (
        <div className="w-7 h-7 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center flex-shrink-0 mt-0.5">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <circle cx="6" cy="4" r="2.5" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
            <path d="M1 11c0-2.76 2.24-5 5-5s5 2.24 5 5" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </div>
      )}
    </div>
  )
}

function FormattedContent({ content }: { content: string }) {
  const lines = content.split("\n")
  return (
    <div className="flex flex-col gap-1">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />
        const parts = line.split(/\*\*(.*?)\*\*/g)
        const rendered = parts.map((p, j) =>
          j % 2 === 1 ? <strong key={j} className="font-semibold text-white">{p}</strong> : <span key={j}>{p}</span>
        )
        const isBullet = line.startsWith("- ") || line.startsWith("* ")
        return (
          <p key={i} className={cn("leading-relaxed", isBullet && "flex gap-2")}>
            {isBullet && <span className="text-[#C9A84C]/60 mt-0.5 flex-shrink-0">•</span>}
            <span>{isBullet ? parts.map((p, j) => j % 2 === 1 ? <strong key={j} className="font-semibold text-white">{p}</strong> : <span key={j}>{p.replace(/^[-*] /, "")}</span>) : rendered}</span>
          </p>
        )
      })}
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex gap-3 justify-start">
      <div className="w-7 h-7 rounded-xl bg-[#C9A84C]/20 border border-[#C9A84C]/25 flex items-center justify-center flex-shrink-0">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M6 1a5 5 0 100 10A5 5 0 006 1z" stroke="#E8C97A" strokeWidth="1.2" />
          <path d="M4 6h4M6 4v4" stroke="#E8C97A" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-white/[0.04] border border-white/[0.07] flex items-center gap-1.5">
        {[0,1,2].map(i => (
          <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#E8C97A]/50 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </div>
  )
}
