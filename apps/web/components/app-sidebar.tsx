"use client"

import type * as React from "react"
import { Home, LayoutDashboard, LogOut, Receipt, Settings, Shield, User, Users, Wallet } from "lucide-react"
import { Rubrica } from "@/components/rubrica"
import { ThemeToggle } from "@/components/theme-toggle"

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
import { Button } from "@/components/ui/button"
import { getInitials } from "@toliso/core"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  currentPage: string
  onPageChange: (page: string) => void
  onLogout: () => void
  userRole: "admin" | "user"
  userName: string
}

interface MenuSection {
  label: string
  items: Array<{ title: string; url: string; icon: React.ComponentType<{ className?: string }> }>
}

export function AppSidebar({ currentPage, onPageChange, onLogout, userRole, userName, ...props }: AppSidebarProps) {
  const { isMobile, setOpenMobile } = useSidebar()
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
    <Sidebar collapsible="offcanvas" className="border-none bg-transparent" {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-3 px-3 pb-5 pt-4">
          <div className="brand-mark flex size-9 shrink-0 items-center justify-center rounded-[11px]">
            <Rubrica className="size-6" />
          </div>
          <div className="grid flex-1 text-left leading-tight">
            <span className="truncate text-lg font-bold tracking-[-0.06em]">To Liso</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        {sections.map((section) => (
          <SidebarGroup key={section.label}>
            <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {section.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => {
                  const isActive = currentPage === item.url

                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        className="h-10 rounded-md px-3 text-muted-foreground data-[active=true]:bg-primary/[.11] data-[active=true]:font-semibold data-[active=true]:text-primary"
                      >
                        <button
                          onClick={() => {
                            onPageChange(item.url)
                            if (isMobile) setOpenMobile(false)
                          }}
                          aria-current={isActive ? "page" : undefined}
                          className="flex w-full items-center gap-3"
                        >
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </button>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="glass glass-soft glass-flat mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-primary/[.12] text-xs font-semibold text-primary">
                  {getInitials(userName)}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-semibold">{userName}</span>
                <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                  {userRole === "admin" ? (
                    <>
                      <Shield className="h-3 w-3" />
                      Administrador
                    </>
                  ) : (
                    <>
                      <User className="h-3 w-3" />
                      Usuário
                    </>
                  )}
                </span>
              </div>
            </div>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <ThemeToggle />
          </SidebarMenuItem>

          <SidebarMenuItem>
            <Button
              variant="ghost"
              onClick={onLogout}
              className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
