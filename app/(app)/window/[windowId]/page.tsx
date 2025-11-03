import { SingleTabWindow } from "@/components/single-tab-window"
import ReportDesignerComponent from "@/components/report-designer-component"

export default async function WindowPage({ params }: { params: Promise<{ windowId: string }> }) {
  const { windowId } = await params

  const useReportBuilder = windowId === "report_schema"

  return useReportBuilder ?<ReportDesignerComponent/> : <SingleTabWindow windowId={windowId} />
}
