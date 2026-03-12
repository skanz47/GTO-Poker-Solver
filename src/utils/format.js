/** Format a number as currency */
export function formatCurrency(amount) {
  if (amount == null) return '$0.00';
  const sign = amount >= 0 ? '' : '-';
  return `${sign}$${Math.abs(amount).toFixed(2)}`;
}

/** Format as signed currency with +/- */
export function formatSignedCurrency(amount) {
  if (amount == null) return '$0.00';
  const sign = amount >= 0 ? '+' : '-';
  return `${sign}$${Math.abs(amount).toFixed(2)}`;
}

/** Format a decimal as percentage */
export function formatPercent(value, decimals = 1) {
  if (value == null) return '0%';
  return `${(value * 100).toFixed(decimals)}%`;
}

/** Format pot odds ratio like "3.2:1" */
export function formatOdds(ratio) {
  if (ratio == null || !isFinite(ratio)) return '-';
  return `${ratio.toFixed(1)}:1`;
}
