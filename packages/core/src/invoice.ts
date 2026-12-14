/**
 * Agregacao de faturas — funcoes puras, sem acesso a banco.
 *
 * `lib/dynamodb.ts` (web) carrega os dados do DynamoDB e delega o calculo para
 * ca; o app mobile consome o resultado ja pronto pela API REST. Assim os dois
 * clientes veem exatamente os mesmos numeros.
 */

import { isValidPeriod, getPeriodDisplay, type PeriodOptions } from "./period"
import { formatAmount, parseAmount } from "./format"
import type { CreditCard, Entry, Invoice, PaymentBlock, Transaction } from "./types"

/**
 * Reduz as transacoes de um cartao a uma linha por compra real.
 *
 * Uma unica compra pode virar varias linhas no banco (uma por usuario quando
 * dividida, uma por parcela, uma por mes quando recorrente). Para a fatura
 * queremos o valor cheio da compra, uma vez so.
 */
function sharedTitle(transaction: Transaction): string {
  return transaction.title.replace(/ - (?:Compartilhado(?=\s|$)|Parte .+?(?=\s+\([^()]*\)\s*$|$))/, "")
}

function occurrenceKey(transaction: Transaction): string {
  const group = transaction.sharedGroup ?? transaction.recurringGroup ?? transaction.installmentGroup

  // Despesas compartilhadas anteriores a sharedGroup foram gravadas em lote.
  const identity = group ? ["group", group] : transaction.isShared
    ? ["legacy-shared", transaction.cardId, sharedTitle(transaction), transaction.date, transaction.createdAt]
    : ["transaction", transaction.id]

  return JSON.stringify([identity, transaction.period, transaction.recurringMonth, transaction.currentInstallment])
}

function fullOccurrence(transaction: Transaction): Transaction {
  return {
    ...transaction,
    title: sharedTitle(transaction),
    amount: transaction.originalAmount == null
      ? transaction.amount
      : transaction.originalAmount / (transaction.totalInstallments ?? 1),
  }
}

export function dedupeCardTransactions(cardTransactions: Transaction[]): Transaction[] {
  const grouped = new Map<string, Transaction>()
  for (const transaction of cardTransactions) {
    const key = occurrenceKey(transaction)
    if (!grouped.has(key)) {
      grouped.set(key, transaction.isShared ? fullOccurrence(transaction) : transaction)
    }
  }

  return Array.from(grouped.values())
}

/** Agrupa as partes da mesma ocorrência nas listas de despesas. */
export function groupSharedTransactions(transactions: Transaction[]): Transaction[] {
  const grouped = new Map<string, Transaction>()
  const individual: Transaction[] = []

  for (const transaction of transactions) {
    if (!transaction.isShared) {
      individual.push(transaction)
      continue
    }
    const key = occurrenceKey(transaction)
    if (!grouped.has(key)) {
      grouped.set(key, {
        ...fullOccurrence(transaction),
        description: `Despesa compartilhada entre ${transaction.sharedUserNames?.join(", ") ?? ""}`,
      })
    }
  }

  return [...grouped.values(), ...individual]
}

function normalizeSearchText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
}

/** Busca pelo título ou por um dos valores exibidos na linha da despesa. */
export function filterTransactionsBySearch(transactions: Transaction[], search: string): Transaction[] {
  const query = search.trim()
  if (!query) return transactions

  const title = normalizeSearchText(query)
  const price = query.replace(/\s/g, "").replace(/^R\$/i, "")
  const amount = /^-?(?:\d+(?:[.,]\d{1,2})?|\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?)$/.test(price)
    ? parseAmount(price)
    : Number.NaN
  const formattedAmount = Number.isFinite(amount) ? formatAmount(amount) : null

  return transactions.filter((transaction) => {
    if (normalizeSearchText(transaction.title).includes(title)) return true
    if (formattedAmount === null) return false

    return formatAmount(transaction.amount) === formattedAmount ||
      (transaction.originalAmount != null && formatAmount(transaction.originalAmount) === formattedAmount)
  })
}

/** Soma o campo `amount` de uma colecao de lancamentos. */
export function sumAmount(items: Array<{ amount: number }>): number {
  return items.reduce((total, item) => total + Number(item.amount), 0)
}

/**
 * Monta as faturas por cartao/periodo e os blocos de pagamento do usuario.
 *
 * @param transactions Transacoes visiveis ao usuario.
 * @param entries      Pagamentos do usuario.
 * @param cards        Todos os cartoes (apenas os ativos sao considerados).
 */
export function buildInvoices(
  transactions: Transaction[],
  entries: Entry[],
  cards: CreditCard[],
): { invoices: Invoice[]; paymentBlocks: PaymentBlock[] } {
  const periodOptions: PeriodOptions = { monthFormat: "long" }
  const activeCards = cards.filter((card) => card.status === "active")
  const invoices: Invoice[] = []

  for (const card of activeCards) {
    const cardTransactions = transactions.filter((transaction) => transaction.cardId === card.id)
    const finalTransactions = dedupeCardTransactions(cardTransactions)

    const transactionsByPeriod = new Map<string, { transactions: Transaction[]; periodDisplay: string }>()

    for (const transaction of finalTransactions) {
      const options = { ...periodOptions, closingDate: card.closingDate }
      const { period } = transaction
      if (!isValidPeriod(period)) continue
      const periodDisplay = getPeriodDisplay(period, options)
      if (!transactionsByPeriod.has(period)) {
        transactionsByPeriod.set(period, { transactions: [], periodDisplay })
      }
      transactionsByPeriod.get(period)!.transactions.push(transaction)
    }

    for (const [period, { transactions: periodTransactions, periodDisplay }] of transactionsByPeriod) {
      const totalExpenses = sumAmount(periodTransactions)

      const periodEntries = entries.filter((entry) => entry.period === period)
      const paymentsApplied = sumAmount(periodEntries)

      invoices.push({
        cardId: card.id,
        cardName: card.name,
        cardColor: card.color,
        cardType: card.type,
        dueDate: card.dueDate,
        closingDate: card.closingDate,
        period,
        periodDisplay,
        transactions: periodTransactions,
        totalExpenses,
        balance: totalExpenses - paymentsApplied,
        paymentsApplied,
      })
    }
  }

  const entriesByPeriod = new Map<string, { entries: Entry[]; periodDisplay: string }>()

  for (const entry of entries) {
    const { period } = entry
    if (!isValidPeriod(period)) continue
    const periodDisplay = getPeriodDisplay(period, periodOptions)
    if (!entriesByPeriod.has(period)) {
      entriesByPeriod.set(period, { entries: [], periodDisplay })
    }
    entriesByPeriod.get(period)!.entries.push(entry)
  }

  const paymentBlocks: PaymentBlock[] = []
  for (const [period, { entries: periodEntries, periodDisplay }] of entriesByPeriod) {
    paymentBlocks.push({
      period,
      periodDisplay,
      entries: periodEntries,
      totalEntries: sumAmount(periodEntries),
    })
  }

  return {
    invoices: invoices.sort((a, b) => b.period.localeCompare(a.period)),
    paymentBlocks: paymentBlocks.sort((a, b) => b.period.localeCompare(a.period)),
  }
}

/** Total gasto por cartao dentro de uma colecao ja filtrada por periodo. */
export function totalsByCard(
  transactions: Transaction[],
  cards: Array<{ name: string; color: string }>,
): Array<{ cardName: string; cardColor: string; total: number }> {
  return cards.map((card) => ({
    cardName: card.name,
    cardColor: card.color,
    total: sumAmount(transactions.filter((transaction) => transaction.cardName === card.name)),
  }))
}
