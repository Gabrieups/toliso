"use client"

import { Moon, Sun } from "lucide-react"
import { SidebarMenuButton } from "@/components/ui/sidebar"
import { useTheme } from "@/contexts/theme-context"

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()
  const label = theme === "light" ? "Modo escuro" : "Modo claro"
  const Icon = theme === "light" ? Moon : Sun

  return (
    <SidebarMenuButton type="button" onClick={toggleTheme} tooltip={label} className={className}>
      <Icon aria-hidden="true" />
      <span>{label}</span>
    </SidebarMenuButton>
  )
}
