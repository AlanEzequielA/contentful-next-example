export interface Money {
  amount: number;
  currency: string;
}

export const createMoney = (amount: number, currency: string = 'USD'): Money => {
  if (amount < 0) {
    throw new Error('Money amount cannot be negative');
  }
  return { amount, currency };
};

export const formatMoney = (money: Money): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: money.currency,
  }).format(money.amount);
};
