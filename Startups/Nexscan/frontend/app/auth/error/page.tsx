"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

const errorMessages: Record<string, string> = {
  Configuration: "There is a problem with the server configuration.",
  AccessDenied: "You do not have permission to sign in.",
  Verification: "The sign-in link is no longer valid.",
  Default: "An error occurred during sign in.",
}

function ErrorContent() {
  const params = useSearchParams()
  const error = params.get("error") ?? "Default"
  const message = errorMessages[error] ?? errorMessages.Default

  return (
    <div className="text-center">
      <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-5">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 6v4M10 14h.01" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10" cy="10" r="8.5" stroke="#f87171" strokeWidth="1.2" />
        </svg>
      </div>
      <h1 className="text-[20px] font-black text-white tracking-[-0.03em] mb-2">Authentication error</h1>
      <p className="text-[13px] text-white/40 mb-8">{message}</p>
      <Link
        href="/auth/signin"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A84C] hover:bg-[#B8943E] transition-colors text-[13px] font-semibold text-white"
      >
        Back to sign in
      </Link>
    </div>
  )
}

export default function AuthErrorPage() {
  return (
    <div
      className="min-h-screen bg-[#06080C] flex items-center justify-center px-4"
      style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}
    >
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
        <div
          className="w-[600px] h-[400px] rounded-full opacity-25"
          style={{ background: "radial-gradient(ellipse at center, rgba(239,68,68,0.15) 0%, transparent 70%)" }}
        />
      </div>
      <div className="relative w-full max-w-[380px] rounded-2xl border border-white/[0.08] bg-white/[0.03] p-10">
        <Suspense>
          <ErrorContent />
        </Suspense>
      </div>
    </div>
  )
}
