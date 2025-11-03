//app/api/windows/[windowId]/definition/route.ts
import { type NextRequest, NextResponse } from "next/server"
import { getWindowDefinition, getAllWindowDefinitions } from "@/lib/db/helpers"

export async function GET(request: NextRequest,{ params }: { params: { windowId: string } }) {
  try {
     const { windowId } = params; 

    if (windowId) {
      const definition = getWindowDefinition(windowId)
      if (!definition) {
        return NextResponse.json({ error: "Window not found" }, { status: 404 })
      }
      return NextResponse.json(definition)
    }

    // Return all window definitions
    const definitions = getAllWindowDefinitions()
    return NextResponse.json(definitions)
  } catch (error) {
    console.error("[v0] Error in window-definition API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}