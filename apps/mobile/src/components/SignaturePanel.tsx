import { LinearGradient } from "expo-linear-gradient"
import React from "react"
import { StyleSheet, View, type ViewStyle } from "react-native"
import { radius, signature } from "@/theme/tokens"

export function SignaturePanel({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <LinearGradient colors={signature.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.panel, style]}>
      <View pointerEvents="none" style={styles.pattern}>
        {[72, 106, 140, 174, 208, 242, 276, 310].map((size) => (
          <View
            key={size}
            style={[styles.ring, { width: size, height: size, borderRadius: size / 2, right: 44 - size / 2, bottom: 32 - size / 2 }]}
          />
        ))}
      </View>
      {children}
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  pattern: {
    ...StyleSheet.absoluteFill,
    opacity: 0.75,
  },
  ring: {
    position: "absolute",
    borderColor: "rgba(224, 246, 186, 0.24)",
    borderWidth: 1,
  },
})
