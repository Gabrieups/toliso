import { Ionicons } from "@expo/vector-icons"
import { Redirect, Tabs } from "expo-router"
import React from "react"
import { StyleSheet, View, type ColorValue } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useAuth } from "@/state/auth"
import { useTheme } from "@/theme/ThemeProvider"
import { radius, spacing } from "@/theme/tokens"

export default function TabsLayout() {
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const { isAuthenticated, isAdmin } = useAuth()

  if (!isAuthenticated) {
    return <Redirect href="/login" />
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: "transparent" },
        tabBarActiveTintColor: theme.accent.primary,
        tabBarInactiveTintColor: theme.text.secondary,
        tabBarLabelStyle: styles.label,
        tabBarItemStyle: styles.item,
        tabBarStyle: [
          styles.bar,
          {
            bottom: insets.bottom + spacing.sm,
            borderColor: theme.glass.border,
            backgroundColor: theme.glass.fillStrong,
            shadowColor: theme.glass.shadow,
          },
        ],
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Início",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={focused ? "home" : "home-outline"} color={color} focused={focused} />
          ),
        }}
      />

      <Tabs.Screen
        name="invoices"
        options={{
          title: "Faturas",
          href: isAdmin ? undefined : null,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={focused ? "receipt" : "receipt-outline"} color={color} focused={focused} />
          ),
        }}
      />

      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Painel",
          href: isAdmin ? undefined : null,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={focused ? "stats-chart" : "stats-chart-outline"} color={color} focused={focused} />
          ),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: "Ajustes",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={focused ? "settings" : "settings-outline"} color={color} focused={focused} />
          ),
        }}
      />
    </Tabs>
  )
}

function TabIcon({ name, focused, color }: {
  name: keyof typeof Ionicons.glyphMap
  focused: boolean
  color: ColorValue
}) {
  const theme = useTheme()

  return (
    <View style={[styles.icon, focused && { backgroundColor: theme.tint.positive }]}>
      <Ionicons name={name} size={19} color={color} />
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    height: 64,
    paddingBottom: 0,
    paddingTop: 0,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderTopWidth: StyleSheet.hairlineWidth * 2,
    elevation: 6,
    shadowOpacity: 0.15,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
  },
  icon: {
    minWidth: 42,
    height: 27,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
  },
  item: {
    paddingVertical: spacing.sm,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 2,
  },
})
