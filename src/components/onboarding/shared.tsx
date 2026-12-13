import type { ReactNode } from "react"
import { View } from "react-native"
import { T } from "@/components/ui"
import { spacing } from "@/theme"

/** Title and intro of an onboarding step. */
export function StepHeader({ title, text }: { title: string; text: string }) {
  return (
    <View style={{ marginBottom: spacing.xl }}>
      <T v="h1">{title}</T>
      <T v="muted" style={{ marginTop: spacing.sm }}>
        {text}
      </T>
    </View>
  )
}

/** A labelled group of controls inside a step. */
export function Field({
  title,
  hint,
  children,
}: {
  title: string
  hint?: string
  children: ReactNode
}) {
  return (
    <View style={{ marginBottom: spacing.xl }}>
      <T v="label" style={{ marginBottom: spacing.sm }}>
        {title}
      </T>
      {children}
      {hint !== undefined && (
        <T v="small" style={{ marginTop: spacing.sm }}>
          {hint}
        </T>
      )}
    </View>
  )
}
