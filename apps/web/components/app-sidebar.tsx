"use client"

import type * as React from "react"
import { Home, LayoutDashboard, LogOut, PanelLeft, PanelLeftOpen, Receipt, RefreshCw, Settings, Shield, User, Users, Wallet } from "lucide-react"
import { Rubrica } from "@/components/rubrica"
import { ThemeToggle } from "@/components/theme-toggle"
import { useSyncContext } from "@/contexts/sync-context"
import { cn } from "@/lib/utils"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { getInitials } from "@toliso/core"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  currentPage: string
  onPageChange: (page: string) => void
  onLogout: () => void
  userRole: "admin" | "user"
  userName: string
  showSync?: boolean
}

interface MenuSection {
  label: string
  items: Array<{ title: string; url: string; icon: React.ComponentType<{ className?: string }> }>
}

const menuButtonClass = "h-11 gap-3 px-3 text-muted-foreground [&>svg]:size-5 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:!size-11 group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:[&>span]:sr-only"

function SidebarSyncButton() {
  const { isSyncing, syncAll } = useSyncContext()
  const label = isSyncing ? "Sincronizando…" : "Sincronizar dados"

  return (
    <SidebarMenuButton
      type="button"
      onClick={syncAll}
      disabled={isSyncing}
      aria-label="Sincronizar dados"
      aria-busy={isSyncing}
      tooltip={label}
      className={menuButtonClass}
    >
      {isSyncing ? <Rubrica animated /> : <RefreshCw aria-hidden="true" />}
      <span>{label}</span>
    </SidebarMenuButton>
  )
}

export function AppSidebar({ currentPage, onPageChange, onLogout, userRole, userName, showSync, ...props }: AppSidebarProps) {
  const { isMobile, open, setOpenMobile, toggleSidebar } = useSidebar()
  const toggleLabel = open ? "Compactar barra lateral" : "Expandir barra lateral"
  // O menu é agrupado por intenção: o dia a dia primeiro, administração depois.
  // Antes tudo vinha numa lista só, o que fazia "Gerenciar cartões" competir
  // visualmente com "Home".
  const sections: MenuSection[] =
    userRole === "admin"
      ? [
          {
            label: "Meu dia a dia",
            items: [{ title: "Início", url: "home", icon: Home }],
          },
          {
            label: "Visão geral",
            items: [
              { title: "Painel", url: "dashboard", icon: LayoutDashboard },
              { title: "Faturas", url: "invoices", icon: Receipt },
            ],
          },
          {
            label: "Administração",
            items: [
              { title: "Usuários", url: "admin-users", icon: Users },
              { title: "Cartões", url: "admin-cards", icon: Wallet },
              { title: "Configurações", url: "settings", icon: Settings },
            ],
          },
        ]
      : [
          {
            label: "Meu dia a dia",
            items: [{ title: "Início", url: "home", icon: Home }],
          },
        ]

  return (
    <Sidebar collapsible="icon" className="border-none bg-transparent" {...props}>
      <SidebarHeader className="gap-5 px-5 pb-4 pt-5 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-2">
        <div className="flex items-center gap-3">
          <div className="brand-mark flex size-9 shrink-0 items-center justify-center rounded-[11px]">
            <Rubrica className="size-6" />
          </div>
          <span className="whitespace-nowrap text-lg font-bold tracking-[-0.06em] group-data-[collapsible=icon]:sr-only">
            To Liso
          </span>
        </div>

        <div className="flex items-center gap-3" title={userName}>
          <Avatar className="size-10 shrink-0 border border-sidebar-border" aria-hidden="true">
            <AvatarFallback className="bg-primary/[.12] text-xs font-semibold text-primary">
              {getInitials(userName)}
            </AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 leading-tight group-data-[collapsible=icon]:sr-only">
            <span className="truncate text-sm font-semibold">{userName}</span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              {userRole === "admin" ? <Shield className="size-3" /> : <User className="size-3" />}
              {userRole === "admin" ? "Administrador" : "Usuário"}
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-1 px-2 group-data-[collapsible=icon]:overflow-y-auto">
        {sections.map((section) => (
          <SidebarGroup
            key={section.label}
            className="group-data-[collapsible=icon]:border-t group-data-[collapsible=icon]:border-sidebar-border group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:first:border-t-0"
          >
            <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground group-data-[collapsible=icon]:hidden">
              {section.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => {
                  const isActive = currentPage === item.url

                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        type="button"
                        isActive={isActive}
                        tooltip={item.title}
                        className={menuButtonClass}
                        onClick={() => {
                          onPageChange(item.url)
                          if (isMobile) setOpenMobile(false)
                        }}
                        aria-current={isActive ? "page" : undefined}
                      >
                        <item.icon aria-hidden="true" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t px-4 py-3 group-data-[collapsible=icon]:px-2">
        <SidebarMenu>
          {showSync ? (
            <SidebarMenuItem>
              <SidebarSyncButton />
            </SidebarMenuItem>
          ) : null}

          {isMobile ? null : (
            <SidebarMenuItem>
              <SidebarMenuButton
                type="button"
                onClick={toggleSidebar}
                tooltip={toggleLabel}
                aria-expanded={open}
                className={menuButtonClass}
              >
                {open ? <PanelLeft aria-hidden="true" /> : <PanelLeftOpen aria-hidden="true" />}
                <span>{toggleLabel}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}

          <SidebarMenuItem>
            <ThemeToggle className={menuButtonClass} />
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              onClick={onLogout}
              tooltip="Sair"
              className={cn(menuButtonClass, "text-destructive hover:bg-destructive/10 hover:text-destructive")}
            >
              <LogOut aria-hidden="true" />
              <span>Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
