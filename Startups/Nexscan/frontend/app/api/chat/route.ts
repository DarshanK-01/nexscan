import { GoogleGenerativeAI } from "@google/generative-ai"
import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function POST(req: NextRequest) {
  // Auth check
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { question, document } = await req.json()

  if (!question?.trim()) {
    return NextResponse.json({ error: "Question is required" }, { status: 400 })
  }

  // Build context from document fields
  const docContext = document
    ? `
Document name: ${document.name}
Document type: ${document.doc_type ?? "Unknown"}
Language: ${document.language ?? "Unknown"}
Pages: ${document.pages}
Confidence: ${document.confidence ? (document.confidence * 100).toFixed(1) + "%" : "N/A"}
Fraud flag: ${document.fraud_flag ? "Yes" : "No"}

Extracted fields:
${(document.fields ?? []).map((f: { key: string; value: string }) => `  ${f.key}: ${f.value}`).join("\n")}
`.trim()
    : "No document context provided."

  const systemPrompt = `You are DocSense, an AI assistant built into Nexscan — an intelligent document processing platform.

You help users understand, analyse, and extract insights from their scanned documents.

Document context:
${docContext}

Instructions:
- Answer questions based strictly on the document context above
- Be concise and precise
- If a field value is directly available, quote it exactly
- If the answer cannot be determined from the document, say so clearly
- Format numbers and currency in Indian style (₹, lakhs, crores) where relevant
- Keep responses short unless a detailed explanation is needed
- Never make up information not present in the document`

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const result = await model.generateContent([
      { text: systemPrompt },
      { text: `User question: ${question}` },
    ])

    const text = result.response.text()
    return NextResponse.json({ answer: text })
  } catch (err) {
    console.error("Gemini error:", err)
    return NextResponse.json({ error: "Failed to get response from AI" }, { status: 500 })
  }
}
