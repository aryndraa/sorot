/**
 * Formats an IDR amount in full Indonesian Rupiah notation (e.g. "Rp 1.250.000.000").
 */
export function formatCurrencyFull(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

/**
 * Formats an IDR amount in compact Indonesian notation for cards (e.g. "Rp 12,4 M", "Rp 850 Jt").
 */
export function formatCurrencyCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";

  if (abs >= 1_000_000_000_000) {
    const value = (abs / 1_000_000_000_000).toLocaleString("id-ID", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 2,
    });
    return `${sign}Rp ${value} T`;
  }

  if (abs >= 1_000_000_000) {
    const value = (abs / 1_000_000_000).toLocaleString("id-ID", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    return `${sign}Rp ${value} M`;
  }

  if (abs >= 1_000_000) {
    const value = (abs / 1_000_000).toLocaleString("id-ID", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    });
    return `${sign}Rp ${value} Jt`;
  }

  return `${sign}Rp ${Math.round(abs).toLocaleString("id-ID")}`;
}

/**
 * Formats a percentage with Indonesian decimal comma (e.g. "64,2%").
 */
export function formatPercentage(value: number, fractionDigits = 1): string {
  return `${value.toLocaleString("id-ID", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}%`;
}
