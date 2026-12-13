import { formatCurrency } from "@toliso/core"
import React from "react"
import { StyleSheet, View } from "react-native"
import { SignaturePanel } from "./SignaturePanel"
import { Text } from "./Text"
import { radius, signature, spacing } from "@/theme/tokens"

interface BalancePanelProps {
  period: string
  label: string
  value: number
  caption?: string
}

export function BalancePanel({ period, label, value, caption }: BalancePanelProps) {
  return (
    <SignaturePanel style={styles.balance}>
      <View style={styles.cycle}>
        <View style={styles.cycleDot} />
        <Text variant="micro" style={styles.cycleText}>{period}</Text>
      </View>
      <View>
        <Text variant="caption" accessibilityRole="header" style={styles.label}>{label}</Text>
        <Text
          variant="display"
          tabular
          style={styles.amount}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.55}
        >
          {formatCurrency(value)}
        </Text>
        {caption ? <Text variant="caption" style={styles.label}>{caption}</Text> : null}
      </View>
    </SignaturePanel>
  )
}

const styles = StyleSheet.create({
  balance: {
    padding: spacing.xl,
    gap: spacing.lg,
    minHeight: 156,
    justifyContent: "space-between",
  },
  cycle: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    maxWidth: "100%",
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(243, 248, 239, 0.35)",
    borderRadius: radius.pill,
    backgroundColor: "rgba(0, 0, 0, 0.12)",
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
  cycleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: signature.accent,
  },
  cycleText: {
    color: signature.text,
    flexShrink: 1,
  },
  label: {
    color: signature.muted,
  },
  amount: {
    color: signature.text,
    fontSize: 43,
    lineHeight: 49,
    letterSpacing: -2,
  },
})
