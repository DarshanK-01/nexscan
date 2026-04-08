import { createClient } from "./client"

const BUCKET = "documents"

/**
 * Upload a file to Supabase Storage under the user's folder.
 * Returns the public URL on success.
 */
export async function uploadDocument(file: File, userId: string): Promise<{ url: string; path: string }> {
  const supabase = createClient()
  const ext = file.name.split(".").pop()
  const path = `${userId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false })

  if (error) throw new Error(error.message)

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return { url: data.publicUrl, path }
}

/**
 * Delete a document from storage.
 */
export async function deleteDocument(path: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) throw new Error(error.message)
}

/**
 * Get a signed URL for private access (if bucket is private).
 */
export async function getSignedUrl(path: string, expiresIn = 3600): Promise<string> {
  const supabase = createClient()
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, expiresIn)
  if (error) throw new Error(error.message)
  return data.signedUrl
}
