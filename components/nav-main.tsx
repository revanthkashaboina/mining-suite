"use client"

import { ChevronRight, type LucideIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon?: LucideIcon
    isActive?: boolean
    items?: {
      title: string
      url: string
    }[]
  }[]
}) {
  const router = useRouter()
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [activeMenu, setActiveMenu] = useState<string | null>(null)
  console.log('active', activeMenu)

  const handleToggle = (title: string) => {
    setOpenMenu(openMenu === title ? null : title)
  }

  return (
    <SidebarGroup>
      <SidebarMenu>
        {items.map((item) => (
          <Collapsible
            key={item.title}
            asChild
            open={openMenu === item.title}
            onOpenChange={(open) => {
              if (open) {
                setOpenMenu(item.title)
              } else if (openMenu === item.title) {
                setOpenMenu(null)
              }
            }}
            className="group/collapsible"
          >
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton tooltip={item.title} className="hover:cursor-pointer">
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                  <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {item.items?.map((subItem) => {
                    const isActive = activeMenu === subItem.title
                    return (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton
                          onClick={(e) => {
                            e.stopPropagation()
                            setActiveMenu(subItem.title)
                            router.push(`${subItem.url}`)
                          }}
                          className={`
            w-full justify-start transition-all duration-200 
            ${isActive
                              ? "bg-white text-[#0f172a] hover:bg-white hover:text-[#0f172a] p-2"
                              : "text-gray-300 hover:bg-gray-700 hover:text-white"}
          `}
                        >
                          {subItem.title}
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    )
                  })}
                </SidebarMenuSub>

              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
