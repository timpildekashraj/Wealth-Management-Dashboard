"use client"
import { useState } from "react"
import { useStore } from "@/lib/store"
import { UploadCloud, FileSpreadsheet, CheckCircle2, AlertCircle } from "lucide-react"

export default function UploadForm() {
  const [source, setSource] = useState<"groww" | "indmoney">("groww")
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null)
  const { uploadCSV, loading } = useStore()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return
    try {
      const res = await uploadCSV(source, file)
      setResult({ ok: true, msg: `Imported ${res.holdings} holdings from ${source}.` })
    } catch {
      setResult({ ok: false, msg: "Upload failed. Check the CSV column format." })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl rounded-2xl border border-border bg-card/60 p-6 backdrop-blur space-y-5">
      <div>
        <p className="text-sm font-medium mb-2">Source</p>
        <div className="grid grid-cols-2 gap-2">
          {(["groww", "indmoney"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSource(s)}
              className={`px-4 py-2.5 rounded-lg border text-sm font-medium capitalize transition-colors ${
                source === s
                  ? "border-violet-500/50 bg-violet-500/15 text-violet-300"
                  : "border-border text-muted-foreground hover:text-foreground hover:bg-accent/60"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <label className="flex flex-col items-center justify-center gap-2 px-4 py-8 rounded-xl border border-dashed border-border bg-accent/20 cursor-pointer hover:border-violet-500/40 hover:bg-violet-500/[0.04] transition-colors">
        {file ? <FileSpreadsheet className="w-6 h-6 text-violet-400" /> : <UploadCloud className="w-6 h-6 text-muted-foreground" />}
        <span className="text-sm text-foreground">{file ? file.name : "Click to choose a CSV or Excel file"}</span>
        <input type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>

      <button
        type="submit"
        disabled={!file || loading}
        className="w-full px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
      >
        {loading ? "Uploading..." : "Upload"}
      </button>

      {result && (
        <div className={`flex items-center gap-2 text-sm ${result.ok ? "text-emerald-400" : "text-rose-400"}`}>
          {result.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {result.msg}
        </div>
      )}
    </form>
  )
}
