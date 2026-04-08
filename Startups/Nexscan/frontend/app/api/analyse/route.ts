import { GoogleGenerativeAI } from "@google/generative-ai"
import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

const SYSTEM_PROMPT = `You are DocSense, an expert document intelligence engine.

Analyse the provided document image and return a JSON object with EXACTLY this structure:
{
  "doc_type": "string — e.g. GST Invoice, Aadhaar Card, PAN Card, Bank Statement, Passport, Driving Licence, Salary Slip, Land Record, Prescription, Degree Certificate, Rent Agreement, Court Order, or best guess",
  "language": "string — e.g. English, Hindi, English + Hindi, Tamil, etc.",
  "pages": number,
  "confidence": number between 0 and 1,
  "fraud_flag": boolean,
  "fraud_reasons": ["array of strings explaining any fraud signals, empty if none"],
  "summary": "2-3 sentence plain English summary of the document",
  "fields": [
    { "key": "field label", "value": "extracted value" }
  ],
  "tables": number of tables detected,
  "images": number of embedded images/stamps/logos detected,
  "anomalies": ["list of any anomalies, inconsistencies, or suspicious elements found"]
}

Rules:
- Extract ALL visible fields — names, dates, amounts, IDs, addresses, reference numbers
- For Indian documents: extract Aadhaar numbers, PAN, GSTIN, CIN, DIN etc.
- Detect fraud signals: mismatched fonts, inconsistent formatting, suspicious alterations, blurred seals
- confidence: 0.95+ for clear documents, 0.7-0.95 for partial/blurry, below 0.7 for very poor quality
- fraud_flag: true only if there are genuine suspicious signals
- Return ONLY valid JSON, no markdown, no explanation`

export async function POST(req: NextRequest) {
  // Auth check
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 })

    // Convert file to base64
    const bytes = await file.arrayBuffer()
    const base64 = Buffer.from(bytes).toString("base64")

    // Determine mime type — Gemini supports image/* and application/pdf
    let mimeType = file.type
    if (!mimeType || mimeType === "application/octet-stream") {
      const ext = file.name.split(".").pop()?.toLowerCase()
      const mimeMap: Record<string, string> = {
        jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png",
        webp: "image/webp", tiff: "image/tiff", gif: "image/gif",
        pdf: "application/pdf",
      }
      mimeType = mimeMap[ext ?? ""] ?? "image/jpeg"
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const result = await model.generateContent([
      { text: SYSTEM_PROMPT },
      {
        inlineData: {
          mimeType: mimeType as string,
          data: base64,
        },
      },
    ])

    const raw = result.response.text().trim()

    // Strip markdown code fences if present
    const cleaned = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim()

    let parsed
    try {
      parsed = JSON.parse(cleaned)
    } catch {
      return NextResponse.json({ error: "Failed to parse AI response", raw }, { status: 500 })
    }

    return NextResponse.json(parsed)
  } catch (err) {
    console.error("DocSense analyse error:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Analysis failed" },
      { status: 500 }
    )
  }
}
