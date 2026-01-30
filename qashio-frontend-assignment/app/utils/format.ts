export const formatMoney = (value: string, currency: string) => {
  const amount = Number(value);
  if (Number.isNaN(amount)) {
    return `${value} ${currency}`;
  }
  try {
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "code",
    });
    const parts = formatter.formatToParts(amount);
    const numberPart = parts
      .filter((part) => part.type !== "currency")
      .map((part) => part.value)
      .join("")
      .trim();
    const codePart =
      parts.find((part) => part.type === "currency")?.value ??
      currency.toUpperCase();
    return `${numberPart} ${codePart}`;
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
};
