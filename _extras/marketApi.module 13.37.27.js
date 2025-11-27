// marketApi.module.js – wspólny loader top100 z CoinGecko dla całej apki

const API_BASE = 'https://api.coingecko.com/api/v3';

export async function fetchTop100Markets() {
  const url = new URL(`${API_BASE}/coins/markets`);
  url.searchParams.set('vs_currency', 'usd');
  url.searchParams.set('order', 'market_cap_desc');
  url.searchParams.set('per_page', '100');
  url.searchParams.set('page', '1');
  url.searchParams.set('sparkline', 'false');
  // kluczowe: 24h, 7d, 30d w jednym strzale
  url.searchParams.set('price_change_percentage', '24h,7d,30d');

  const res = await fetch(url.toString());
  if (!res.ok) {
    console.error('fetchTop100Markets failed', res.status, res.statusText);
    throw new Error('fetchTop100Markets failed');
  }

  const data = await res.json();

  return data.map(c => ({
    id: c.id,
    name: c.name,
    symbol: (c.symbol || '').toUpperCase(),
    image: c.image, // przyda się w modalu
    price: c.current_price,
    cap: c.market_cap,
    volume: c.total_volume,
    // zmiany procentowe z API (in_currency = vs_currency)
    change24h: c.price_change_percentage_24h_in_currency,
    change7d: c.price_change_percentage_7d_in_currency,
    change30d: c.price_change_percentage_30d_in_currency
  }));
}
