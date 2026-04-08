"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"

export default function SignUpPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 8) { setError("Password must be at least 8 characters."); return }
    setLoading(true)
    setError("")
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    })
    setLoading(false)
    if (error) {
      setError(error.message)
    } else {
      setDone(true)
    }
  }

  async function handleGoogle() {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}/auth/callback`,
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    })
  }

  if (done) {
    return (
      <div className="min-h-screen bg-[#06080C] flex items-center justify-center px-4" style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}>
        <div className="relative w-full max-w-[400px] rounded-2xl border border-white/[0.08] bg-white/[0.03] p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mx-auto mb-5">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M4 10l4 4 8-8" stroke="#34d399" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h2 className="text-[20px] font-black text-white tracking-[-0.03em] mb-2">Check your email</h2>
          <p className="text-[13px] text-white/40 leading-relaxed mb-6">
            We sent a confirmation link to <span className="text-white/60">{email}</span>. Click it to activate your account.
          </p>
          <Link href="/auth/signin" className="text-[13px] text-[#C9A84C]/80 hover:text-[#E8C97A] transition-colors">
            Back to sign in →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#06080C] flex items-center justify-center px-4 py-12" style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}>
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
        <div className="w-[700px] h-[500px] rounded-full opacity-30"
          style={{ background: "radial-gradient(ellipse at center, rgba(201,168,76,0.18) 0%, transparent 70%)" }} />
      </div>

      <div className="relative w-full max-w-[400px]">
        <Link href="/" className="flex items-center gap-2 justify-center mb-10">
          <NexscanLogo />
          <span className="text-[16px] font-bold tracking-[-0.03em] text-white">Nexscan</span>
        </Link>

        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 border border-[#C9A84C]/25 bg-[#C9A84C]/8 rounded-full px-4 py-1.5">
            <span className="text-[11px] text-[#E8C97A]/70 tracking-[0.1em] uppercase font-medium">Free — 500 scans/month</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm p-8">
          <h1 className="text-[22px] font-black text-white tracking-[-0.03em] mb-1">Create your account</h1>
          <p className="text-[13px] text-white/40 mb-7">Start scanning documents for free</p>

          <button onClick={handleGoogle}
            className="w-full flex items-center justify-center gap-3 py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.07] transition-colors text-[13px] text-white/70 font-medium mb-5">
            <GoogleIcon /> Continue with Google
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-white/[0.07]" />
            <span className="text-[11px] text-white/20">or</span>
            <div className="flex-1 h-px bg-white/[0.07]" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <InputField label="Full name" type="text" value={name} onChange={setName} placeholder="Arjun Sharma" />
            <InputField label="Work email" type="email" value={email} onChange={setEmail} placeholder="you@company.com" />
            <div>
              <label className="block text-[12px] text-white/40 mb-1.5">Password</label>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Min. 8 characters"
                className="w-full bg-white/[0.04] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[13px] text-white placeholder:text-white/20 outline-none focus:border-[#C9A84C]/60 focus:ring-1 focus:ring-[#C9A84C]/30 transition-all" />
              {password.length > 0 && (
                <div className="flex gap-1 mt-2">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-0.5 flex-1 rounded-full transition-all duration-300"
                      style={{ background: password.length >= i * 2 ? i <= 1 ? "#ef4444" : i <= 2 ? "#f59e0b" : i <= 3 ? "#3b82f6" : "#22c55e" : "rgba(255,255,255,0.08)" }} />
                  ))}
                </div>
              )}
            </div>

            {error && <p className="text-[12px] text-red-400/80 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}

            <button type="submit" disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#C9A84C] hover:bg-[#B8943E] disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-[13px] font-semibold text-white mt-1">
              {loading ? "Creating account…" : "Create free account"}
            </button>
          </form>

          <p className="text-[11px] text-white/20 text-center mt-5 leading-relaxed">
            By signing up you agree to our{" "}
            <Link href="/terms" className="text-white/40 hover:text-white/60 transition-colors">Terms</Link>
            {" "}and{" "}
            <Link href="/privacy" className="text-white/40 hover:text-white/60 transition-colors">Privacy Policy</Link>
          </p>
        </div>

        <p className="text-center text-[12px] text-white/25 mt-5">
          Already have an account?{" "}
          <Link href="/auth/signin" className="text-[#C9A84C]/80 hover:text-[#E8C97A] transition-colors">Sign in</Link>
        </p>
      </div>
    </div>
  )
}

function InputField({ label, type, value, onChange, placeholder }: {
  label: string; type: string; value: string; onChange: (v: string) => void; placeholder: string
}) {
  return (
    <div>
      <label className="block text-[12px] text-white/40 mb-1.5">{label}</label>
      <input type={type} required value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full bg-white/[0.04] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[13px] text-white placeholder:text-white/20 outline-none focus:border-[#C9A84C]/60 focus:ring-1 focus:ring-[#C9A84C]/30 transition-all" />
    </div>
  )
}

function NexscanLogo() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <rect width="22" height="22" rx="5" fill="#C9A84C" />
      <path d="M6 8h10M6 11h7M6 14h9" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="16" cy="14" r="2.5" fill="none" stroke="white" strokeWidth="1.2" />
      <path d="M17.8 15.8L19.5 17.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  )
}
