import * as Haptics from "expo-haptics"
import React from "react"
import { Pressable, StyleSheet, View } from "react-native"
import { Text } from "./Text"
import { useTheme } from "@/theme/ThemeProvider"
import { radius, spacing } from "@/theme/tokens"

export interface SegmentedOption<T extends string> {
  value: T
  label: string
  /** Contador opcional exibido ao lado do rótulo. */
  count?: number
}

export interface SegmentedProps<T extends string> {
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
}

/** Alternador de conteúdo da tela. */
export function Segmented<T extends string>({ options, value, onChange }: SegmentedProps<T>) {
  const theme = useTheme()

  return (
    <View style={[styles.track, { backgroundColor: theme.tint.neutral }]}>
      {options.map((option) => {
        const isActive = option.value === value

        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => {
              if (isActive) return
              Haptics.selectionAsync().catch(() => undefined)
              onChange(option.value)
            }}
            style={({ pressed }) => [
              styles.segment,
              pressed && { opacity: 0.75 },
              isActive && {
                backgroundColor: theme.glass.fillStrong,
                borderColor: theme.glass.borderStrong,
                borderWidth: StyleSheet.hairlineWidth * 2,
              },
            ]}
          >
            <Text variant="caption" tone={isActive ? "primary" : "secondary"} style={styles.label}>
              {option.label}
              {option.count !== undefined ? ` (${option.count})` : ""}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    padding: 4,
    borderRadius: radius.sm,
    gap: 4,
  },
  segment: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.sm,
    minHeight: 44,
    borderRadius: radius.sm - 3,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: "transparent",
  },
  label: {
    textAlign: "center",
  },
})
