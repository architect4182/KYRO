export function formatINR(amount: number, showDecimals = false): string {
  const abs = Math.abs(amount);
  const fixed = showDecimals ? abs.toFixed(2) : Math.round(abs).toString();
  const [integerPart, decimalPart] = fixed.split(".");

  const lastThree = integerPart.slice(-3);
  const otherDigits = integerPart.slice(0, -3);
  const grouped =
    otherDigits.length > 0
      ? `${otherDigits.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${lastThree}`
      : lastThree;

  return decimalPart !== undefined ? `₹${grouped}.${decimalPart}` : `₹${grouped}`;
}

export function formatCompactINR(amount: number): string {
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${lakhs.toFixed(1)}L`;
  }
  if (amount >= 1000) {
    const thousands = amount / 1000;
    const formatted = Number.isInteger(thousands)
      ? thousands.toString()
      : thousands.toFixed(1);
    return `₹${formatted}K`;
  }
  return formatINR(amount, false);
}

export function formatTransactionAmount(
  amount: number,
  incoming: boolean,
  showMinusSign = false,
): string {
  const formatted = formatINR(amount, false);
  if (incoming) return `+${formatted}`;
  return showMinusSign ? `-${formatted}` : formatted;
}
