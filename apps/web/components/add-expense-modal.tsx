"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Users, X, CreditCard, Calendar, DollarSign, Repeat } from "lucide-react"
import { createTransactionAction, getActiveUsersAction } from "@/app/actions/transactions"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useAlertModal } from "@/hooks/use-alert-modal"
import { DatePicker } from "@/components/ui/date-picker"

interface AddExpenseModalProps {
  initialPeriod: string
  isOpen: boolean
  onClose: () => void
  onAddExpense: () => void
  cards: string[]
}

interface User {
  id: string
  name: string
  email: string
  role?: string
}

interface UserShare {
  userId: string
  userName: string
  amount: string
}

type DivisionType = "equal" | "custom"

export function AddExpenseModal({ initialPeriod, isOpen, onClose, onAddExpense, cards }: AddExpenseModalProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null)
  const period = selectedPeriod ?? initialPeriod
  useEffect(() => {
    if (!isOpen) setSelectedPeriod(null)
  }, [isOpen])
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    amount: "",
    card: "",
    installments: 1,
    isShared: false,
    isRecurring: false,
    customDate: "",
  })
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const [divisionType, setDivisionType] = useState<DivisionType>("equal")
  const [userShares, setUserShares] = useState<UserShare[]>([])
  const [availableUsers, setAvailableUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const alertModal = useAlertModal()
  const [targetUserId, setTargetUserId] = useState<string>("")
  const [isAdmin, setIsAdmin] = useState(false)
  // Lido do localStorage apenas em efeito: durante a renderização no servidor
  // o objeto não existe.
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      loadUsers()
      setIsAdmin(localStorage.getItem("userRole") === "admin")
      setCurrentUserEmail(localStorage.getItem("userEmail"))
    }
  }, [isOpen])

  useEffect(() => {
    if (formData.isShared && selectedUsers.length > 0) {
      // O servidor identifica a fatia do "dono" da despesa pelo e-mail dele.
      // Quando um admin lança em nome de outra pessoa, o dono é o usuário
      // escolhido — usar o e-mail do admin aqui zerava a parte principal.
      const targetUser = availableUsers.find((u) => u.id === targetUserId)
      const ownerEmail = targetUser?.email ?? currentUserEmail
      const ownerName = targetUser?.name ?? localStorage.getItem("userName") ?? "Você"

      const allUserIds = [ownerEmail!, ...selectedUsers]
      const allUserNames = [
        ownerName,
        ...availableUsers.filter((u) => selectedUsers.includes(u.id)).map((u) => u.name),
      ]

      if (divisionType === "equal") {
        const totalAmount = Number.parseFloat(formData.amount.replace(",", ".")) || 0
        const amountPerUser = totalAmount / allUserIds.length

        setUserShares(
          allUserIds.map((userId, index) => ({
            userId,
            userName: allUserNames[index],
            amount: amountPerUser.toFixed(2),
          })),
        )
      } else if (userShares.length === 0 || userShares.length !== allUserIds.length) {
        setUserShares(
          allUserIds.map((userId, index) => ({
            userId,
            userName: allUserNames[index],
            amount: "0.00",
          })),
        )
      }
    } else {
      setUserShares([])
    }
  }, [formData.isShared, selectedUsers, divisionType, formData.amount, availableUsers, targetUserId, currentUserEmail])

  const loadUsers = async () => {
    try {
      const result = await getActiveUsersAction()
      if (result.success && result.users) {
        setAvailableUsers(result.users)
      }
    } catch (error) {
      console.error("Erro ao carregar usuários:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.title || !formData.amount || !formData.card) {
      return
    }

    if (formData.isShared && selectedUsers.length === 0) {
      alertModal.open({
        variant: "error",
        message: "Selecione pelo menos um usuário para compartilhar a despesa",
      })
      return
    }

    if (formData.isShared && divisionType === "custom") {
      const totalShares = userShares.reduce((sum, t) => sum + Number(t.amount), 0)
      const totalAmount = Number.parseFloat(formData.amount.replace(",", "."))

      if (Math.abs(totalShares - totalAmount) > 0.01) {
        alertModal.open({
          variant: "error",
          message: `A soma dos valores individuais (R$ ${totalShares.toFixed(2)}) não corresponde ao valor total (R$ ${totalAmount.toFixed(2)})`,
        })
        return
      }
    }

    setIsLoading(true)

    const formDataObj = new FormData()
    formDataObj.set("period", period)
    formDataObj.append("title", formData.title)
    formDataObj.append("description", formData.description)
    formDataObj.append("amount", formData.amount)
    formDataObj.append("card", formData.card)
    formDataObj.append("installments", formData.installments.toString())
    formDataObj.append("isShared", formData.isShared.toString())
    formDataObj.append("isRecurring", formData.isRecurring.toString())
    formDataObj.append("divisionType", divisionType)

    if (isAdmin && targetUserId) {
      formDataObj.append("targetUserId", targetUserId)
    }
    if (formData.customDate) {
      formDataObj.append("customDate", formData.customDate)
    }

    if (formData.isShared) {
      if (divisionType === "equal") {
        formDataObj.append("sharedUserIds", JSON.stringify(selectedUsers))
      } else {
        formDataObj.append("customShares", JSON.stringify(userShares))
      }
    }

    try {
      const result = await createTransactionAction(formDataObj)
      if (result.success) {
        resetForm()
        onAddExpense()
        onClose()
        if (result.message) {
          alertModal.open({
            variant: "success",
            message: result.message,
          })
        }
      } else {
        alertModal.open({
          variant: "error",
          message: result.error || "Erro ao criar transação",
        })
      }
    } catch (error) {
      console.error("Erro ao criar transação:", error)
      alertModal.open({
        variant: "error",
        message: "Erro ao criar transação",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      amount: "",
      card: "",
      installments: 1,
      isShared: false,
      isRecurring: false,
      customDate: "",
    })
    setSelectedUsers([])
    setUserShares([])
    setDivisionType("equal")
    setTargetUserId("")
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers((prev) => (prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]))
  }

  const removeUser = (userId: string) => {
    setSelectedUsers((prev) => prev.filter((id) => id !== userId))
  }

  const updateUserShare = (userId: string, amount: string) => {
    setUserShares((prev) => prev.map((share) => (share.userId === userId ? { ...share, amount } : share)))
  }

  const getSelectedUserNames = () => {
    return availableUsers.filter((user) => selectedUsers.includes(user.id)).map((user) => user.name)
  }

  // O dono da despesa já entra na divisão automaticamente; oferecê-lo também na
  // lista de convidados faria a mesma pessoa contar duas vezes.
  const ownerId = isAdmin && targetUserId && targetUserId !== "self" ? targetUserId : null
  const shareableUsers = availableUsers.filter((user) =>
    ownerId ? user.id !== ownerId : user.email !== currentUserEmail,
  )

  const calculateEqualShare = () => {
    if (!formData.amount || !formData.isShared) return null
    const totalUsers = selectedUsers.length + 1
    const amount = Number.parseFloat(formData.amount.replace(",", "."))
    if (isNaN(amount) || totalUsers === 0) return null
    return (amount / totalUsers).toFixed(2)
  }

  const calculateCustomTotal = () => {
    return userShares.reduce((sum, t) => sum + Number(t.amount), 0).toFixed(2)
  }

  const calculateInstallmentAmount = () => {
    if (!formData.amount) return null
    const amount = Number.parseFloat(formData.amount.replace(",", "."))
    if (isNaN(amount)) return null
    return (amount / formData.installments).toFixed(2)
  }

  const getTotalUsers = () => selectedUsers.length + 1

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Adicionar Nova Despesa
          </DialogTitle>
          <DialogDescription>Preencha os dados da sua nova despesa no cartão de crédito.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="expense-period">Período</Label>
            <Input id="expense-period" type="month" required value={period} onChange={(event) => setSelectedPeriod(event.target.value)} />
          </div>
          <div className="grid gap-4 py-4">
            {isAdmin && (
              <div className="space-y-2">
                <Label htmlFor="targetUser">Adicionar despesa para</Label>
                <Select value={targetUserId} onValueChange={setTargetUserId} disabled={isLoading}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o usuário (ou deixe em branco para você mesmo)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="self">Você mesmo</SelectItem>
                    {availableUsers.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                placeholder="Ex: Almoço no restaurante"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                placeholder="Detalhes adicionais sobre a despesa (opcional)"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Valor Total *</Label>
              <Input
                id="amount"
                type="text"
                placeholder="0,00"
                value={formData.amount}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^0-9.,]/g, "")
                  setFormData({ ...formData, amount: value })
                }}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="card">Cartão Usado *</Label>
              <Select
                value={formData.card}
                onValueChange={(value) => setFormData({ ...formData, card: value })}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o cartão" />
                </SelectTrigger>
                <SelectContent>
                  {cards.map((card) => (
                    <SelectItem key={card} value={card}>
                      {card}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customDate" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Data da despesa
              </Label>
              <DatePicker
                id="customDate"
                value={formData.customDate}
                onChange={(customDate) => setFormData({ ...formData, customDate })}
                placeholder="Hoje"
                disabled={isLoading}
                clearable
                aria-describedby="customDate-hint"
              />
              <p id="customDate-hint" className="text-xs text-muted-foreground">
                Deixe em branco para usar a data de hoje. Use para lançar despesas retroativas ou futuras.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="installments" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Número de Parcelas
              </Label>
              <Select
                value={formData.installments.toString()}
                onValueChange={(value) => setFormData({ ...formData, installments: Number.parseInt(value) })}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 60 }, (_, i) => i + 1).map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num}x {num === 1 ? "(À vista)" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {calculateInstallmentAmount() && formData.installments > 1 && (
                <p className="text-xs text-blue-600">R$ {calculateInstallmentAmount()} por parcela</p>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isRecurring"
                  checked={formData.isRecurring}
                  onCheckedChange={(checked) => setFormData({ ...formData, isRecurring: checked as boolean })}
                  disabled={isLoading}
                />
                <Label htmlFor="isRecurring" className="flex items-center gap-2">
                  <Repeat className="h-4 w-4" />
                  Despesa constante (mensal)
                </Label>
              </div>
              {formData.isRecurring && (
                <div className="text-xs text-gray-600 dark:text-gray-400 bg-blue-50 dark:bg-blue-950 p-2 rounded">
                  Esta despesa será adicionada automaticamente todos os meses.
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isShared"
                  checked={formData.isShared}
                  onCheckedChange={(checked) => {
                    setFormData({ ...formData, isShared: checked as boolean })
                    if (!checked) {
                      setSelectedUsers([])
                      setUserShares([])
                    }
                  }}
                  disabled={isLoading}
                />
                <Label htmlFor="isShared" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Dividir entre usuários
                </Label>
              </div>

              {formData.isShared && (
                <div className="space-y-3">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Selecione os usuários para dividir esta despesa:
                  </div>

                  {selectedUsers.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {getSelectedUserNames().map((userName, index) => (
                        <Badge key={index} variant="secondary" className="flex items-center gap-1">
                          {userName}
                          <X
                            className="h-3 w-3 cursor-pointer hover:text-red-500"
                            onClick={() => removeUser(selectedUsers[index])}
                          />
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="max-h-32 overflow-y-auto border rounded-md p-2 space-y-2">
                    {shareableUsers.length === 0 ? (
                      <p className="text-sm text-gray-500">Nenhum outro usuário disponível</p>
                    ) : (
                      shareableUsers.map((user) => (
                        <div key={user.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`user-${user.id}`}
                            checked={selectedUsers.includes(user.id)}
                            onCheckedChange={() => toggleUserSelection(user.id)}
                            disabled={isLoading}
                          />
                          <Label htmlFor={`user-${user.id}`} className="text-sm cursor-pointer">
                            {user.name}
                          </Label>
                        </div>
                      ))
                    )}
                  </div>

                  {selectedUsers.length > 0 && (
                    <>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4" />
                          Tipo de Divisão
                        </Label>
                        <RadioGroup
                          value={divisionType}
                          onValueChange={(value) => setDivisionType(value as DivisionType)}
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="equal" id="equal" />
                            <Label htmlFor="equal" className="cursor-pointer">
                              Dividir igualmente
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="custom" id="custom" />
                            <Label htmlFor="custom" className="cursor-pointer">
                              Valores personalizados
                            </Label>
                          </div>
                        </RadioGroup>
                      </div>

                      {divisionType === "equal" && (
                        <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-2 rounded">
                          A despesa será dividida igualmente entre você e {selectedUsers.length} usuário
                          {selectedUsers.length > 1 ? "s" : ""} selecionado{selectedUsers.length > 1 ? "s" : ""}. Cada
                          um pagará R$ {calculateEqualShare()}.
                        </div>
                      )}

                      {divisionType === "custom" && (
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Valores por usuário:</Label>
                          <div className="border rounded-md p-3 space-y-2 bg-gray-50 dark:bg-gray-800">
                            {userShares.map((share, index) => (
                              <div key={share.userId} className="flex items-center gap-2">
                                <Label className="text-sm w-32 truncate">{share.userName}:</Label>
                                <div className="flex items-center gap-1 flex-1">
                                  <span className="text-sm">R$</span>
                                  <Input
                                    type="text"
                                    value={share.amount}
                                    onChange={(e) => {
                                      const value = e.target.value.replace(/[^0-9.,]/g, "")
                                      updateUserShare(share.userId, value)
                                    }}
                                    placeholder="0.00"
                                    className="h-8"
                                    disabled={isLoading}
                                  />
                                </div>
                              </div>
                            ))}
                            <div className="pt-2 border-t flex items-center justify-between text-sm">
                              <span className="font-medium">Total:</span>
                              <span
                                className={
                                  Math.abs(
                                    Number.parseFloat(calculateCustomTotal()) -
                                      Number.parseFloat(formData.amount.replace(",", ".")),
                                  ) > 0.01
                                    ? "text-red-600 font-medium"
                                    : "text-green-600 font-medium"
                                }
                              >
                                R$ {calculateCustomTotal()}
                              </span>
                            </div>
                            {Math.abs(
                              Number.parseFloat(calculateCustomTotal()) -
                                Number.parseFloat(formData.amount.replace(",", ".")),
                            ) > 0.01 && (
                              <p className="text-xs text-red-600">
                                ⚠️ A soma deve ser igual ao valor total (R$ {formData.amount})
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
              Cancelar
            </Button>
            <Button
              type="submit"
             
              disabled={isLoading}
            >
              {isLoading ? "Adicionando..." : "Adicionar Despesa"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
