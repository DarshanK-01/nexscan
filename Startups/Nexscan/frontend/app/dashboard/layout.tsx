import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import Sidebar from "@/components/dashboard/sidebar"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/signin")

  return (
    <div className="flex h-screen bg-[#06080C] overflow-hidden" style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}>
      <Sidebar user={{ name: user.user_metadata?.full_name, email: user.email }} />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
