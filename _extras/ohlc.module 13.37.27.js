// ohlc.module.js – pobieranie i cache świec z CoinGecko (OHLC)
const API_BASE = 'https://api.coingecko.com/api/v3';

// cache: { key: { ts, data } }, key = `${id}_${days}`
const OHLC_CACHE = {};
const CACHE_TTL_MS = 60_000; // 60s na demo

function makeKey(id, days) {
  return `${id}_${days}`;
}

export async function fetchOHLC(coinId, days = 1) {
  if (!coinId) return [];

  const key = makeKey(coinId, days);
  const now = Date.now();
  const cached = OHLC_CACHE[key];

  if (cached && now - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }

  const url = new URL(`${API_BASE}/coins/${coinId}/ohlc`);
  url.searchParams.set('vs_currency', 'usd');
  url.searchParams.set('days', String(days));

  try {
    const res = await fetch(url.toString(), { headers: { accept: 'application/json' } });
    if (!res.ok) {
      console.error('fetchOHLC error', res.status, res.statusText);
      return cached ? cached.data : [];
    }

    // CoinGecko OHLC: [timestamp, open, high, low, close] [web:1043]
    const raw = await res.json();

    const mapped = raw.map(row => ({
      x: row[0],
      o: row[1],
      h: row[2],
      l: row[3],
      c: row[4]
    }));

    OHLC_CACHE[key] = { ts: now, data: mapped };
    return mapped;
  } catch (err) {
    console.error('fetchOHLC failed', err);
    return cached ? cached.data : [];
  }
}

