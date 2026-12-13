import React from "react"
import { StyleSheet, View, type ViewStyle } from "react-native"
import { useTheme } from "@/theme/ThemeProvider"

export function ScreenBackground({ children, style }: { children?: React.ReactNode; style?: ViewStyle }) {
  const theme = useTheme()

  return <View style={[styles.root, { backgroundColor: theme.background }, style]}>{children}</View>
}

const styles = StyleSheet.create({
  root: { flex: 1 },
})
