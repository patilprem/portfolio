/** What each strategy makes or loses at each closing price. Sample numbers, only for the sketch. */
export const prices = Array.from({ length: 41 }, (_, i) => 80 + i);
const above = (price: number, strike: number) => Math.max(0, price - strike);

export const payoffs: Record<string, (price: number) => number> = {
  Call: (price) => above(price, 100) - 5,
  Spread: (price) => above(price, 95) - above(price, 110) - 6,
  Straddle: (price) => Math.abs(price - 100) - 9,
};

export const x = (price: number) => (price - 80) * 10;
export const y = (profit: number) => 130 - profit * 7.4;
export const path = (profit: (price: number) => number) =>
  prices.map((price, i) => `${i ? 'L' : 'M'}${x(price)} ${y(profit(price)).toFixed(1)}`).join('');
