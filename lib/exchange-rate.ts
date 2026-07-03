// Server-side only. Fetches the live NGN price of 1 USDC from CoinGecko.
// USDC is always ≈ $1 USD, so NGN/USDC ≈ the NGN/USD rate.

const COINGECKO_URL =
  'https://api.coingecko.com/api/v3/simple/price?ids=usd-coin&vs_currencies=ngn';

export type ExchangeRate = {
  ngnPerUsdc: number;  // e.g. 1650 → 1 USDC costs ₦1,650
  fetchedAt:  number;  // Unix ms timestamp
};

// In-process cache — avoids hammering CoinGecko on every page load
let cached: ExchangeRate | null = null;
let lastFetch = 0;
const CACHE_MS = 60_000; // 1 minute

export async function getNgnUsdcRate(): Promise<ExchangeRate> {
  const now = Date.now();
  if (cached && now - lastFetch < CACHE_MS) return cached;

  const res = await fetch(COINGECKO_URL, {
    headers: { Accept: 'application/json' },
    // Next.js cache: revalidate every 60 seconds at the HTTP layer too
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    // Return stale cache rather than crashing if CoinGecko is down
    if (cached) return cached;
    throw new Error(`CoinGecko returned ${res.status}`);
  }

  const data = await res.json();
  const ngnPerUsdc: number = data?.['usd-coin']?.ngn;
  if (!ngnPerUsdc || typeof ngnPerUsdc !== 'number') {
    if (cached) return cached;
    throw new Error('Unexpected CoinGecko response shape');
  }

  cached = { ngnPerUsdc, fetchedAt: now };
  lastFetch = now;
  return cached;
}

/** Convert a Naira amount to USDC (decimal) using the live rate. */
export function ngnToUsdc(ngnAmount: number, rate: ExchangeRate): number {
  return ngnAmount / rate.ngnPerUsdc;
}

/** Convert USDC (decimal) to USDC on-chain units (6 decimal places). */
export function usdcToUnits(usdc: number): bigint {
  return BigInt(Math.round(usdc * 1_000_000));
}

/** Convert on-chain USDC units back to a display string. */
export function unitsToUsdc(units: bigint | number): string {
  return (Number(units) / 1_000_000).toFixed(2);
}

/** Format Naira for display, e.g. 150000 → "₦150,000" */
export function formatNgn(amount: number): string {
  return `₦${amount.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}
