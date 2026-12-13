export const signature = {
  ink: "#142F25",
  accent: "#DAEEA6",
  text: "#F3F8EF",
  muted: "#CBDECE",
  gradient: ["#142D24", "#1A3D2C", "#28543A"],
} as const

export interface ThemeTokens {
  mode: "light" | "dark"
  background: string
  glass: {
    fill: string
    fillStrong: string
    fillSoft: string
    border: string
    borderStrong: string
    shadow: string
  }
  text: {
    primary: string
    secondary: string
    muted: string
    inverse: string
  }
  accent: {
    primary: string
    primaryDark: string
    secondary: string
    danger: string
    warning: string
    info: string
    positive: string
    negative: string
  }
  tint: {
    positive: string
    negative: string
    neutral: string
    info: string
    warning: string
  }
  blur: { modal: number }
  blurTint: "light" | "dark"
  statusBar: "light" | "dark"
}

const dark: ThemeTokens = {
  mode: "dark",
  background: "#111713",
  glass: {
    fill: "#1B231E",
    fillStrong: "#212B24",
    fillSoft: "#1B231E",
    border: "#343F36",
    borderStrong: "#4B5A4D",
    shadow: "#020503",
  },
  text: {
    primary: "#F0F3E9",
    secondary: "#BBC7B9",
    muted: "#A0AEA0",
    inverse: "#13271C",
  },
  accent: {
    primary: "#C2E38E",
    primaryDark: "#A8D174",
    secondary: "#88C49C",
    danger: "#FDAA99",
    warning: "#F0C779",
    info: "#98C7E8",
    positive: "#C2E38E",
    negative: "#FDAA99",
  },
  tint: {
    positive: "rgba(194, 227, 142, 0.13)",
    negative: "rgba(253, 170, 153, 0.12)",
    neutral: "#29342C",
    info: "rgba(152, 199, 232, 0.14)",
    warning: "rgba(240, 199, 121, 0.14)",
  },
  blur: { modal: 36 },
  blurTint: "dark",
  statusBar: "light",
}

const light: ThemeTokens = {
  mode: "light",
  background: "#F5F6F0",
  glass: {
    fill: "#FCFCF9",
    fillStrong: "#FFFFFB",
    fillSoft: "#FCFCF9",
    border: "#D8DED2",
    borderStrong: "#BCC8B9",
    shadow: "#152D20",
  },
  text: {
    primary: "#192A21",
    secondary: "#48574C",
    muted: "#5B685D",
    inverse: "#FAFFF4",
  },
  accent: {
    primary: "#1E5C3F",
    primaryDark: "#164730",
    secondary: "#367953",
    danger: "#9E3D31",
    warning: "#785516",
    info: "#245D82",
    positive: "#1E5C3F",
    negative: "#9E3D31",
  },
  tint: {
    positive: "#E5EEDC",
    negative: "#F8E8E2",
    neutral: "#EBEDE5",
    info: "#E5EEF6",
    warning: "#F7EEDB",
  },
  blur: { modal: 24 },
  blurTint: "light",
  statusBar: "dark",
}

export const themes = { light, dark } as const

/** Escala de espaçamento em múltiplos de 4. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 40,
} as const

export const radius = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 32,
  pill: 999,
} as const

export const typography = {
  display: { fontSize: 34, lineHeight: 39, fontWeight: "700" as const, letterSpacing: -1.4 },
  title: { fontSize: 30, lineHeight: 35, fontWeight: "700" as const, letterSpacing: -1.1 },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: "600" as const, letterSpacing: -0.2 },
  body: { fontSize: 15, lineHeight: 21, fontWeight: "500" as const },
  bodyStrong: { fontSize: 15, lineHeight: 21, fontWeight: "600" as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: "500" as const },
  micro: { fontSize: 11, lineHeight: 15, fontWeight: "600" as const, letterSpacing: 0.4 },
  /** Valores monetários usam tabular para não "dançar" ao atualizar. */
  amount: { fontSize: 28, lineHeight: 34, fontWeight: "700" as const, letterSpacing: -0.8 },
  amountSmall: { fontSize: 17, lineHeight: 22, fontWeight: "700" as const, letterSpacing: -0.3 },
} as const

/** Cores padrão de cartão, iguais às oferecidas na web. */
export const CARD_COLORS = [
  "#2ECC71",
  "#1ABC9C",
  "#3498DB",
  "#9B59B6",
  "#E67E22",
  "#E74C3C",
  "#34495E",
  "#F1C40F",
] as const
