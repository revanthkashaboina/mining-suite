"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppLayout } from "@/components/app-layout"
import { DashboardOverview } from "@/components/dashboard-overview"

export default function Page() {
  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar />
      <SidebarInset>
        <AppLayout breadcrumbs={[{ label: "Dashboard" }]}>
          <DashboardOverview />
        </AppLayout>
      </SidebarInset>
    </SidebarProvider>
  )
}
