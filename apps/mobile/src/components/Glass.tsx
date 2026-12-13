import React from "react"
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native"
import { useTheme } from "@/theme/ThemeProvider"
import { radius } from "@/theme/tokens"

type Elevation = "flat" | "raised" | "floating"
type Variant = "default" | "strong" | "soft"

export interface GlassProps {
  children?: React.ReactNode
  style?: StyleProp<ViewStyle>
  contentStyle?: StyleProp<ViewStyle>
  corner?: keyof typeof radius
  variant?: Variant
  elevation?: Elevation
  accentColor?: string
  solid?: boolean
}

/** Superfície compartilhada por cartões, listas e formulários. */
export function Glass({
  children,
  style,
  contentStyle,
  corner = "lg",
  variant = "default",
  elevation = "raised",
  accentColor,
  solid = false,
}: GlassProps) {
  const theme = useTheme()
  const strong = solid || variant === "strong"
  const fill = strong ? theme.glass.fillStrong : variant === "soft" ? theme.glass.fillSoft : theme.glass.fill
  const borderColor = strong ? theme.glass.borderStrong : theme.glass.border

  return (
    <View
      style={[
        styles.container,
        { borderRadius: radius[corner], borderColor, backgroundColor: fill },
        elevation === "floating" && { boxShadow: `0px 12px 24px -12px ${theme.glass.shadow}` },
        style,
      ]}
    >
      {accentColor ? (
        <View
          pointerEvents="none"
          style={[
            styles.accent,
            { backgroundColor: accentColor, borderTopLeftRadius: radius[corner], borderTopRightRadius: radius[corner] },
          ]}
        />
      ) : null}
      <View style={contentStyle}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  accent: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
})
