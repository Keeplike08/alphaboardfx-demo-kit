/**
 * liveData.module.js
 * ------------------
 * Handles live/real-time data feeds for the dashboard.
 * Currently fetches watchlist prices from CoinGecko API.
 *
 * Public API:
 * - initLiveData(): Setup any initial live data configuration
 * - startLive(): Begin fetching live prices and schedule updates
 *
 * Buyers:
 * - Replace fetchSimplePrices() with your own real-time data source.
 * - Add WebSocket connections here for true real-time updates.
 * - The updateWatchlist() function updates DOM elements by ID (btc-price, eth-price, sol-price).
 */

const API_BASE = 'https://api.coingecko.com/api/v3';

// co ile sekund odświeżać live dane
const REFRESH_SECONDS = 60;

let lastFetchTs = 0;
let lastResult = null;
let inFlight = null;

async function fetchSimplePrices() {
  const now = Date.now();
  const ageSec = (now - lastFetchTs) / 1000;

  // jeśli mamy świeże dane < REFRESH_SECONDS, zwróć cache
  if (lastResult && ageSec < REFRESH_SECONDS) {
    return lastResult;
  }

  // jeśli już leci jeden request, podczep się pod niego
  if (inFlight) {
    return inFlight;
  }

  const url = new URL(API_BASE + '/simple/price');
  url.searchParams.set('ids', 'bitcoin,ethereum,solana');
  url.searchParams.set('vs_currencies', 'usd');
  url.searchParams.set('include_24hr_change', 'true');

  inFlight = (async () => {
    try {
      const res = await fetch(url.toString(), { headers: { accept: 'application/json' } });

      if (!res.ok) {
        console.error('simple/price error:', res.status, res.statusText);
        throw new Error('simple price failed');
      }

      const data = await res.json();
      lastFetchTs = Date.now();
      lastResult = data;
      return data;
    } catch (err) {
      console.error('fetchSimplePrices failed', err);
      // przy błędzie zostawiamy stare dane, żeby UI się nie wywalił
      return lastResult;
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}

function updateWatchlist(prices) {
  if (!prices) return;

  const btc = prices.bitcoin;
  const eth = prices.ethereum;
  const sol = prices.solana;

  const btcEl = document.getElementById('btc-price');
  const ethEl = document.getElementById('eth-price');
  const solEl = document.getElementById('sol-price');

  if (btc && btcEl) btcEl.textContent = '$' + btc.usd.toLocaleString();
  if (eth && ethEl) ethEl.textContent = '$' + eth.usd.toLocaleString();
  if (sol && solEl) solEl.textContent = '$' + sol.usd.toLocaleString();
}

function scheduleNextTick() {
  setTimeout(async () => {
    try {
      const data = await fetchSimplePrices();
      updateWatchlist(data);
    } finally {
      scheduleNextTick();
    }
  }, REFRESH_SECONDS * 1000);
}

/**
 * Initialize live data module.
 * Call this once on page load before startLive().
 */
export function initLiveData() {
  // Buyers: Add any initialization logic here
  // e.g., WebSocket connection setup, auth token refresh, etc.
}

/**
 * Start fetching live data and updating the UI.
 * Fetches immediately, then schedules periodic updates.
 */
export async function startLive() {
  try {
    const data = await fetchSimplePrices();
    updateWatchlist(data);
  } catch (err) {
    console.error('startLive error', err);
  }
  scheduleNextTick();
}
