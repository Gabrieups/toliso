"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, ArrowRight, Eye, EyeOff } from "lucide-react"
import { Rubrica } from "@/components/rubrica"
import { ThemeToggleCompact } from "@/components/theme-toggle-compact"
import { loginAction } from "@/app/actions/auth"

interface LoginFormProps {
  onLogin: (user: { id: string; email: string; name: string; role: "admin" | "user" }) => void
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    const formData = new FormData(e.currentTarget)

    try {
      const result = await loginAction(formData)

      if (result.error) {
        setError(result.error)
      } else if (result.success && result.user) {
        localStorage.setItem("isAuthenticated", "true")
        localStorage.setItem("userEmail", result.user.email)
        localStorage.setItem("userName", result.user.name)
        localStorage.setItem("userRole", result.user.role)

        onLogin(result.user)
      }
    } catch (error) {
      console.error("Erro no login:", error)
      setError("Erro inesperado. Tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="mx-auto grid min-h-dvh max-w-[96rem] gap-5 p-4 sm:p-6 lg:grid-cols-[1.15fr_1fr]">
      <div className="signature-panel login-panel flex flex-col justify-between gap-8 rounded-2xl p-6 sm:p-10 lg:min-h-[34rem] lg:gap-16 lg:p-12 xl:p-16">
        <div className="signature-content flex items-center gap-3">
          <div className="brand-mark grid size-9 place-items-center rounded-[11px]">
            <Rubrica className="size-6" />
          </div>
          <span className="text-xl font-bold tracking-[-0.065em]">To Liso</span>
        </div>
        <p className="signature-content max-w-[12ch] text-[clamp(2rem,5vw,5.25rem)] font-medium leading-[1.02] tracking-[-0.065em]">
          Controle seus gastos no <span className="text-[var(--signature-accent)]">cartão.</span>
        </p>
        <p className="signature-content max-w-[27ch] text-sm leading-relaxed text-[var(--signature-muted)] sm:text-base">
          Divida despesas e acompanhe seus pagamentos em um só lugar.
        </p>
      </div>

      <div className="relative flex min-w-0 flex-col justify-center px-1 pb-6 sm:px-6 lg:px-10">
        <header className="mb-4 flex justify-end lg:absolute lg:inset-x-0 lg:top-4 lg:m-0 lg:px-4">
          <ThemeToggleCompact />
        </header>
        <div className="mx-auto w-full max-w-[25rem] rounded-xl border bg-card p-5 sm:p-8">
          <h1 className="text-[2rem] font-semibold leading-tight tracking-[-0.055em]">Entrar</h1>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs text-muted-foreground">
                E-mail
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="voce@email.com"
                autoComplete="email"
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs text-muted-foreground">
                Senha
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Sua senha"
                  autoComplete="current-password"
                  required
                  disabled={isLoading}
                  className="pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={isLoading} aria-busy={isLoading}>
              {isLoading ? (
                <>
                  <Rubrica animated className="size-4" />
                  Entrando...
                </>
              ) : (
                <>
                  Entrar
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Não tem uma conta? Peça acesso ao administrador.
          </p>
        </div>
      </div>
    </main>
  )
}
