"use client"

import { useState, useEffect, useMemo } from "react"
import { LoginForm } from "@/components/login-form"
import { Dashboard } from "@/components/dashboard"
import { Home } from "@/components/home"
import { AdminUsers } from "@/components/admin-users"
import { AdminCards } from "@/components/admin-cards"
import { Invoices } from "@/components/invoices"
import { AppSidebar } from "@/components/app-sidebar"
import { Rubrica, RubricaLoading } from "@/components/rubrica"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { CustomSidebarTrigger } from "@/components/custom-sidebar-trigger"
import { ThemeProvider } from "@/contexts/theme-context"
import { SyncProvider, useSyncContext } from "@/contexts/sync-context"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"
import { Settings } from "@/components/settings"

function SyncButton() {
  const { syncAll, isSyncing } = useSyncContext()

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={syncAll}
      disabled={isSyncing}
      title="Sincronizar dados"
      aria-label="Sincronizar dados"
      aria-busy={isSyncing}
      className="h-9 w-9 text-muted-foreground hover:text-primary"
    >
      {isSyncing ? <Rubrica animated className="size-4" /> : <RefreshCw className="size-4" />}
    </Button>
  )
}

export default function Page() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState("home")
  const [userRole, setUserRole] = useState<"admin" | "user">("user")
  const [userName, setUserName] = useState("")

  useEffect(() => {
    const clearAuthState = () => {
      localStorage.removeItem("isAuthenticated")
      localStorage.removeItem("userEmail")
      localStorage.removeItem("userName")
      localStorage.removeItem("userRole")
      setIsAuthenticated(false)
      setUserName("")
      setUserRole("user")
      setIsLoading(false)
    }

    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/check", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        })

        // O servidor respondeu com sucesso e há uma sessão válida
        if (response.ok) {
          const userData = await response.json()
          if (userData.user) {
            setIsAuthenticated(true)
            setUserName(userData.user.name)
            setUserRole(userData.user.role)

            localStorage.setItem("isAuthenticated", "true")
            localStorage.setItem("userEmail", userData.user.email)
            localStorage.setItem("userName", userData.user.name)
            localStorage.setItem("userRole", userData.user.role)

            setIsLoading(false)
            return
          }
        }

        // O servidor respondeu de forma definitiva que NÃO há sessão válida
        // (ex.: 401 por sessão expirada). Não confiar no localStorage obsoleto,
        // pois isso deixaria a UI "logada" enquanto as Server Actions falham,
        // resultando em valores zerados. Forçar novo login.
        if (response.status === 401 || response.status === 403) {
          clearAuthState()
          return
        }
      } catch (error) {
        // Apenas em caso de erro de rede real (servidor inacessível) usamos
        // o localStorage como fallback otimista para não deslogar sem necessidade.
        const authStatus = localStorage.getItem("isAuthenticated")
        const storedUserName = localStorage.getItem("userName") || "Usuário"
        const storedUserRole = localStorage.getItem("userRole") || "user"

        setIsAuthenticated(authStatus === "true")
        setUserName(storedUserName)
        setUserRole(storedUserRole === "admin" ? "admin" : "user")
        setIsLoading(false)
        return
      }

      // Qualquer outra resposta inesperada: tratar como não autenticado
      clearAuthState()
    }

    checkAuth()
  }, [])

  const handleLogin = (user: { id: string; email: string; name: string; role: "admin" | "user" }) => {
    setIsAuthenticated(true)
    setUserName(user.name)
    setUserRole(user.role)

    localStorage.setItem("isAuthenticated", "true")
    localStorage.setItem("userEmail", user.email)
    localStorage.setItem("userName", user.name)
    localStorage.setItem("userRole", user.role)
  }

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated")
    localStorage.removeItem("userEmail")
    localStorage.removeItem("userName")
    localStorage.removeItem("userRole")
    setIsAuthenticated(false)
    setCurrentPage("home")
  }

  // Memoizado para evitar remontagem dos componentes (e desregistro dos callbacks de sync)
  // quando o SyncContext atualiza isSyncing
  const currentPageElement = useMemo(() => {
    switch (currentPage) {
      case "home":
        return <Home userName={userName} userRole={userRole} />
      case "dashboard":
        return userRole === "admin" ? (
          <Dashboard onLogout={handleLogout} currentPage={currentPage} userRole={userRole} />
        ) : (
          <Home userName={userName} userRole={userRole} />
        )
      case "invoices":
        return userRole === "admin" ? <Invoices /> : <Home userName={userName} userRole={userRole} />
      case "admin-users":
        return <AdminUsers />
      case "admin-cards":
        return <AdminCards />
      case "settings":
        return <Settings userName={userName} userRole={userRole} />
      default:
        return <Home userName={userName} userRole={userRole} />
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, userRole, userName])

  const pageMeta = useMemo(() => {
    switch (currentPage) {
      case "dashboard":
        return userRole === "admin"
          ? { title: "Painel", subtitle: "Visão de todos os usuários" }
          : { title: "Início", subtitle: "Suas movimentações do período" }
      case "invoices":
        return userRole === "admin"
          ? { title: "Faturas", subtitle: "Ciclo do dia 16 ao dia 15" }
          : { title: "Início", subtitle: "Suas movimentações do período" }
      case "admin-users":
        return { title: "Usuários", subtitle: "Acesso e situação das contas" }
      case "admin-cards":
        return { title: "Cartões", subtitle: "Bandeiras, fechamento e vencimento" }
      case "settings":
        return { title: "Configurações", subtitle: "Preferências e aplicativo" }
      default:
        return { title: "Início", subtitle: "Suas movimentações do período" }
    }
  }, [currentPage, userRole])

  const isHome = pageMeta.title === "Início"

  return (
    <ThemeProvider>
      {isLoading ? (
        <div className="fixed inset-0 grid place-items-center">
          <RubricaLoading className="size-20" label="Carregando To Liso" />
        </div>
      ) : !isAuthenticated ? (
        <LoginForm onLogin={handleLogin} />
      ) : (
        <SyncProvider>
          <SidebarProvider style={{ "--sidebar-width": "14.5rem" } as React.CSSProperties}>
            <AppSidebar
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              onLogout={handleLogout}
              userRole={userRole}
              userName={userName}
            />
            <SidebarInset className="min-w-0">
              <header className="workspace-bar sticky top-0 z-30 border-b">
                <div className="mx-auto flex h-14 max-w-[76rem] items-center gap-3 px-4 sm:h-16 sm:px-8 lg:px-10">
                  <CustomSidebarTrigger />
                  <span className="flex-1 text-sm font-semibold">
                    <span className="flex items-center gap-2 md:hidden">
                      <Rubrica className="size-5 text-primary" />
                      To Liso
                    </span>
                    <span className="hidden md:inline">{pageMeta.title}</span>
                  </span>
                  <SyncButton />
                </div>
              </header>
              <div className="mx-auto flex w-full max-w-[76rem] flex-1 flex-col px-4 pb-12 pt-6 sm:px-8 sm:pt-9 lg:px-10">
                {isHome ? null : (
                  <div className="mb-6 space-y-2">
                    <h1 className="text-[2rem] font-semibold leading-none tracking-[-0.05em] sm:text-[2.75rem]">
                      {pageMeta.title}
                    </h1>
                    <p className="text-sm text-muted-foreground">{pageMeta.subtitle}</p>
                  </div>
                )}
                {currentPageElement}
              </div>
            </SidebarInset>
          </SidebarProvider>
        </SyncProvider>
      )}
    </ThemeProvider>
  )
}
