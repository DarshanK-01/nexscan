import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import Sidebar from "@/components/dashboard/sidebar"

export default async function EditorLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/signin")

  return (
    <div className="flex h-screen bg-[#06080C] overflow-hidden" style={{ fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif" }}>
      <Sidebar user={{ name: user.user_metadata?.full_name, email: user.email }} />
      <div className="flex-1 flex flex-col overflow-hidden">{children}</div>
    </div>
  )
}
