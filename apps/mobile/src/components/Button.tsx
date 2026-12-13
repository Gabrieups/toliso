import { Ionicons } from "@expo/vector-icons"
import * as Haptics from "expo-haptics"
import React from "react"
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native"
import { Text } from "./Text"
import { useTheme } from "@/theme/ThemeProvider"
import { radius, spacing } from "@/theme/tokens"

type Variant = "primary" | "glass" | "ghost" | "danger"
type Size = "sm" | "md" | "lg"

export interface ButtonProps {
  label: string
  onPress?: () => void
  variant?: Variant
  size?: Size
  icon?: keyof typeof Ionicons.glyphMap
  iconPosition?: "left" | "right"
  loading?: boolean
  disabled?: boolean
  fullWidth?: boolean
  style?: StyleProp<ViewStyle>
}

const HEIGHTS: Record<Size, number> = { sm: 38, md: 48, lg: 56 }

/** Botão compartilhado por formulários e páginas. */
export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  iconPosition = "left",
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
}: ButtonProps) {
  const theme = useTheme()
  const isDisabled = disabled || loading

  const handlePress = () => {
    if (isDisabled) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined)
    onPress?.()
  }

  const contentColor =
    variant === "primary" || variant === "danger"
      ? theme.text.inverse
      : variant === "ghost"
        ? theme.text.secondary
        : theme.text.primary

  const content = (
    <View style={styles.content}>
      {loading ? (
        <ActivityIndicator size="small" color={contentColor} />
      ) : (
        <>
          {icon && iconPosition === "left" ? <Ionicons name={icon} size={18} color={contentColor} /> : null}
          <Text variant={size === "sm" ? "caption" : "bodyStrong"} style={[styles.label, { color: contentColor }]}>
            {label}
          </Text>
          {icon && iconPosition === "right" ? <Ionicons name={icon} size={18} color={contentColor} /> : null}
        </>
      )}
    </View>
  )

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={handlePress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: HEIGHTS[size],
          paddingHorizontal: size === "sm" ? spacing.lg : spacing.xl,
          paddingVertical: spacing.sm,
          opacity: isDisabled ? 0.5 : pressed ? 0.88 : 1,
        },
        fullWidth && styles.fullWidth,
        variant === "primary" && { backgroundColor: theme.accent.primary },
        variant === "danger" && { backgroundColor: theme.accent.danger },
        variant === "glass" && {
          backgroundColor: theme.glass.fillStrong,
          borderWidth: StyleSheet.hairlineWidth * 2,
          borderColor: theme.glass.borderStrong,
        },
        variant === "ghost" && { backgroundColor: "transparent" },
        style,
      ]}
    >
      {content}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  fullWidth: {
    alignSelf: "stretch",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  label: {
    flexShrink: 1,
    textAlign: "center",
  },
})
