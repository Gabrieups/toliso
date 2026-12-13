"use client"

import { PanelLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useSidebar } from "@/components/ui/sidebar"

export function CustomSidebarTrigger() {
  const { isMobile, open, openMobile, toggleSidebar } = useSidebar()

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleSidebar}
      aria-expanded={isMobile ? openMobile : open}
      aria-label="Menu de navegação"
      data-sidebar="trigger"
      className="h-9 w-9 rounded-md border text-muted-foreground hover:text-foreground"
    >
      <PanelLeft className="h-4 w-4" />
    </Button>
  )
}
