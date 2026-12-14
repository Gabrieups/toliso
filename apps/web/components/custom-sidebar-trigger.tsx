"use client"

import { PanelLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useSidebar } from "@/components/ui/sidebar"

export function CustomSidebarTrigger() {
  const { openMobile, setOpenMobile } = useSidebar()

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => setOpenMobile(!openMobile)}
      aria-expanded={openMobile}
      aria-label="Menu de navegação"
      data-sidebar="trigger"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-30 size-11 rounded-full bg-card text-foreground shadow-sm md:hidden"
    >
      <PanelLeft className="h-4 w-4" />
    </Button>
  )
}
