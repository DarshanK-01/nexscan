import { createClient } from "@/lib/supabase/server"
import Link from "next/link"

const recentDocs = [
  { id: "1", name: "Invoice_Aug_2024.pdf", type: "GST Invoice", date: "2 hours ago", status: "done", pages: 1 },
  { id: "2", name: "Aadhaar_Scan.jpg", type: "Aadhaar Card", date: "Yesterday", status: "done", pages: 1 },
  { id: "3", name: "Bank_Statement_Q3.pdf", type: "Bank Statement", date: "3 days ago", status: "done", pages: 12 },
]

const quickStats = [
  { label: "Scans this month", value: "24", max: "500", color: "violet" },
  { label: "Documents stored", value: "47", color: "sky" },
  { label: "Avg. accuracy", value: "98.2%", color: "emerald" },
]

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const firstName = (user?.user_metadata?.full_name as string | undefined)?.split(" ")[0] ?? user?.email?.split("@")[0] ?? "there"

  return (
    <div className="p-8 text-white">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-[26px] font-black tracking-[-0.03em] text-white mb-1">
          Good morning, {firstName}
        </h1>
        <p className="text-[13px] text-white/35">Here&apos;s what&apos;s happening with your documents.</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {quickStats.map(s => (
          <div key={s.label} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
            <p className="text-[12px] text-white/35 mb-2">{s.label}</p>
            <p className="text-[28px] font-black tracking-[-0.04em] text-white">{s.value}</p>
            {s.max && (
              <div className="mt-3">
                <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C9A84C]/60"
                    style={{ width: `${(parseInt(s.value) / parseInt(s.max)) * 100}%` }}
                  />
                </div>
                <p className="text-[10px] text-white/20 mt-1">{s.value} / {s.max} free tier</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Upload CTA */}
      <Link
        href="/scan"
        className="group flex items-center gap-5 p-6 rounded-2xl border border-dashed border-[#C9A84C]/30 bg-[#C9A84C]/5 hover:bg-[#C9A84C]/10 hover:border-[#C9A84C]/50 transition-all duration-200 mb-8"
      >
        <div className="w-12 h-12 rounded-2xl bg-[#C9A84C]/15 border border-[#C9A84C]/25 flex items-center justify-center flex-shrink-0 group-hover:bg-[#C9A84C]/25 transition-colors">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 4v12M4 10h12" stroke="#E8C97A" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <p className="text-[14px] font-semibold text-white/80 group-hover:text-white transition-colors">Upload a new document</p>
          <p className="text-[12px] text-white/30 mt-0.5">PDF, JPG, PNG, DOCX — any format, any quality</p>
        </div>
        <div className="ml-auto text-white/20 group-hover:text-white/40 group-hover:translate-x-1 transition-all">→</div>
      </Link>

      {/* Recent documents */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[14px] font-semibold text-white/60 tracking-[-0.01em]">Recent documents</h2>
          <Link href="/vault" className="text-[12px] text-[#C9A84C]/60 hover:text-[#E8C97A] transition-colors">
            View all →
          </Link>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] overflow-hidden">
          {recentDocs.map((doc, i) => (
            <Link
              key={doc.id}
              href={`/scan/${doc.id}`}
              className={`flex items-center gap-4 px-5 py-4 hover:bg-white/[0.03] transition-colors ${i < recentDocs.length - 1 ? "border-b border-white/[0.05]" : ""}`}
            >
              {/* File icon */}
              <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.07] flex items-center justify-center flex-shrink-0">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 1h7l3 3v9a1 1 0 01-1 1H2a1 1 0 01-1-1V2a1 1 0 011-1z" stroke="#E8C97A" strokeWidth="1.2" />
                  <path d="M9 1v3h3" stroke="#E8C97A" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-white/80 truncate">{doc.name}</p>
                <p className="text-[11px] text-white/30 mt-0.5">{doc.type} · {doc.pages} page{doc.pages > 1 ? "s" : ""}</p>
              </div>

              <div className="text-right flex-shrink-0">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400/70 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2.5 py-0.5">
                  <span className="w-1 h-1 rounded-full bg-emerald-400" />
                  Done
                </span>
                <p className="text-[10px] text-white/20 mt-1">{doc.date}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
