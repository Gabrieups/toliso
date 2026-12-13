"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AlertCircle, ArrowDownLeft, ArrowUpRight, Plus, Receipt, Wallet } from "lucide-react"
import { AddExpenseModal } from "@/components/add-expense-modal"
import { AddEntryModal } from "@/components/add-entry-modal"
import { BalancePanel } from "@/components/balance-panel"
import { TransactionHistory } from "@/components/transaction-history"
import { EntryHistory } from "@/components/entry-history"
import { PeriodBar } from "@/components/period-bar"
import { StatCard } from "@/components/stat-card"
import { getTransactionsAction, deleteTransactionAction } from "@/app/actions/transactions"
import { getEntriesAction, deleteEntryAction } from "@/app/actions/entries"
import { getCardsAction } from "@/app/actions/cards"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useSyncContext } from "@/contexts/sync-context"
import { useAlertModal } from "@/hooks/use-alert-modal"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { collectPeriods, getCurrentPeriod, getPeriodDisplay, sumAmount } from "@toliso/core"
import type { Entry, Transaction } from "@toliso/core"

interface CardData {
  id: string
  name: string
  color: string
  type: "visa" | "mastercard" | "elo" | "american-express"
}

interface HomeProps {
  userName: string
  userRole: "admin" | "user"
}

/**
 * Tela inicial: o resumo pessoal do período.
 *
 * O cálculo de período vem de `@toliso/core`, a mesma função usada pelo
 * servidor e pelo aplicativo — antes cada tela tinha a sua cópia.
 */
export function Home({ userName, userRole }: HomeProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [entries, setEntries] = useState<Entry[]>([])
  const [cards, setCards] = useState<CardData[]>([])
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false)
  const [isAddEntryModalOpen, setIsAddEntryModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState<string>(() => getCurrentPeriod())
  const alertModal = useAlertModal()
  const { registerSyncCallback, unregisterSyncCallback } = useSyncContext()

  const loadData = useCallback(async () => {
    try {
      const currentUserEmail = localStorage.getItem("userEmail")

      const [transactionsResult, entriesResult, cardsResult] = await Promise.all([
        getTransactionsAction(),
        getEntriesAction(),
        getCardsAction(),
      ])

      if (transactionsResult.success && transactionsResult.transactions) {
        setTransactions(
          transactionsResult.transactions.filter((item: any) => item.userEmail === currentUserEmail) as Transaction[],
        )
      }

      if (entriesResult.success && entriesResult.entries) {
        setEntries(entriesResult.entries.filter((item: any) => item.userEmail === currentUserEmail) as Entry[])
      }

      if (cardsResult.success && cardsResult.cards) {
        setCards(
          cardsResult.cards
            .filter((card: any) => card.status === "active")
            .map((card: any) => ({ id: card.id, name: card.name, color: card.color, type: card.type })),
        )
      } else {
        setCards([])
      }
    } catch (error) {
      console.error("Erro ao carregar dados:", error)
      setCards([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData, userRole])

  useEffect(() => {
    registerSyncCallback("home", loadData)
    return () => unregisterSyncCallback("home")
  }, [registerSyncCallback, unregisterSyncCallback, loadData])

  const periods = useMemo(() => collectPeriods([...transactions, ...entries]), [transactions, entries])

  const periodTransactions = useMemo(
    () => transactions.filter((item) => item.period === selectedPeriod),
    [transactions, selectedPeriod],
  )
  const periodEntries = useMemo(
    () => entries.filter((item) => item.period === selectedPeriod),
    [entries, selectedPeriod],
  )

  const totalExpenses = sumAmount(periodTransactions)
  const totalPayments = sumAmount(periodEntries)
  const balance = totalExpenses - totalPayments

  const handleDeleteTransaction = async (id: string) => {
    try {
      const result = await deleteTransactionAction(id)
      if (result.success) {
        await loadData()
      } else {
        alertModal.open({ variant: "error", message: result.error || "Erro ao excluir despesa" })
      }
    } catch (error) {
      console.error("Erro ao excluir transação:", error)
      alertModal.open({ variant: "error", message: "Erro ao excluir despesa" })
    }
  }

  const handleDeleteEntry = async (id: string) => {
    try {
      const result = await deleteEntryAction(id)
      if (result.success) {
        await loadData()
      } else {
        alertModal.open({ variant: "error", message: result.error || "Erro ao excluir pagamento" })
      }
    } catch (error) {
      console.error("Erro ao excluir pagamento:", error)
      alertModal.open({ variant: "error", message: "Erro ao excluir pagamento" })
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div
          role="status"
          aria-label="Carregando"
          className="h-10 w-10 animate-spin rounded-full border-2 border-primary/25 border-t-primary"
        />
      </div>
    )
  }

  const hasNoCards = cards.length === 0
  const periodLabel = getPeriodDisplay(selectedPeriod)
  const firstName = userName.trim().split(/\s+/)[0]

  return (
    <div className="space-y-5 sm:space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 space-y-1.5">
          <h1 className="break-words text-[2rem] font-semibold leading-[1.1] tracking-[-0.055em] sm:text-[2.75rem]">
            {firstName ? `Olá, ${firstName}` : "Visão geral"}
          </h1>
          <p className="text-sm text-muted-foreground">Suas movimentações do período</p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="min-w-[10rem] flex-1">
            <PeriodBar periods={periods} selected={selectedPeriod} onSelect={setSelectedPeriod} />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="h-11 shrink-0 gap-1.5 px-3 sm:px-4">
                <Plus />
                Adicionar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onClick={() => setIsAddExpenseModalOpen(true)} disabled={hasNoCards}>
                <Receipt className="mr-2 h-4 w-4" />
                Despesa
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsAddEntryModalOpen(true)}>
                <Wallet className="mr-2 h-4 w-4" />
                Pagamento
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <section aria-label="Resumo do período" className="grid gap-2.5 sm:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] sm:gap-4">
        <BalancePanel
          period={periodLabel}
          label={balance > 0 ? "Ainda a pagar" : "Saldo do período"}
          value={Math.abs(balance)}
          caption={
            balance > 0
              ? "Gastos menos pagamentos"
              : periodTransactions.length + periodEntries.length > 0
                ? "Seus pagamentos cobrem os gastos do período"
                : "Sem movimentações no período"
          }
        />

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-1">
          <StatCard
            compact
            label="Meus gastos"
            value={totalExpenses}
            tone="negative"
            icon={ArrowUpRight}
            caption={`${periodTransactions.length} despesa${periodTransactions.length === 1 ? "" : "s"}`}
          />
          <StatCard
            compact
            label="Meus pagamentos"
            value={totalPayments}
            tone="positive"
            sign="+"
            icon={ArrowDownLeft}
            caption={`${periodEntries.length} pagamento${periodEntries.length === 1 ? "" : "s"}`}
          />
        </div>
      </section>

      {hasNoCards ? (
        <Alert className="border bg-card">
          <AlertCircle className="size-4 text-muted-foreground" />
          <AlertDescription className="text-sm text-muted-foreground">
            Nenhum cartão ativo cadastrado. Fale com o administrador para começar a lançar despesas.
          </AlertDescription>
        </Alert>
      ) : null}

      <section aria-labelledby="movement-heading" className="rounded-xl border bg-card">
        <Tabs defaultValue="transactions">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-6">
            <h2 id="movement-heading" className="text-lg font-semibold tracking-tight sm:text-xl">
              Minhas movimentações
            </h2>
            <TabsList aria-label="Tipo de movimentação" className="grid w-full grid-cols-2 sm:w-auto">
              <TabsTrigger value="transactions">Despesas <span>{periodTransactions.length}</span></TabsTrigger>
              <TabsTrigger value="entries">Pagamentos <span>{periodEntries.length}</span></TabsTrigger>
            </TabsList>
          </div>
          <div className="px-3 py-3 sm:px-6 sm:py-4">
            <TabsContent value="transactions" className="mt-0">
              <TransactionHistory
                transactions={periodTransactions}
                onDeleteTransaction={handleDeleteTransaction}
                showUserInfo={false}
                cards={cards}
              />
            </TabsContent>

            <TabsContent value="entries" className="mt-0">
              <EntryHistory entries={periodEntries} onDeleteEntry={handleDeleteEntry} showUserInfo={false} />
            </TabsContent>
          </div>
        </Tabs>
      </section>

      <AddEntryModal
        initialPeriod={selectedPeriod}
        isOpen={isAddEntryModalOpen}
        onClose={() => setIsAddEntryModalOpen(false)}
        onAddEntry={loadData}
        isAdmin={userRole === "admin"}
      />

      {!hasNoCards ? (
        <AddExpenseModal
          initialPeriod={selectedPeriod}
          isOpen={isAddExpenseModalOpen}
          onClose={() => setIsAddExpenseModalOpen(false)}
          onAddExpense={loadData}
          cards={cards.map((card) => card.name)}
        />
      ) : null}
    </div>
  )
}
