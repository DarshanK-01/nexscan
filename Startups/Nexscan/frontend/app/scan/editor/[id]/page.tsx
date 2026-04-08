"use client"

import { useState } from "react"
import { cn } from "@/components/lib/utils"

// Stub document blocks — in production these come from the OCR reconstruction API
type BlockType = "heading" | "paragraph" | "field-row" | "table" | "image-placeholder" | "signature"

interface Block {
  id: string
  type: BlockType
  content?: string
  label?: string   // for field-row
  value?: string   // for field-row
  rows?: string[][] // for table
  width?: number   // for image-placeholder (% of page)
  height?: number
}

const INITIAL_BLOCKS: Block[] = [
  { id: "b1", type: "heading",   content: "TAX INVOICE" },
  { id: "b2", type: "field-row", label: "Invoice No.",    value: "INV-2024-00847" },
  { id: "b3", type: "field-row", label: "Date",           value: "12 Aug 2024" },
  { id: "b4", type: "field-row", label: "GSTIN (Seller)", value: "27AAACR5055K1ZS" },
  { id: "b5", type: "field-row", label: "Seller",         value: "Reliance Retail Ltd., Mumbai" },
  { id: "b6", type: "field-row", label: "Buyer",          value: "Arjun Sharma" },
  { id: "b7", type: "field-row", label: "GSTIN (Buyer)",  value: "07AABCS1429B1Z1" },
  {
    id: "b8",
    type: "table",
    rows: [
      ["Description", "HSN", "Qty", "Rate", "Amount"],
      ["Electronics — Smart TV 55\"", "8528", "1", "₹89,000", "₹89,000"],
      ["Extended Warranty", "9987", "1", "₹16,085", "₹16,085"],
    ],
  },
  { id: "b9",  type: "field-row", label: "Taxable Amount", value: "₹1,05,085" },
  { id: "b10", type: "field-row", label: "CGST (9%)",       value: "₹9,457" },
  { id: "b11", type: "field-row", label: "SGST (9%)",       value: "₹9,457" },
  { id: "b12", type: "field-row", label: "Total",           value: "₹1,24,000" },
  { id: "b13", type: "image-placeholder", width: 30, height: 60, content: "Company Seal" },
  { id: "b14", type: "signature", content: "Authorised Signatory" },
  { id: "b15", type: "paragraph", content: "This is a computer-generated invoice and does not require a physical signature. Subject to Mumbai jurisdiction." },
]

type Tool = "select" | "edit" | "comment"

export default function EditorPage() {
  const [blocks, setBlocks] = useState<Block[]>(INITIAL_BLOCKS)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [activeTool, setActiveTool] = useState<Tool>("select")
  const [saved, setSaved] = useState(false)
  const [zoom, setZoom] = useState(100)

  function updateBlock(id: string, patch: Partial<Block>) {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, ...patch } : b))
    setSaved(false)
  }

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="flex flex-col h-full bg-[#06080C] text-white" style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}>
      {/* Toolbar */}
      <EditorToolbar
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        zoom={zoom}
        setZoom={setZoom}
        saved={saved}
        onSave={handleSave}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Canvas */}
        <div className="flex-1 overflow-y-auto bg-[#0e1015] flex justify-center py-10 px-6">
          <div
            className="bg-white text-[#1a1a1a] shadow-2xl rounded-sm w-full"
            style={{
              maxWidth: `${(210 / 100) * zoom * 3.78}px`, // A4 width scaled
              minHeight: "297mm",
              padding: "40px 48px",
              transformOrigin: "top center",
            }}
          >
            {blocks.map(block => (
              <BlockRenderer
                key={block.id}
                block={block}
                selected={selectedId === block.id}
                activeTool={activeTool}
                onSelect={() => setSelectedId(block.id)}
                onUpdate={patch => updateBlock(block.id, patch)}
              />
            ))}
          </div>
        </div>

        {/* Right panel — properties */}
        <PropertiesPanel
          block={blocks.find(b => b.id === selectedId) ?? null}
          onUpdate={patch => selectedId && updateBlock(selectedId, patch)}
        />
      </div>
    </div>
  )
}

// ── Toolbar ──────────────────────────────────────────────────────────────────

function EditorToolbar({ activeTool, setActiveTool, zoom, setZoom, saved, onSave }: {
  activeTool: Tool
  setActiveTool: (t: Tool) => void
  zoom: number
  setZoom: (z: number) => void
  saved: boolean
  onSave: () => void
}) {
  const tools: { id: Tool; label: string; icon: React.ReactNode }[] = [
    {
      id: "select", label: "Select",
      icon: <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 2l4 9 1.5-3.5L11 6 2 2z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" /></svg>
    },
    {
      id: "edit", label: "Edit",
      icon: <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 11l2-2 6-6 2 2-6 6-2 2z" stroke="currentColor" strokeWidth="1.3" /><path d="M8 3l2 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>
    },
    {
      id: "comment", label: "Comment",
      icon: <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M11 8a1 1 0 01-1 1H4l-2 2V3a1 1 0 011-1h7a1 1 0 011 1v5z" stroke="currentColor" strokeWidth="1.3" /></svg>
    },
  ]

  return (
    <div className="h-[52px] border-b border-white/[0.07] flex items-center px-4 gap-4 flex-shrink-0">
      {/* Back */}
      <a href="/scan" className="text-[12px] text-white/30 hover:text-white/60 transition-colors flex items-center gap-1.5 mr-2">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M8 2L4 6l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back
      </a>

      <div className="w-px h-5 bg-white/[0.08]" />

      {/* Doc name */}
      <span className="text-[13px] text-white/50 font-medium">Invoice_Aug_2024.pdf</span>
      <span className="text-[11px] text-white/20 bg-[#C9A84C]/15 border border-[#C9A84C]/20 rounded-full px-2 py-0.5">GST Invoice</span>

      <div className="flex-1" />

      {/* Tools */}
      <div className="flex items-center gap-1 bg-white/[0.04] rounded-xl p-1 border border-white/[0.07]">
        {tools.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTool(t.id)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all",
              activeTool === t.id
                ? "bg-[#C9A84C]/80 text-black"
                : "text-white/35 hover:text-white/60 hover:bg-white/[0.04]"
            )}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <div className="w-px h-5 bg-white/[0.08]" />

      {/* Zoom */}
      <div className="flex items-center gap-1.5">
        <button onClick={() => setZoom(Math.max(50, zoom - 10))} className="w-6 h-6 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] transition-colors text-white/40 flex items-center justify-center text-sm">−</button>
        <span className="text-[12px] text-white/40 w-10 text-center">{zoom}%</span>
        <button onClick={() => setZoom(Math.min(150, zoom + 10))} className="w-6 h-6 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] transition-colors text-white/40 flex items-center justify-center text-sm">+</button>
      </div>

      <div className="w-px h-5 bg-white/[0.08]" />

      {/* Save */}
      <button
        onClick={onSave}
        className={cn(
          "flex items-center gap-2 px-4 py-1.5 rounded-xl text-[12px] font-semibold transition-all",
          saved
            ? "bg-emerald-600/80 text-white"
            : "bg-[#C9A84C] hover:bg-[#B8943E] text-black"
        )}
      >
        {saved ? (
          <><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg> Saved</>
        ) : (
          <><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 9V3a1 1 0 011-1h5l2 2v5a1 1 0 01-1 1H3a1 1 0 01-1-1z" stroke="white" strokeWidth="1.2" /><path d="M4 11V7h4v4" stroke="white" strokeWidth="1.2" strokeLinecap="round" /></svg> Save</>
        )}
      </button>

      {/* Export */}
      <button className="flex items-center gap-2 px-4 py-1.5 rounded-xl text-[12px] font-medium border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.06] transition-colors text-white/50">
        Export ↓
      </button>
    </div>
  )
}

// ── Block Renderer ───────────────────────────────────────────────────────────

function BlockRenderer({ block, selected, activeTool, onSelect, onUpdate }: {
  block: Block
  selected: boolean
  activeTool: Tool
  onSelect: () => void
  onUpdate: (patch: Partial<Block>) => void
}) {
  const editable = activeTool === "edit"

  const wrapper = cn(
    "relative group mb-2 rounded transition-all",
    selected ? "ring-2 ring-[#C9A84C]/60 ring-offset-1 ring-offset-white" : "",
    activeTool !== "edit" ? "cursor-pointer hover:ring-1 hover:ring-[#C9A84C]/30 hover:ring-offset-1 hover:ring-offset-white" : ""
  )

  if (block.type === "heading") {
    return (
      <div className={wrapper} onClick={onSelect}>
        <h1
          contentEditable={editable}
          suppressContentEditableWarning
          onBlur={e => onUpdate({ content: e.currentTarget.textContent ?? "" })}
          className="text-[22px] font-black text-center tracking-widest text-[#1a1a1a] py-1 outline-none border-b-2 border-[#1a1a1a] mb-4"
        >
          {block.content}
        </h1>
      </div>
    )
  }

  if (block.type === "field-row") {
    return (
      <div className={cn(wrapper, "flex items-baseline gap-2 py-1.5 border-b border-[#e5e5e5]")} onClick={onSelect}>
        <span className="text-[12px] text-[#666] w-40 flex-shrink-0">{block.label}</span>
        <span
          contentEditable={editable}
          suppressContentEditableWarning
          onBlur={e => onUpdate({ value: e.currentTarget.textContent ?? "" })}
          className="text-[13px] font-medium text-[#1a1a1a] flex-1 outline-none"
        >
          {block.value}
        </span>
        {selected && (
          <span className="text-[9px] text-[#C9A84C] bg-[#C9A84C]/10 rounded px-1.5 py-0.5 flex-shrink-0">field</span>
        )}
      </div>
    )
  }

  if (block.type === "table") {
    return (
      <div className={cn(wrapper, "my-4")} onClick={onSelect}>
        <table className="w-full border-collapse text-[12px]">
          <thead>
            <tr>
              {block.rows?.[0].map((cell, ci) => (
                <th key={ci} className="border border-[#ccc] bg-[#f5f5f5] px-3 py-2 text-left font-semibold text-[#333]">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows?.slice(1).map((row, ri) => (
              <tr key={ri} className="hover:bg-[#fafafa]">
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    contentEditable={editable}
                    suppressContentEditableWarning
                    className="border border-[#e0e0e0] px-3 py-2 text-[#333] outline-none"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (block.type === "image-placeholder") {
    return (
      <div className={cn(wrapper, "my-4 flex justify-end")} onClick={onSelect}>
        <div
          className="border-2 border-dashed border-[#ccc] rounded flex flex-col items-center justify-center gap-1 bg-[#fafafa]"
          style={{ width: `${block.width}%`, height: `${block.height}px` }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="2" width="16" height="16" rx="2" stroke="#aaa" strokeWidth="1.3" />
            <circle cx="7" cy="7" r="2" stroke="#aaa" strokeWidth="1.2" />
            <path d="M2 14l4-4 3 3 3-3 6 6" stroke="#aaa" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-[10px] text-[#aaa]">{block.content}</span>
        </div>
      </div>
    )
  }

  if (block.type === "signature") {
    return (
      <div className={cn(wrapper, "mt-6 flex justify-end")} onClick={onSelect}>
        <div className="text-right">
          <div className="w-32 border-b border-[#333] mb-1" style={{ height: "40px" }} />
          <p className="text-[11px] text-[#666]">{block.content}</p>
        </div>
      </div>
    )
  }

  if (block.type === "paragraph") {
    return (
      <div className={wrapper} onClick={onSelect}>
        <p
          contentEditable={editable}
          suppressContentEditableWarning
          onBlur={e => onUpdate({ content: e.currentTarget.textContent ?? "" })}
          className="text-[11px] text-[#888] leading-relaxed mt-4 outline-none"
        >
          {block.content}
        </p>
      </div>
    )
  }

  return null
}

// ── Properties Panel ─────────────────────────────────────────────────────────

function PropertiesPanel({ block, onUpdate }: {
  block: Block | null
  onUpdate: (patch: Partial<Block>) => void
}) {
  return (
    <div className="w-[220px] flex-shrink-0 border-l border-white/[0.07] bg-[#06080C] flex flex-col">
      <div className="px-4 py-3 border-b border-white/[0.06]">
        <p className="text-[11px] font-semibold text-white/30 uppercase tracking-wider">Properties</p>
      </div>

      {!block ? (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-[12px] text-white/15 text-center px-4">Select a block to edit its properties</p>
        </div>
      ) : (
        <div className="p-4 flex flex-col gap-4">
          {/* Block type badge */}
          <div>
            <p className="text-[10px] text-white/25 mb-1.5">Block type</p>
            <span className="text-[11px] text-[#E8C97A] bg-[#C9A84C]/15 border border-[#C9A84C]/20 rounded-full px-2.5 py-1">
              {block.type}
            </span>
          </div>

          {/* Editable fields */}
          {block.type === "field-row" && (
            <>
              <PropField label="Label" value={block.label ?? ""} onChange={v => onUpdate({ label: v })} />
              <PropField label="Value" value={block.value ?? ""} onChange={v => onUpdate({ value: v })} />
            </>
          )}

          {(block.type === "heading" || block.type === "paragraph" || block.type === "signature") && (
            <PropField label="Content" value={block.content ?? ""} onChange={v => onUpdate({ content: v })} multiline={block.type === "paragraph"} />
          )}

          {block.type === "image-placeholder" && (
            <>
              <PropField label="Caption" value={block.content ?? ""} onChange={v => onUpdate({ content: v })} />
              <PropField label="Width (%)" value={String(block.width ?? 30)} onChange={v => onUpdate({ width: parseInt(v) || 30 })} />
              <PropField label="Height (px)" value={String(block.height ?? 60)} onChange={v => onUpdate({ height: parseInt(v) || 60 })} />
            </>
          )}

          {/* AI hint */}
          <div className="mt-2 p-3 rounded-xl border border-[#C9A84C]/15 bg-[#C9A84C]/5">
            <p className="text-[10px] text-[#E8C97A]/60 leading-relaxed">
              💡 Switch to Edit mode to directly click and type inside the document.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function PropField({ label, value, onChange, multiline }: {
  label: string
  value: string
  onChange: (v: string) => void
  multiline?: boolean
}) {
  return (
    <div>
      <p className="text-[10px] text-white/25 mb-1.5">{label}</p>
      {multiline ? (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          rows={3}
          className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-[12px] text-white/70 outline-none focus:border-[#C9A84C]/50 resize-none"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-[12px] text-white/70 outline-none focus:border-[#C9A84C]/50"
        />
      )}
    </div>
  )
}
