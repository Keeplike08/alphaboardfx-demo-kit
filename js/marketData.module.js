/**
 * marketData.module.js
 * --------------------
 * Controls the Market section AND Dashboard section market-related widgets.
 *
 * Market Section:
 * - Market KPIs (Market Cap, Volume, BTC Dominance, Active Assets)
 * - Top Gainers / Losers lists (24h/7d/30d timeframe toggle)
 * - Trending / Most Visited lists
 * - Sparkline charts for each asset
 *
 * Dashboard Section:
 * - Dashboard KPIs (Total Value, 24h Change, Total Profit, Assets)
 * - Session Overview metrics (Today P/L, Realized/Unrealized P/L, Win rate, Open positions)
 * - Recent Activity table
 * - Watchlist (populated by liveData.module.js, with fallback here)
 *
 * Public API:
 * - initMarket(): Initializes and renders all Market + Dashboard sections with mock data
 *
 * Buyers - How to plug in real API data:
 * 1. Replace MOCK_COINS array (lines ~42-96) with data from your API.
 *    Required shape: { id, name, symbol, price, change24h, change7d, change30d, marketCap, volume24h, segment }
 *
 * 2. Implement loadTop100FromApi() (line ~117) to fetch real market data:
 *    - Should return array of coins matching MOCK_COINS shape
 *    - Currently returns null (uses mock data)
 *
 * 3. Update renderDashboardKpis() (line ~399) to use real portfolio totals
 *
 * 4. Update renderSessionOverview() (line ~421) to use real session data
 *
 * 5. Update renderRecentActivity() (line ~443) to use real activity feed
 *
 * 6. Sparklines are generated deterministically (generateSparkline function).
 *    To use real historical data, modify initSparklines() to fetch OHLC/candle data
 *    and replace the spark24h/spark7d/spark30d arrays in each coin object.
 *
 * State Management:
 * - Mock data is stored in MOCK_COINS array and MOCK_SERIES object
 * - Current timeframe is tracked in `currentTF` variable ('24h' | '7d' | '30d')
 * - Active market data is stored in window.marketBase for sparkline generation
 */

// marketData.module.js – top gainers/losers/trending z pełnego top100 CoinGecko + 24H/7D/30D

// Deterministic sparkline generator - uses seed for consistency
function generateSparkline(price, changePct, length, seed = 0) {
  const data = [];
  const base = price;
  const variation = Math.abs(price * changePct / 100) * 0.3; // 30% of change as variation
  let current = base;
  
  for (let i = 0; i < length; i++) {
    // Deterministic pseudo-random using seed + index
    const pseudoRand = Math.sin((seed + i) * 12.9898) * 43758.5453;
    const normalized = (pseudoRand % 1000) / 1000;
    const drift = (normalized - 0.5) * variation * 2;
    current = Math.max(base * 0.7, Math.min(base * 1.3, current + drift));
    data.push(+current.toFixed(4));
  }
  return data;
}

// MOCK_COINS array with realistic data and sparklines
const MOCK_COINS = [
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC', price: 43892.50, change24h: 3.8, change7d: 12.4, change30d: 28.5, marketCap: 860000000000, volume24h: 24500000000, segment: 'L1' },
  { id: 'ethereum', name: 'Ethereum', symbol: 'ETH', price: 2934.20, change24h: 2.1, change7d: 8.7, change30d: 19.3, marketCap: 352000000000, volume24h: 12800000000, segment: 'L1' },
  { id: 'solana', name: 'Solana', symbol: 'SOL', price: 101.23, change24h: -3.2, change7d: 18.9, change30d: 42.1, marketCap: 45000000000, volume24h: 2800000000, segment: 'L1' },
  { id: 'cardano', name: 'Cardano', symbol: 'ADA', price: 0.48, change24h: -2.1, change7d: 9.1, change30d: 22.4, marketCap: 17000000000, volume24h: 420000000, segment: 'L1' },
  { id: 'avalanche-2', name: 'Avalanche', symbol: 'AVAX', price: 36.78, change24h: 3.2, change7d: 11.5, change30d: 28.9, marketCap: 14000000000, volume24h: 450000000, segment: 'L1' },
  { id: 'polkadot', name: 'Polkadot', symbol: 'DOT', price: 7.23, change24h: 1.9, change7d: 6.8, change30d: 17.3, marketCap: 9200000000, volume24h: 180000000, segment: 'L1' },
  { id: 'near', name: 'NEAR Protocol', symbol: 'NEAR', price: 3.42, change24h: 5.1, change7d: 15.8, change30d: 38.4, marketCap: 3600000000, volume24h: 150000000, segment: 'L1' },
  { id: 'aptos', name: 'Aptos', symbol: 'APT', price: 8.45, change24h: 4.3, change7d: 13.1, change30d: 32.4, marketCap: 3600000000, volume24h: 150000000, segment: 'L1' },
  { id: 'sui', name: 'Sui', symbol: 'SUI', price: 1.23, change24h: 4.5, change7d: 13.8, change30d: 34.2, marketCap: 1400000000, volume24h: 68000000, segment: 'L1' },
  { id: 'arbitrum', name: 'Arbitrum', symbol: 'ARB', price: 1.23, change24h: 3.7, change7d: 11.4, change30d: 28.1, marketCap: 1600000000, volume24h: 280000000, segment: 'L1' },
  { id: 'optimism', name: 'Optimism', symbol: 'OP', price: 2.67, change24h: 2.9, change7d: 8.7, change30d: 21.9, marketCap: 2300000000, volume24h: 180000000, segment: 'L1' },
  { id: 'uniswap', name: 'Uniswap', symbol: 'UNI', price: 6.78, change24h: 3.5, change7d: 10.9, change30d: 26.7, marketCap: 4100000000, volume24h: 180000000, segment: 'DeFi' },
  { id: 'aave', name: 'Aave', symbol: 'AAVE', price: 98.45, change24h: 2.9, change7d: 8.6, change30d: 22.1, marketCap: 1400000000, volume24h: 68000000, segment: 'DeFi' },
  { id: 'maker', name: 'Maker', symbol: 'MKR', price: 2456.78, change24h: 1.7, change7d: 5.4, change30d: 13.9, marketCap: 2300000000, volume24h: 42000000, segment: 'DeFi' },
  { id: 'curve-dao-token', name: 'Curve DAO Token', symbol: 'CRV', price: 0.56, change24h: 4.1, change7d: 12.7, change30d: 31.2, marketCap: 480000000, volume24h: 28000000, segment: 'DeFi' },
  { id: 'compound-governance-token', name: 'Compound', symbol: 'COMP', price: 54.32, change24h: 2.3, change7d: 7.2, change30d: 18.5, marketCap: 430000000, volume24h: 19000000, segment: 'DeFi' },
  { id: 'lido-dao', name: 'Lido DAO', symbol: 'LDO', price: 2.89, change24h: 3.2, change7d: 9.8, change30d: 24.6, marketCap: 2600000000, volume24h: 110000000, segment: 'DeFi' },
  { id: 'dogecoin', name: 'Dogecoin', symbol: 'DOGE', price: 0.089, change24h: -4.8, change7d: 14.3, change30d: 35.7, marketCap: 12800000000, volume24h: 890000000, segment: 'Meme' },
  { id: 'shiba-inu', name: 'Shiba Inu', symbol: 'SHIB', price: 0.0000092, change24h: 7.1, change7d: 19.4, change30d: 48.2, marketCap: 5400000000, volume24h: 320000000, segment: 'Meme' },
  { id: 'pepe', name: 'Pepe', symbol: 'PEPE', price: 0.0000012, change24h: 8.9, change7d: 24.5, change30d: 58.3, marketCap: 510000000, volume24h: 89000000, segment: 'Meme' },
  { id: 'floki', name: 'FLOKI', symbol: 'FLOKI', price: 0.000023, change24h: 7.3, change7d: 20.1, change30d: 49.7, marketCap: 220000000, volume24h: 34000000, segment: 'Meme' },
  { id: 'bonk', name: 'Bonk', symbol: 'BONK', price: 0.000014, change24h: 9.2, change7d: 26.8, change30d: 62.4, marketCap: 890000000, volume24h: 120000000, segment: 'Meme' },
  { id: 'render-token', name: 'Render Token', symbol: 'RENDER', price: 4.56, change24h: 5.4, change7d: 16.9, change30d: 41.3, marketCap: 1700000000, volume24h: 95000000, segment: 'AI' },
  { id: 'fetch-ai', name: 'Fetch.ai', symbol: 'FET', price: 0.78, change24h: 4.7, change7d: 14.8, change30d: 36.2, marketCap: 650000000, volume24h: 42000000, segment: 'AI' },
  { id: 'bittensor', name: 'Bittensor', symbol: 'TAO', price: 234.56, change24h: 3.6, change7d: 11.2, change30d: 28.7, marketCap: 1600000000, volume24h: 58000000, segment: 'AI' },
  { id: 'injective-protocol', name: 'Injective', symbol: 'INJ', price: 34.12, change24h: 6.1, change7d: 18.5, change30d: 44.9, marketCap: 2900000000, volume24h: 120000000, segment: 'AI' },
  { id: 'chainlink', name: 'Chainlink', symbol: 'LINK', price: 14.56, change24h: -1.9, change7d: 13.2, change30d: 31.5, marketCap: 8500000000, volume24h: 520000000, segment: null },
  { id: 'polygon', name: 'Polygon', symbol: 'MATIC', price: 0.89, change24h: -2.5, change7d: 8.4, change30d: 21.8, marketCap: 8400000000, volume24h: 380000000, segment: 'L1' },
  { id: 'litecoin', name: 'Litecoin', symbol: 'LTC', price: 68.45, change24h: -2.3, change7d: 5.6, change30d: 14.2, marketCap: 5100000000, volume24h: 420000000, segment: null },
  { id: 'xrp', name: 'XRP', symbol: 'XRP', price: 0.62, change24h: -1.2, change7d: 3.4, change30d: 11.2, marketCap: 34000000000, volume24h: 1900000000, segment: null },
  { id: 'cosmos', name: 'Cosmos', symbol: 'ATOM', price: 9.87, change24h: 3.8, change7d: 12.4, change30d: 29.1, marketCap: 3600000000, volume24h: 140000000, segment: 'L1' },
  { id: 'toncoin', name: 'Toncoin', symbol: 'TON', price: 2.34, change24h: 2.8, change7d: 8.9, change30d: 22.3, marketCap: 8000000000, volume24h: 250000000, segment: 'L1' },
  { id: 'immutable-x', name: 'Immutable X', symbol: 'IMX', price: 1.89, change24h: 5.2, change7d: 15.3, change30d: 37.8, marketCap: 2400000000, volume24h: 95000000, segment: null },
  { id: 'the-graph', name: 'The Graph', symbol: 'GRT', price: 0.15, change24h: 3.4, change7d: 10.2, change30d: 25.6, marketCap: 1400000000, volume24h: 68000000, segment: null },
  { id: 'hedera-hashgraph', name: 'Hedera', symbol: 'HBAR', price: 0.078, change24h: 2.6, change7d: 8.1, change30d: 20.4, marketCap: 2600000000, volume24h: 120000000, segment: 'L1' },
  { id: 'fantom', name: 'Fantom', symbol: 'FTM', price: 0.34, change24h: 4.8, change7d: 14.7, change30d: 36.5, marketCap: 950000000, volume24h: 52000000, segment: 'L1' },
  { id: 'algorand', name: 'Algorand', symbol: 'ALGO', price: 0.18, change24h: 2.5, change7d: 7.8, change30d: 19.4, marketCap: 2400000000, volume24h: 85000000, segment: 'L1' },
  { id: 'vechain', name: 'VeChain', symbol: 'VET', price: 0.031, change24h: 4.2, change7d: 13.1, change30d: 32.5, marketCap: 2200000000, volume24h: 72000000, segment: null },
  { id: 'filecoin', name: 'Filecoin', symbol: 'FIL', price: 5.23, change24h: 3.1, change7d: 9.7, change30d: 24.3, marketCap: 2600000000, volume24h: 110000000, segment: null },
  { id: 'internet-computer', name: 'Internet Computer', symbol: 'ICP', price: 12.45, change24h: 4.5, change7d: 14.2, change30d: 34.8, marketCap: 5600000000, volume24h: 180000000, segment: 'L1' },
  { id: 'pyth-network', name: 'Pyth Network', symbol: 'PYTH', price: 0.34, change24h: 5.8, change7d: 17.9, change30d: 44.2, marketCap: 1400000000, volume24h: 95000000, segment: null },
  { id: 'jupiter-exchange-solana', name: 'Jupiter', symbol: 'JUP', price: 0.67, change24h: 5.3, change7d: 16.2, change30d: 39.8, marketCap: 900000000, volume24h: 58000000, segment: 'DeFi' },
  { id: 'raydium', name: 'Raydium', symbol: 'RAY', price: 1.89, change24h: 3.9, change7d: 12.1, change30d: 30.4, marketCap: 480000000, volume24h: 32000000, segment: 'DeFi' },
  { id: 'wormhole', name: 'Wormhole', symbol: 'W', price: 0.45, change24h: 6.2, change7d: 18.7, change30d: 46.3, marketCap: 810000000, volume24h: 52000000, segment: null },
  { id: 'blur', name: 'Blur', symbol: 'BLUR', price: 0.23, change24h: 3.5, change7d: 10.9, change30d: 27.4, marketCap: 320000000, volume24h: 28000000, segment: null },
  { id: 'tensor', name: 'Tensor', symbol: 'TNSR', price: 0.89, change24h: 5.4, change7d: 16.8, change30d: 41.5, marketCap: 180000000, volume24h: 15000000, segment: null },
  { id: 'kaspa', name: 'Kaspa', symbol: 'KAS', price: 0.098, change24h: 4.3, change7d: 13.2, change30d: 33.1, marketCap: 2200000000, volume24h: 68000000, segment: 'L1' },
  { id: 'pendle', name: 'Pendle', symbol: 'PENDLE', price: 2.34, change24h: 4.6, change7d: 14.3, change30d: 35.7, marketCap: 560000000, volume24h: 42000000, segment: 'DeFi' },
  { id: 'etherfi', name: 'Ether.fi', symbol: 'ETHFI', price: 3.45, change24h: 3.2, change7d: 9.8, change30d: 24.6, marketCap: 420000000, volume24h: 28000000, segment: 'DeFi' },
  { id: 'eigenlayer', name: 'EigenLayer', symbol: 'EIGEN', price: 4.12, change24h: 2.9, change7d: 8.7, change30d: 22.1, marketCap: 480000000, volume24h: 35000000, segment: 'DeFi' },
  { id: 'notcoin', name: 'Notcoin', symbol: 'NOT', price: 0.0045, change24h: 6.8, change7d: 20.3, change30d: 50.1, marketCap: 450000000, volume24h: 58000000, segment: 'Meme' },
  { id: 'worldcoin-wld', name: 'Worldcoin', symbol: 'WLD', price: 2.89, change24h: 3.5, change7d: 10.9, change30d: 27.4, marketCap: 680000000, volume24h: 52000000, segment: null },
  { id: 'starknet', name: 'Starknet', symbol: 'STRK', price: 0.78, change24h: 3.8, change7d: 11.5, change30d: 29.2, marketCap: 1100000000, volume24h: 68000000, segment: 'L1' }
];

// Generate sparklines for each coin (deterministic)
MOCK_COINS.forEach((coin, idx) => {
  coin.spark24h = generateSparkline(coin.price, coin.change24h, 24, idx * 3);
  coin.spark7d = generateSparkline(coin.price, coin.change7d, 20, idx * 3 + 1);
  coin.spark30d = generateSparkline(coin.price, coin.change30d, 18, idx * 3 + 2);
});

const MOCK_SERIES = {
  '24h': MOCK_COINS,
  '7d': MOCK_COINS,
  '30d': MOCK_COINS
};

let currentTF = '24h';

// --- REAL DATA Z COINGECKO – PEŁNE TOP100 Z 24H/7D/30D ---

let TOP100_FROM_API = null;

async function loadTop100FromApi() {
  // Returns null - no API calls, using mock data only
  return null;
}

// --- UI helpers: wygląd jak w oryginale ---

function createRow(coin, field){
  const row = document.createElement('div');
  row.className = 'market-row';
  row.dataset.id = coin.id; // potrzebne do kliku w detal

  const main = document.createElement('div');
  main.className = 'market-main';

  // Use real crypto icon instead of fake badge
  const iconSrc = window.getCoinIconPath ? window.getCoinIconPath(coin.symbol) : null;
  if (iconSrc) {
    const iconEl = document.createElement('img');
    iconEl.className = 'asset-icon market-badge-icon';
    iconEl.src = iconSrc;
    iconEl.alt = coin.symbol;
    // Handle image load error - fallback to badge
    iconEl.onerror = function() {
      iconEl.style.display = 'none';
      const badge = document.createElement('div');
      badge.className = 'market-badge';
      badge.textContent = coin.symbol[0].toUpperCase();
      main.insertBefore(badge, iconEl);
    };
    main.appendChild(iconEl);
  } else {
    // Fallback to badge if no icon available
    const badge = document.createElement('div');
    badge.className = 'market-badge';
    badge.textContent = coin.symbol[0].toUpperCase();
    main.appendChild(badge);
  }

  const info = document.createElement('div');
  info.className = 'market-info';

  const name = document.createElement('div');
  name.className = 'market-name';
  name.textContent = coin.name;

  const symbol = document.createElement('div');
  symbol.className = 'market-symbol';
  symbol.textContent = coin.symbol;

  info.appendChild(name);
  info.appendChild(symbol);
  main.appendChild(info);

  const right = document.createElement('div');
  right.className = 'market-right';

  const price = document.createElement('div');
  price.className = 'market-price';
  price.textContent = '$' + coin.price.toLocaleString();

  const changeVal = coin[field];
  const change = document.createElement('div');
  change.className = 'market-change ' + (changeVal >= 0 ? 'positive' : 'negative');
  const sign = changeVal >= 0 ? '+' : '';
  change.textContent = sign + changeVal.toFixed(1) + '%';

  const spark = document.createElement('canvas');
  spark.className = 'market-spark';
  spark.dataset.symbol = coin.symbol;

  right.appendChild(price);
  right.appendChild(change);
  right.appendChild(spark);

  row.appendChild(main);
  row.appendChild(right);

  return row;
}

// prosty generator pseudo‑sparklinów
function generateSeries(symbol, tf){
  const baseMap = {
    BTC: { '24h':100, '7d':105, '30d':95 },
    ETH: { '24h':60,  '7d':64,  '30d':55 },
    SOL: { '24h':40,  '7d':48,  '30d':36 }
  };
  const base = (baseMap[symbol] && baseMap[symbol][tf]) || 30;
  const len = tf === '24h' ? 14 : tf === '7d' ? 10 : 8;

  const data = [];
  let current = base;
  for(let i = 0; i < len; i++){
    const drift = (Math.random() - 0.4) * (tf === '30d' ? 6 : 4);
    current = Math.max(1, current + drift);
    data.push(+current.toFixed(2));
  }
  return data;
}

// kasowanie starych mini‑chartów
function destroySparklineInstances(){
  if (!window.marketSparks) return;
  window.marketSparks.forEach(c => {
    try{ c.destroy(); }catch(e){}
  });
  window.marketSparks = [];
}

// używa globalnego Chart z charts.js
function initSparklines(){
  if (typeof Chart === 'undefined') return;

  destroySparklineInstances();
  window.marketSparks = [];

  document.querySelectorAll('.market-spark').forEach(canvas => {
    const symbol = canvas.dataset.symbol || 'BTC';
    let data = [];
    let positive = true;

    // Find coin in marketBase and use its sparkline data
    if (window.marketBase && Array.isArray(window.marketBase)) {
      const found = window.marketBase.find(c => c.symbol === symbol);
      if (found) {
        // Use the appropriate sparkline based on timeframe
        if (currentTF === '24h' && found.spark24h) {
          data = found.spark24h;
        } else if (currentTF === '7d' && found.spark7d) {
          data = found.spark7d;
        } else if (currentTF === '30d' && found.spark30d) {
          data = found.spark30d;
        }
        
        // Determine color based on change
        if (typeof found._activeChange === 'number') {
          positive = found._activeChange >= 0;
        } else {
          positive = data.length > 0 && data[data.length - 1] >= data[0];
        }
      }
    }

    // Fallback to generated series if no sparkline data found
    if (!data || data.length === 0) {
      data = generateSeries(symbol, currentTF);
      positive = data.length > 0 && data[data.length - 1] >= data[0];
    }

    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0,0,0,28);
    gradient.addColorStop(0, positive ? 'rgba(34,197,94,0.45)' : 'rgba(248,113,113,0.45)');
    gradient.addColorStop(1, 'rgba(15,23,42,0.02)');

    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.map((_,i)=>i),
        datasets: [{
          data,
          borderColor: positive ? '#22c55e' : '#f97316',
          backgroundColor: gradient,
          borderWidth: 2,
          fill: true,
          tension: 0.35,
          pointRadius: 0
        }]
      },
      options: {
        responsive: false,
        maintainAspectRatio: false,
        plugins: {
          legend: { display:false },
          tooltip:{ enabled:false }
        },
        scales: {
          x: { display:false },
          y: { display:false }
        }
      }
    });

    window.marketSparks.push(chart);
  });
}

// --- główna funkcja list: 24H / 7D / 30D z API ---

async function renderMarketLists(){
  const gainersEl       = document.getElementById('top-gainers');
  const losersEl        = document.getElementById('top-losers');
  const trendingLeftEl  = document.getElementById('trending-left');
  const trendingRightEl = document.getElementById('trending-right');

  if (!gainersEl || !losersEl || !trendingLeftEl || !trendingRightEl) return;

  gainersEl.innerHTML = '';
  losersEl.innerHTML = '';
  trendingLeftEl.innerHTML = '';
  trendingRightEl.innerHTML = '';

  let base;

  if (currentTF === '24h') {
    const fromApi = await loadTop100FromApi();
    base = fromApi && fromApi.length ? fromApi : (MOCK_SERIES['24h'] || []);
  } else if (currentTF === '7d') {
    const fromApi = await loadTop100FromApi();
    base = fromApi && fromApi.length ? fromApi : (MOCK_SERIES['7d'] || []);
  } else {
    const fromApi = await loadTop100FromApi();
    base = fromApi && fromApi.length ? fromApi : (MOCK_SERIES['30d'] || []);
  }

  if (!base.length) return;

  // wybór pola zmiany zależnie od timeframe
  let field = 'change24h';
  if (currentTF === '7d') field = 'change7d';
  if (currentTF === '30d') field = 'change30d';

  // przygotuj kopię z aktywną zmianą dla sparklinów
  const withActive = base
    .filter(c => typeof c[field] === 'number')
    .map(c => ({
      ...c,
      _activeChange: c[field]
    }));

  window.marketBase = withActive;

  const sortedDesc = [...withActive].sort((a,b) => b[field] - a[field]);
  const sortedAsc  = [...withActive].sort((a,b) => a[field] - b[field]);

  // Icon-aware Top Gainers: prioritize coins with real icons for better visual consistency
  // Split gainers into those with icons and those without, then combine
  const gainersWithChange = sortedDesc.filter(c => (c[field] ?? 0) > 0);
  const gainersWithIcon = gainersWithChange.filter(c => {
    const iconPath = window.getCoinIconPath ? window.getCoinIconPath(c.symbol) : null;
    return iconPath !== null;
  });
  const gainersWithoutIcon = gainersWithChange.filter(c => {
    const iconPath = window.getCoinIconPath ? window.getCoinIconPath(c.symbol) : null;
    return iconPath === null;
  });
  // Combine: icons first, then without icons, preserving change ranking within each group
  const prioritizedGainers = [...gainersWithIcon, ...gainersWithoutIcon];
  const gainers = prioritizedGainers.slice(0, 5);
  
  // Icon-aware Top Losers (optional, for consistency)
  const losersWithChange = sortedAsc.filter(c => (c[field] ?? 0) < 0);
  const losersWithIcon = losersWithChange.filter(c => {
    const iconPath = window.getCoinIconPath ? window.getCoinIconPath(c.symbol) : null;
    return iconPath !== null;
  });
  const losersWithoutIcon = losersWithChange.filter(c => {
    const iconPath = window.getCoinIconPath ? window.getCoinIconPath(c.symbol) : null;
    return iconPath === null;
  });
  const prioritizedLosers = [...losersWithIcon, ...losersWithoutIcon];
  const losers = prioritizedLosers.slice(0, 5);

  gainers.forEach(c => gainersEl.appendChild(createRow(c, field)));
  losers.forEach(c => losersEl.appendChild(createRow(c, field)));

  // Icon-aware Trending Now: prioritize coins with real icons
  // Sorted by volume24h (high volume = trending), then split by icon availability
  const trendingByVolume = [...withActive].sort((a,b) => (b.volume24h || 0) - (a.volume24h || 0));
  const trendingWithIcon = trendingByVolume.filter(c => {
    const iconPath = window.getCoinIconPath ? window.getCoinIconPath(c.symbol) : null;
    return iconPath !== null;
  });
  const trendingWithoutIcon = trendingByVolume.filter(c => {
    const iconPath = window.getCoinIconPath ? window.getCoinIconPath(c.symbol) : null;
    return iconPath === null;
  });
  const prioritizedTrending = [...trendingWithIcon, ...trendingWithoutIcon];
  const trending = prioritizedTrending.slice(0, 5);

  // Icon-aware Most Visited: prioritize coins with real icons
  // Sorted by marketCap (high market cap = most visited), then split by icon availability
  const mostVisitedByCap = [...withActive].sort((a,b) => (b.marketCap || 0) - (a.marketCap || 0));
  const mostVisitedWithIcon = mostVisitedByCap.filter(c => {
    const iconPath = window.getCoinIconPath ? window.getCoinIconPath(c.symbol) : null;
    return iconPath !== null;
  });
  const mostVisitedWithoutIcon = mostVisitedByCap.filter(c => {
    const iconPath = window.getCoinIconPath ? window.getCoinIconPath(c.symbol) : null;
    return iconPath === null;
  });
  const prioritizedMostVisited = [...mostVisitedWithIcon, ...mostVisitedWithoutIcon];
  const mostVisited = prioritizedMostVisited.slice(0, 5);

  // Trending Now
  trending.forEach(c => trendingLeftEl.appendChild(createRow(c, field)));
  // Most Visited
  mostVisited.forEach(c => trendingRightEl.appendChild(createRow(c, field)));

  setTimeout(initSparklines, 40);
}

function bindTimeframeToggle(){
  const group = document.querySelector('[data-timeframe-group]');
  if (!group) return;

  group.addEventListener('click', (e) => {
    const btn = e.target.closest('.tf-pill');
    if (!btn) return;

    const tf = btn.dataset.tf;
    if (!tf || tf === currentTF) return;

    currentTF = tf;

    group.querySelectorAll('.tf-pill').forEach(b => {
      b.classList.toggle('active', b === btn);
    });

    renderMarketLists();
  });
}

// --- NOWOŚĆ: klik w kartę otwiera detal coina ---

function bindMarketCardClick(){
  const container = document.getElementById('market-panel');
  if (!container) return;

  container.addEventListener('click', (e) => {
    const row = e.target.closest('.market-row');
    if (!row) return;

    const id = row.dataset.id;
    if (!id || !window.marketBase) return;

    const coin = window.marketBase.find(c => c.id === id);
    if (!coin) return;

    if (typeof window.showCoinModal === 'function') {
      window.showCoinModal(coin);
    }
  });
}

// ============================================================================
// DASHBOARD SECTION RENDERING
// ============================================================================

/**
 * Render Dashboard KPIs (Total Value, 24h Change, Total Profit, Assets)
 */
function renderDashboardKpis() {
  const totalValue = 342891;
  const change24h = 3.8;
  const totalProfit = 89234;
  const assets = 27;

  const totalEl = document.getElementById('metric-total');
  const changeEl = document.getElementById('metric-24h');
  const profitEl = document.getElementById('metric-total-profit');
  const assetsEl = document.getElementById('metric-assets');

  if (totalEl) totalEl.textContent = '$' + totalValue.toLocaleString();
  if (changeEl) {
    changeEl.textContent = (change24h >= 0 ? '+' : '') + change24h.toFixed(1) + '%';
    changeEl.classList.toggle('positive', change24h >= 0);
    changeEl.classList.toggle('negative', change24h < 0);
  }
  if (profitEl) profitEl.textContent = '$' + totalProfit.toLocaleString();
  if (assetsEl) assetsEl.textContent = String(assets);
}

/**
 * Render Session Overview KPIs
 */
function renderSessionOverview() {
  const todayPL = 2340;
  const realizedPL = 1890;
  const unrealizedPL = 450;
  const winRate = 68;
  const openPositions = 12;

  const todayEl = document.getElementById('session-today-pl');
  const realizedEl = document.getElementById('session-realized-pl');
  const unrealizedEl = document.getElementById('session-unrealized-pl');
  const winRateEl = document.getElementById('session-win-rate');
  const positionsEl = document.getElementById('session-open-positions');

  if (todayEl) {
    todayEl.textContent = (todayPL >= 0 ? '+' : '') + '$' + todayPL.toLocaleString();
    todayEl.classList.toggle('positive', todayPL >= 0);
    todayEl.classList.toggle('negative', todayPL < 0);
  }
  if (realizedEl) {
    realizedEl.textContent = (realizedPL >= 0 ? '+' : '') + '$' + realizedPL.toLocaleString();
    realizedEl.classList.toggle('positive', realizedPL >= 0);
    realizedEl.classList.toggle('negative', realizedPL < 0);
  }
  if (unrealizedEl) {
    unrealizedEl.textContent = (unrealizedPL >= 0 ? '+' : '') + '$' + unrealizedPL.toLocaleString();
    unrealizedEl.classList.toggle('positive', unrealizedPL >= 0);
    unrealizedEl.classList.toggle('negative', unrealizedPL < 0);
  }
  if (winRateEl) winRateEl.textContent = winRate + '%';
  if (positionsEl) positionsEl.textContent = String(openPositions);
}

/**
 * Render Recent Activity table
 */
function renderRecentActivity() {
  const tbody = document.getElementById('recent-activity-tbody');
  if (!tbody) return;

  const activities = [
    { time: '14:23', type: 'buy', asset: 'BTC', value: '$5,240', status: 'complete' },
    { time: '13:45', type: 'sell', asset: 'ETH', value: '$2,180', status: 'complete' },
    { time: '12:10', type: 'deposit', asset: 'USD', value: '$10,000', status: 'complete' },
    { time: '11:32', type: 'buy', asset: 'SOL', value: '$1,250', status: 'pending' },
    { time: '10:15', type: 'sell', asset: 'BTC', value: '$3,890', status: 'complete' },
    { time: '09:48', type: 'withdraw', asset: 'USD', value: '$5,000', status: 'complete' }
  ];

  tbody.innerHTML = '';
  activities.forEach(act => {
    const tr = document.createElement('tr');
    const typeClass = 'activity-type activity-' + act.type;
    const statusClass = 'status-pill status-' + act.status;
    
    // Add icon for asset if available
    const iconSrc = window.getCoinIconPath ? window.getCoinIconPath(act.asset) : null;
    const assetCell = iconSrc && act.asset !== 'USD'
      ? `<td class="asset-cell">
           <img class="asset-icon" src="${iconSrc}" alt="${act.asset}" />
           <span class="asset-symbol">${act.asset}</span>
         </td>`
      : `<td class="asset-cell">
           <img class="asset-icon" style="display: none;" alt="" />
           <span class="asset-symbol ${act.asset === 'USD' ? '' : 'asset-badge'}">${act.asset}</span>
         </td>`;
    
    tr.innerHTML = `
      <td>${act.time}</td>
      <td><span class="${typeClass}">${act.type.charAt(0).toUpperCase() + act.type.slice(1)}</span></td>
      ${assetCell}
      <td>${act.value}</td>
      <td><span class="${statusClass}">${act.status.charAt(0).toUpperCase() + act.status.slice(1)}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Render Watchlist with mock data (fallback if liveData hasn't loaded yet)
 */
function renderWatchlist() {
  const watchlistEl = document.getElementById('market-watchlist');
  if (!watchlistEl) return;

  // Watchlist is populated by liveData.module.js, but we can ensure
  // it has default content if liveData hasn't loaded
  const btcPriceEl = document.getElementById('btc-price');
  const ethPriceEl = document.getElementById('eth-price');
  const solPriceEl = document.getElementById('sol-price');

  if (btcPriceEl && !btcPriceEl.textContent) {
    btcPriceEl.textContent = '$43,892';
  }
  if (ethPriceEl && !ethPriceEl.textContent) {
    ethPriceEl.textContent = '$2,934';
  }
  if (solPriceEl && !solPriceEl.textContent) {
    solPriceEl.textContent = '$101.23';
  }
}

export function initMarket(){
  // Market section KPIs
  const capEl = document.getElementById('market-cap');
  const volEl = document.getElementById('market-volume');
  const btcEl = document.getElementById('market-btc-dom');
  const activeEl = document.getElementById('market-active');

  if (capEl) capEl.textContent = '$1.23T';
  if (volEl) volEl.textContent = '$89.3B';
  if (btcEl) btcEl.textContent = '51.2%';
  if (activeEl) activeEl.textContent = '12,345';

  // Dashboard section rendering
  renderDashboardKpis();
  renderSessionOverview();
  renderRecentActivity();
  renderWatchlist();

  // Market lists (Top Gainers/Losers/Trending)
  renderMarketLists();
  bindTimeframeToggle();
  bindMarketCardClick();
}
