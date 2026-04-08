"use client"

import { useState } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/auth/reset-password`,
    })
    setLoading(false)
    if (error) setError(error.message)
    else setDone(true)
  }

  return (
    <div className="min-h-screen bg-[#06080C] flex items-center justify-center px-4" style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}>
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
        <div className="w-[600px] h-[400px] rounded-full opacity-25"
          style={{ background: "radial-gradient(ellipse at center, rgba(201,168,76,0.15) 0%, transparent 70%)" }} />
      </div>

      <div className="relative w-full max-w-[400px]">
        <Link href="/" className="flex items-center gap-2 justify-center mb-10">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <rect width="22" height="22" rx="5" fill="#C9A84C" />
            <path d="M6 8h10M6 11h7M6 14h9" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="16" cy="14" r="2.5" fill="none" stroke="white" strokeWidth="1.2" />
            <path d="M17.8 15.8L19.5 17.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
          <span className="text-[16px] font-bold tracking-[-0.03em] text-white">Nexscan</span>
        </Link>

        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-8">
          {done ? (
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mx-auto mb-4">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M3 10l5 5 9-9" stroke="#34d399" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h2 className="text-[18px] font-black text-white tracking-[-0.02em] mb-2">Check your inbox</h2>
              <p className="text-[13px] text-white/40 mb-6">Password reset link sent to <span className="text-white/60">{email}</span></p>
              <Link href="/auth/signin" className="text-[13px] text-[#C9A84C]/80 hover:text-[#E8C97A] transition-colors">Back to sign in →</Link>
            </div>
          ) : (
            <>
              <h1 className="text-[22px] font-black text-white tracking-[-0.03em] mb-1">Reset password</h1>
              <p className="text-[13px] text-white/40 mb-7">We&apos;ll send a reset link to your email</p>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-[12px] text-white/40 mb-1.5">Email</label>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full bg-white/[0.04] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[13px] text-white placeholder:text-white/20 outline-none focus:border-[#C9A84C]/60 focus:ring-1 focus:ring-[#C9A84C]/30 transition-all" />
                </div>
                {error && <p className="text-[12px] text-red-400/80 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}
                <button type="submit" disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-[#C9A84C] hover:bg-[#B8943E] disabled:opacity-50 transition-colors text-[13px] font-semibold text-white">
                  {loading ? "Sending…" : "Send reset link"}
                </button>
              </form>
            </>
          )}
        </div>

        <p className="text-center text-[12px] text-white/25 mt-5">
          <Link href="/auth/signin" className="text-[#C9A84C]/80 hover:text-[#E8C97A] transition-colors">← Back to sign in</Link>
        </p>
      </div>
    </div>
  )
}
