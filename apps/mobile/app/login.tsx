import { Ionicons } from "@expo/vector-icons"
import { Redirect } from "expo-router"
import React, { useState } from "react"
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { ApiError } from "@/api/client"
import { Button } from "@/components/Button"
import { Field } from "@/components/Field"
import { Glass } from "@/components/Glass"
import { SignaturePanel } from "@/components/SignaturePanel"
import { Text } from "@/components/Text"
import { useAuth } from "@/state/auth"
import { useTheme, useThemeControls } from "@/theme/ThemeProvider"
import { radius, signature, spacing } from "@/theme/tokens"

/** Tela de acesso. Mesmas credenciais e regras da plataforma web. */
export default function LoginScreen() {
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const { login, isAuthenticated } = useAuth()
  const { toggle, preference } = useThemeControls()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setLoading] = useState(false)

  if (isAuthenticated) {
    return <Redirect href="/(tabs)/home" />
  }

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      setError("Informe e-mail e senha para continuar")
      return
    }

    setLoading(true)
    setError(null)

    try {
      await login(email.trim(), password)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Não foi possível entrar. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.xxl }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <SignaturePanel style={styles.brand}>
          <View style={styles.topBar}>
            <View style={styles.brandRow}>
              <View style={styles.logoMark}>
                <Ionicons name="card-outline" size={19} color={signature.ink} />
              </View>
              <Text variant="heading" style={styles.brandName}>To Liso</Text>
            </View>
            <Pressable
              onPress={toggle}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel="Alternar tema"
              style={({ pressed }) => [styles.themeButton, pressed && { opacity: 0.65 }]}
            >
              <Ionicons
                name={preference === "light" ? "moon-outline" : "sunny-outline"}
                size={18}
                color={signature.text}
              />
            </Pressable>
          </View>
          <Text variant="display" style={{ color: signature.text }}>
            Controle seus gastos no <Text variant="display" style={{ color: signature.accent }}>cartão.</Text>
          </Text>
          <Text variant="caption" style={styles.tagline}>
            Divida despesas e acompanhe seus pagamentos em um só lugar.
          </Text>
        </SignaturePanel>

        <Glass corner="lg" elevation="flat" contentStyle={styles.card}>
          <Text variant="title" accessibilityRole="header">Entrar</Text>

          {error ? (
            <View style={[styles.errorBox, { backgroundColor: theme.tint.negative, borderColor: `${theme.accent.danger}55` }]}>
              <Ionicons name="alert-circle-outline" size={18} color={theme.accent.danger} />
              <Text variant="caption" style={[styles.errorText, { color: theme.accent.danger }]}>
                {error}
              </Text>
            </View>
          ) : null}

          <Field
            label="E-mail"
            icon="mail-outline"
            placeholder="voce@email.com"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboard="email-address"
            editable={!isLoading}
            returnKeyType="next"
          />

          <Field
            label="Senha"
            icon="lock-closed-outline"
            placeholder="Sua senha"
            value={password}
            onChangeText={setPassword}
            secure
            autoCapitalize="none"
            autoComplete="password"
            editable={!isLoading}
            returnKeyType="go"
            onSubmitEditing={handleSubmit}
          />

          <Button label="Entrar" icon="arrow-forward" iconPosition="right" onPress={handleSubmit} loading={isLoading} fullWidth />

          <Text variant="micro" tone="muted" style={styles.footnote}>
            Não tem conta? Peça acesso ao administrador.
          </Text>
        </Glass>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    width: "100%",
    maxWidth: 530,
    alignSelf: "center",
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  themeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: "rgba(243,248,239,0.32)",
    backgroundColor: "rgba(0,0,0,0.11)",
  },
  brand: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  logoMark: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.sm,
    backgroundColor: signature.accent,
  },
  brandName: {
    color: signature.text,
    fontWeight: "700",
  },
  tagline: {
    color: signature.muted,
    maxWidth: 265,
  },
  card: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  errorText: {
    flex: 1,
  },
  footnote: {
    textAlign: "center",
  },
})
