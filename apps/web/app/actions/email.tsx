"use server"

import { getCurrentUser } from "./auth"
import { userService, transactionService, entryService } from "@/lib/dynamodb"
import { sendUserExpenseReport } from "@/lib/operations/reports"
import { OperationError } from "@/lib/operations/transactions"
import { getCurrentPeriod, sumAmount, type Entry, type Transaction } from "@toliso/core"

function calculateUserExpenses(userId: string, transactions: Transaction[], period: string) {
  const matches = transactions.filter((item) => item.userId === userId && item.period === period)
  return { totalExpenses: sumAmount(matches), transactionCount: matches.length }
}

function calculateUserPayments(userId: string, entries: Entry[], period: string) {
  return sumAmount(entries.filter((item) => item.userId === userId && item.period === period))
}

export async function getUsersExpensesAction(period?: string) {
  const currentUser = await getCurrentUser()

  if (!currentUser || currentUser.role !== "admin") {
    return { error: "Acesso negado" }
  }

  try {
    const users = await userService.getActiveUsers()
    const allTransactions = await transactionService.getAll()
    const allEntries = await entryService.getAll()
    const targetPeriod = period || getCurrentPeriod()

    const usersWithExpenses = users.map((user) => {
      const { totalExpenses } = calculateUserExpenses(user.id, allTransactions, targetPeriod)
      const totalPayments = calculateUserPayments(user.id, allEntries, targetPeriod)
      const balance = totalExpenses - totalPayments

      return {
        id: user.id,
        totalExpenses,
        totalPayments,
        balance,
      }
    })

    return { success: true, usersExpenses: usersWithExpenses }
  } catch (error) {
    console.error("Erro ao calcular gastos dos usuários:", error)
    return { error: "Erro ao calcular gastos" }
  }
}

export async function sendIndividualExpenseReportAction(userId: string, period?: string) {
  const currentUser = await getCurrentUser()

  if (!currentUser || currentUser.role !== "admin") {
    return { error: "Acesso negado. Apenas administradores podem enviar relatórios." }
  }

  try {
    const result = await sendUserExpenseReport(userId, period)
    return { success: true, message: result.message }
  } catch (error) {
    if (error instanceof OperationError) return { error: error.message }
    console.error("Erro ao enviar email:", error)
    return { error: "Erro ao enviar email" }
  }
}
