"use client"

import { AppLayout } from "@/components/app-layout"
import { DashboardOverview } from "@/components/dashboard-overview"

export default function Page() {
  return (
    <AppLayout breadcrumbs={[{ label: "Dashboard" }]}>
      <DashboardOverview />
    </AppLayout>
  )
}
