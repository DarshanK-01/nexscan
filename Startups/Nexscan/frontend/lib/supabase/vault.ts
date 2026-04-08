import { createClient } from "./client"

export interface VaultDocument {
  id: string
  user_id: string
  name: string
  file_path: string
  file_size: number | null
  doc_type: string | null
  language: string | null
  pages: number
  confidence: number | null
  fraud_flag: boolean
  fields: { key: string; value: string }[] | null
  images: number
  tables: number
  created_at: string
}

export interface SaveDocumentInput {
  name: string
  file_path: string
  file_size?: number
  doc_type?: string
  language?: string
  pages?: number
  confidence?: number
  fraud_flag?: boolean
  fields?: { key: string; value: string }[]
  images?: number
  tables?: number
}

export async function saveToVault(input: SaveDocumentInput): Promise<VaultDocument> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { data, error } = await supabase
    .from("documents")
    .insert({ ...input, user_id: user.id })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as VaultDocument
}

export async function getVaultDocuments(): Promise<VaultDocument[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as VaultDocument[]
}

export async function deleteVaultDocument(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from("documents").delete().eq("id", id)
  if (error) throw new Error(error.message)
}

export async function searchVaultDocuments(query: string): Promise<VaultDocument[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .or(`name.ilike.%${query}%,doc_type.ilike.%${query}%`)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as VaultDocument[]
}
