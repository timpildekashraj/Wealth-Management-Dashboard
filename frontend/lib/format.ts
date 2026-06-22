export const inr = (n: number | null | undefined, dp = 0) =>
  n == null
    ? "—"
    : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: dp }).format(n)

export const pct = (n: number | null | undefined, dp = 2) =>
  n == null ? "—" : `${n >= 0 ? "+" : ""}${n.toFixed(dp)}%`

export const gainPct = (gain: number, invested: number) => (invested ? (gain / invested) * 100 : 0)
