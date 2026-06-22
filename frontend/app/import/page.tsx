import Sidebar from "@/components/layout/sidebar"
import Topbar from "@/components/layout/topbar"
import UploadForm from "@/components/import/upload-form"

export default function ImportPage() {
  return (
    <div className="flex w-full">
      <Sidebar />
      <main className="flex-1 p-8">
        <Topbar title="Import" subtitle="Upload a Groww or INDmoney export — stocks & mutual funds auto-detected" />
        <UploadForm />
      </main>
    </div>
  )
}
