import Decimal from 'decimal.js';

export const toDecimal = (value: string | number | Decimal | null | undefined) => {
  if (value === null || value === undefined) {
    return new Decimal(0);
  }
  return new Decimal(value);
};

export const formatDecimal = (value: Decimal, scale = 2) => value.toFixed(scale);
