import { useEffect, useState } from "react"
import { AccessibilityInfo } from "react-native"

export function useReducedMotion() {
  const [reduceMotion, setReduceMotion] = useState(true)

  useEffect(() => {
    let listening = true
    let preferenceChanged = false
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", (value) => {
      preferenceChanged = true
      setReduceMotion(value)
    })

    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (listening && !preferenceChanged) setReduceMotion(value)
      })
      .catch(() => undefined)

    return () => {
      listening = false
      subscription.remove()
    }
  }, [])

  return reduceMotion
}
