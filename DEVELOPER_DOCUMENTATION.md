# AlphaBoardFX - Developer Documentation

**Version:** 1.0  
**Last Updated:** Current  
**Target Audience:** Front-end engineers integrating real APIs

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Runtime Flow & Initialization](#runtime-flow--initialization)
5. [Modules Detail](#modules-detail)
6. [Data Model & API Integration Points](#data-model--api-integration-points)
7. [Charts & Visualizations](#charts--visualizations)
8. [State & Persistence](#state--persistence)
9. [Customization Guide](#customization-guide)
10. [Limitations & Mock-only Areas](#limitations--mock-only-areas)
11. [Getting Started](#getting-started)

---

## Overview

AlphaBoardFX is a front-end-only trading and portfolio dashboard template. It provides a complete UI for:

- **Dashboard**: Portfolio overview, market KPIs, watchlist, recent activity
- **Market**: Market data tables, top gainers/losers, trending assets, segment filters
- **Portfolio**: Holdings management, analytics, risk metrics, P/L tracking
- **Trading**: Order flow visualization, position management, order book, quick order form
- **History**: Trade history, performance charts
- **Analytics**: Strategy performance, backtesting results
- **Calculator**: Position sizing and P/L calculators
- **Alerts**: Alert management and templates
- **Profile & Settings**: User settings and account management

The template uses **mock data only** and is designed for easy integration with real APIs. All modules expose clear integration points where API responses should be mapped.

---

## Tech Stack

### Core Dependencies

- **Vanilla JavaScript (ES6+)** with native ES Modules
- **Chart.js 4.4.0** - Chart rendering library
- **Luxon 3.4.4** - Date/time manipulation (used by Chart.js adapter)
- **chartjs-adapter-luxon 1.3.1** - Time axis adapter for Chart.js

### Build & Deployment

- **No bundler** - Uses native ES modules
- **No framework** - Plain HTML/CSS/JS
- **Static hosting** - Can be served from any static file server

### Browser Support

- Modern browsers with ES6+ and ES Module support
- Chrome 61+, Firefox 60+, Safari 10.1+, Edge 79+

---

## Project Structure

```
alphaboardfx-demo-kit/
├── index.alpha.html          # Main dashboard application
├── landing.html              # Landing/marketing page (optional)
├── style.css                 # Global stylesheet (3900+ lines)
├── js/
│   ├── app.js                # Main orchestrator, routing, utilities
│   ├── charts.js             # Chart.js helpers and global chart instances
│   ├── marketData.module.js  # Market section + Dashboard market widgets
│   ├── topTables.module.js   # Market Overview tables (Top Market Cap, etc.)
│   ├── portfolio.module.js   # Portfolio section (holdings, analytics)
│   ├── trading.module.js     # Trading workspace (order flow, positions)
│   └── liveData.module.js    # Live data feed manager (watchlist prices)
├── assets/
│   ├── icons/
│   │   └── crypto/           # SVG cryptocurrency icons (483 icons)
│   └── ui/                   # UI asset files
└── src/                      # Image assets for screenshots/documentation
```

### HTML Files

- **`index.alpha.html`**: Main application entry point
  - Contains all dashboard sections (Dashboard, Market, Portfolio, Trading, etc.)
  - Single-page application with section-based routing
  - ~2000 lines of HTML structure

- **`landing.html`**: Landing/marketing page (optional)
  - Separate marketing page
  - Not integrated with main dashboard

---

## Runtime Flow & Initialization

### Bootstrap Sequence

1. **HTML loads** → External CDN scripts (Chart.js, Luxon, adapter)
2. **ES Module loads** → `<script type="module" src="js/app.js"></script>`
3. **`DOMContentLoaded` event** → `app.js` initialization begins

### Initialization Order

```javascript
// In app.js, DOMContentLoaded handler:

1. initDashboard()           // Main initialization function
   ├── initCharts()          // Set Chart.js global defaults
   ├── initMarket()          // Market section + Dashboard market widgets
   ├── initTopTables()       // Market Overview tables
   ├── initPortfolio()       // Portfolio section
   ├── initTradingWorkspace() // Trading workspace
   ├── initLiveData()        // Live data configuration
   └── startLive()           // Start watchlist price updates

2. Navigation setup
   ├── Wire click handlers for nav links
   ├── Wire keyboard shortcuts (d, m, p, t, h, a, c, l, s)
   └── Initialize section visibility

3. Global utilities
   ├── Global search handler
   ├── Global export handler
   ├── Onboarding tour initialization
   └── Tooltip initialization
```

### Section Routing

Sections are shown/hidden using CSS classes:

- **Hidden sections**: `.section` (default)
- **Visible section**: `.section.section-visible`
- **Navigation**: `setVisible(sectionId)` function manages visibility

**Lazy Loading:**
- Market section initializes on first navigation (`ensureMarketInited()`)
- Other sections initialize immediately or on navigation

### Module Initialization Timing

| Module | Initialized | When |
|--------|------------|------|
| `charts.js` | On `DOMContentLoaded` | Always |
| `marketData.module.js` | On `DOMContentLoaded` | Always (for Dashboard widgets) |
| `topTables.module.js` | On `DOMContentLoaded` | Always |
| `portfolio.module.js` | On `DOMContentLoaded` | Always |
| `trading.module.js` | On `DOMContentLoaded` | Always |
| `liveData.module.js` | On `DOMContentLoaded` | Always |
| Chart instances | On `window.load` | After DOM + assets ready |

---

## Modules Detail

### `app.js` - Main Orchestrator

**Responsibilities:**
- Bootstrap all modules via `initDashboard()`
- Route navigation between sections
- Manage section visibility
- Global utilities (toast notifications, CSV export, debounce)
- Cryptocurrency icon system
- Onboarding tour
- Tooltip initialization

**Exported Functions:**
- `initDashboard()` - Initialize all dashboard modules
- `getCoinIconPath(symbol)` - Resolve icon path for coin symbol
- `renderAssetCell(cellEl, symbol, name)` - Render icon + symbol in table cells
- `debounce(func, wait)` - Debounce utility
- `showToast(message, type, duration)` - Toast notification
- `exportTableToCSV(tableElement, filename)` - CSV export utility

**Global Exposures (window):**
- `window.getCoinIconPath`
- `window.renderAssetCell`
- `window.debounce`
- `window.showToast`
- `window.exportTableToCSV`
- `window.setVisible` - Section navigation
- `window.ensureMarketInited` - Lazy load Market section
- `window.charts` - Global chart instances

**Integration Points:**
- Icon mapping: `COIN_ICONS` constant (lines 34-82)
- Add new coins: Extend `COIN_ICONS` map with new entries

---

### `charts.js` - Chart Helpers

**Responsibilities:**
- Initialize Chart.js global defaults
- Create reusable chart helper functions
- Manage global chart instances
- Custom Fear & Greed gauge (Canvas 2D API)

**Exported Functions:**
- `initCharts()` - Set Chart.js defaults
- `renderLineChart(canvasEl, data, options)` - Line chart helper
- `renderBarChart(canvasEl, data, options)` - Bar chart helper
- `renderDonutChart(canvasEl, data, options)` - Donut/pie chart helper
- `renderRadarChart(canvasEl, data, options)` - Radar chart helper
- `renderFearGreedGauge(canvasEl, value, options)` - Custom gauge
- `classifyFearGreed(value)` - Classify 0-100 value to label
- `getFearGreedColor(value)` - Get color for Fear & Greed value

**Chart Instances Created:**
Created on `window.load` event:
- `window.charts.market` - Dashboard market chart
- `window.charts.portfolio` - Portfolio distribution pie
- `window.charts.trading` - Trading order flow chart
- `window.charts.history` - History performance bar chart
- `window.charts.analytics` - Analytics radar chart
- `window.charts.pfPL` - Portfolio P/L timeline chart

**Integration Points:**
- Update chart data: Access chart instances via `window.charts[chartName]`
- Chart data format: Standard Chart.js dataset format
- Custom charts: Use helper functions or extend Chart.js directly

---

### `marketData.module.js` - Market Section + Dashboard Widgets

**Responsibilities:**
- Market section KPIs (Market Cap, Volume, BTC Dominance, Active Assets)
- Dashboard market widgets (Top Gainers/Losers, Trending, Most Visited)
- Timeframe toggle (24h/7d/30d)
- Sparkline generation for market lists
- Recent Activity feed
- Session Overview metrics

**Exported Functions:**
- `initMarket()` - Initialize and render all Market + Dashboard widgets

**Expected DOM Elements:**
- `#market-cap`, `#market-volume`, `#market-btc-dom`, `#market-active` - Market KPIs
- `#top-gainers`, `#top-losers`, `#trending-left`, `#trending-right` - Market lists
- `#recent-activity-tbody` - Activity table body
- `#session-overview-metrics` - Session metrics container
- `#market-watchlist` - Watchlist container

**Mock Data Location:**
- `MOCK_COINS` array (lines 66-120) - Base coin data
- `MOCK_SERIES` object (lines 129-133) - Timeframe-specific data
- Sparklines generated deterministically via `generateSparkline()`

**Integration Points:**
- **Line 141-144**: `loadTop100FromApi()` - Replace with real API fetch
  ```javascript
  async function loadTop100FromApi() {
    // Replace with: const response = await fetch('YOUR_API_URL');
    // Map response to MOCK_COINS shape
    return null; // Currently returns null (uses mock)
  }
  ```
- **Data Shape Required:**
  ```javascript
  {
    id: string,              // Unique coin ID (e.g., 'bitcoin')
    name: string,            // Full name (e.g., 'Bitcoin')
    symbol: string,          // Ticker (e.g., 'BTC')
    price: number,           // Current price in USD
    change24h: number,       // 24h price change percentage
    change7d: number,        // 7d price change percentage
    change30d: number,       // 30d price change percentage
    marketCap: number,       // Market capitalization
    volume24h: number,       // 24h trading volume
    segment: string | null,  // Category: 'L1', 'DeFi', 'Meme', 'AI', or null
    spark24h?: number[],     // Optional: Sparkline data points
    spark7d?: number[],      // Optional: Sparkline data points
    spark30d?: number[]      // Optional: Sparkline data points
  }
  ```

---

### `topTables.module.js` - Market Overview Tables

**Responsibilities:**
- Top Market Cap table
- Top Gainers table
- Top Losers table
- Top Volume table
- Segment filtering (ALL, L1, DeFi, Meme, AI)
- Row limit selector (10, 25, 50, 100)
- Search filtering
- CSV export
- Coin detail modal with candle chart

**Exported Functions:**
- `initTopTables()` - Initialize tables and bind filters

**Expected DOM Elements:**
- `#table-top-cap`, `#table-gainers`, `#table-losers`, `#table-volume` - Table containers
- `#market-search-input` - Search input
- `#top-market-cap-export-btn` - Export button
- Segment filter buttons (`.tf-pill[data-segment]`)
- Row limit selector

**Mock Data Location:**
- `mockTop100` array (lines 97-337) - Extended coin dataset with more assets

**Integration Points:**
- **Line 145-150**: `loadTop100()` - Replace with real API fetch
  ```javascript
  async function loadTop100() {
    // Replace with: const response = await fetch('YOUR_API_URL');
    // Map response to mockTop100 shape
    return TOP100_CACHE || mockTop100;
  }
  ```
- **Data Shape Required:** Same as `marketData.module.js`, but extended dataset
- **Candle Chart Data:** Line 133-145 - `buildCandles()` generates mock OHLC data
  - Replace with real historical price data from your API

---

### `portfolio.module.js` - Portfolio Section

**Responsibilities:**
- Portfolio KPIs (Portfolio Value, P/L, Invested, Holdings count)
- Holdings table with search/filter
- Distribution donut chart
- Holdings value bar chart
- P/L Timeline chart
- Risk & Allocation metrics
- Fear & Greed gauge
- Add Coin modal
- CSV export

**Exported Functions:**
- `initPortfolio()` - Initialize portfolio section

**Expected DOM Elements:**
- `#pf-kpi-value`, `#pf-kpi-pl`, `#pf-kpi-pl-pct`, `#pf-kpi-invested`, `#pf-kpi-holdings` - KPIs
- `#pf-holdings-table` - Holdings table
- `#pf-search` - Search input
- `#pf-rows-select` - Row limit selector
- `#pf-add-coin-btn` - Add coin button
- `#pf-add-modal` - Add coin modal
- `#pf-export-csv-btn` - Export button
- `#pf-clear-all-btn` - Clear all button
- `#pf-fear-greed-chart` - Fear & Greed gauge canvas

**Mock Data Location:**
- `holdings` array (lines 64-67) - Portfolio holdings
- `portfolioState` object (lines 68-84) - Portfolio state including sentiment

**Integration Points:**
- **Holdings Array Shape:**
  ```javascript
  {
    symbol: string,      // Ticker symbol (e.g., 'BTC')
    amount: number,      // Quantity held
    buy: number,         // Average buy price in USD
    current: number,     // Current market price in USD
    change24h: number    // 24h price change percentage
  }
  ```
- **Replace Mock Data:**
  1. Replace `holdings` array initialization (line 64) with API fetch
  2. Update `calcMetrics()` (line 97) for custom KPI calculations
  3. Replace `updateRiskMetricsMock()` with real risk calculations
  4. Replace Fear & Greed index fetch (portfolio.module.js line 489) with real API
- **Add Coin Handler:** Line 703 - Currently adds to local array
  - Replace with POST request to your backend
- **Risk Metrics:** Lines 112-141 - Replace with real volatility/correlation data

---

### `trading.module.js` - Trading Workspace

**Responsibilities:**
- Session KPIs (Session P/L, Win Rate, Trades Count, Max Drawdown)
- Order Flow chart (bar + line)
- Flow Summary table
- Flow Details table
- Open Positions table
- Recent Orders table
- Order Book display
- Quick Order form
- Trading metrics bar

**Exported Functions:**
- `initTradingWorkspace()` - Initialize trading workspace
- `updateTradingWorkspace(nextData)` - Update with external data

**Expected DOM Elements:**
- `#tr-sess-pl`, `#tr-sess-pl-pct`, `#tr-win-rate`, `#tr-trades-count`, `#tr-max-dd` - Session KPIs
- `#tradingChart` - Order Flow chart canvas
- `#tr-flow-summary` - Flow Summary table
- `#tr-flow-details` - Flow Details table
- `#tr-open-positions` - Open Positions table
- `#tr-recent-orders` - Recent Orders table
- `#tr-orderbook` - Order Book table
- `#tr-quick-order` - Quick Order form
- `#tr-active-orders` - Active orders metric

**Mock Data Location:**
- `tradingState` object (lines 28-95) - Complete trading state

**Integration Points:**
- **Replace Mock Data:**
  Use `updateTradingWorkspace(nextData)` to push real data:
  ```javascript
  // Example integration:
  async function fetchTradingData() {
    const response = await fetch('YOUR_API_URL/trading/state');
    const apiData = await response.json();
    
    // Map API response to tradingState shape
    const mappedData = {
      sessionPL: apiData.session_profit_loss,
      sessionPLPct: apiData.session_profit_loss_pct,
      winRate: apiData.win_rate,
      tradesCount: apiData.trades_today,
      maxDrawdown: apiData.max_drawdown,
      // ... map all fields
    };
    
    updateTradingWorkspace(mappedData);
  }
  ```
- **Data Shape Required:**
  ```javascript
  {
    sessionPL: number,
    sessionPLPct: number,
    winRate: number,
    tradesCount: number,
    maxDrawdown: number,
    avgTradeSize: number,
    avgRR: number,
    bestTradePct: number,
    worstTradePct: number,
    orderFlow: {
      netFlow: string,
      buySellRatio: string,
      maxBar: string,
      buyVolume: number,
      sellVolume: number,
      barsCounted: number
    },
    flowDetails: Array<{
      time: string,
      netFlow: string,
      ratio: string,
      positive: boolean
    }>,
    openPositions: Array<{
      asset: string,
      side: 'Long' | 'Short',
      size: number,
      entry: number,
      plPct: number
    }>,
    recentOrders: Array<{
      time: string,
      asset: string,
      side: 'Buy' | 'Sell',
      size: number,
      price: number
    }>,
    orderbook: Array<{
      side: 'Bid' | 'Ask',
      price: number,
      size: number
    }>,
    metricsBar: {
      volume24h: string,
      activeOrders: number,
      avgSpread: string,
      liquidity: string
    }
  }
  ```
- **Quick Order Form:** Line 380 - Currently creates mock orders
  - Replace form submit handler with real order placement API

---

### `liveData.module.js` - Live Data Feeds

**Responsibilities:**
- Watchlist price updates (BTC, ETH, SOL)
- Real-time price feed simulation
- Configurable update interval

**Exported Functions:**
- `initLiveData()` - Initialize live data configuration
- `startLive()` - Start price update loop

**Expected DOM Elements:**
- `#btc-price`, `#eth-price`, `#sol-price` - Watchlist price elements

**Integration Points:**
- **Line 26-67**: `fetchSimplePrices()` - Replace with real price API
  ```javascript
  async function fetchSimplePrices() {
    // Replace with: const response = await fetch('YOUR_PRICE_API_URL');
    // Map to: { btc: number, eth: number, sol: number }
    return null; // Currently returns null (uses mock)
  }
  ```
- **Update Loop:** Line 86-95 - Configured with 5-second interval
  - Adjust `TICK_INTERVAL` (line 25) for different update frequency

---

## Data Model & API Integration Points

### Market Data Model

**Base Coin Object:**
```typescript
interface Coin {
  id: string;              // Unique identifier (e.g., 'bitcoin')
  name: string;            // Full name (e.g., 'Bitcoin')
  symbol: string;          // Ticker (e.g., 'BTC')
  price: number;           // Current price in USD
  change24h: number;       // 24h change percentage
  change7d: number;        // 7d change percentage
  change30d: number;       // 30d change percentage
  marketCap: number;       // Market cap in USD
  volume24h: number;       // 24h volume in USD
  segment: string | null;  // 'L1' | 'DeFi' | 'Meme' | 'AI' | null
  spark24h?: number[];     // Optional: Sparkline data (24 points)
  spark7d?: number[];      // Optional: Sparkline data (20 points)
  spark30d?: number[];     // Optional: Sparkline data (18 points)
}
```

**API Integration Example:**
```javascript
// In marketData.module.js, replace loadTop100FromApi():
async function loadTop100FromApi() {
  try {
    const response = await fetch('https://api.coingecko.com/api/v3/coins/markets', {
      params: {
        vs_currency: 'usd',
        order: 'market_cap_desc',
        per_page: 100,
        page: 1
      }
    });
    const data = await response.json();
    
    return data.map(coin => ({
      id: coin.id,
      name: coin.name,
      symbol: coin.symbol.toUpperCase(),
      price: coin.current_price,
      change24h: coin.price_change_percentage_24h,
      change7d: coin.price_change_percentage_7d_in_currency,
      change30d: coin.price_change_percentage_30d_in_currency,
      marketCap: coin.market_cap,
      volume24h: coin.total_volume,
      segment: null // Map from your categorization system
    }));
  } catch (error) {
    console.error('Market data fetch failed:', error);
    return null; // Fallback to mock
  }
}
```

---

### Portfolio Data Model

**Holding Object:**
```typescript
interface Holding {
  symbol: string;      // Ticker (e.g., 'BTC')
  amount: number;      // Quantity held
  buy: number;         // Average buy price in USD
  current: number;     // Current market price in USD
  change24h: number;   // 24h price change percentage
}
```

**Portfolio State:**
```typescript
interface PortfolioState {
  sentiment: {
    index: number;     // Fear & Greed index (0-100)
    label: string;     // 'Extreme fear' | 'Fear' | 'Greed' | 'Extreme greed'
  };
  riskMetrics: {
    volatility30D: number;
    maxDrawdown: number;
    sharpeRatio: number;
    correlationBTC: number;
  };
}
```

**API Integration Example:**
```javascript
// In portfolio.module.js, replace holdings initialization:
async function loadHoldings() {
  try {
    const response = await fetch('/api/portfolio/holdings');
    const data = await response.json();
    
    return data.holdings.map(h => ({
      symbol: h.asset_symbol,
      amount: h.quantity,
      buy: h.average_buy_price,
      current: h.current_price,
      change24h: h.change_24h
    }));
  } catch (error) {
    console.error('Holdings fetch failed:', error);
    return []; // Fallback to empty or mock
  }
}

// In initPortfolio():
holdings = await loadHoldings() || [];
fullRender();
```

---

### Trading Data Model

**Trading State:**
```typescript
interface TradingState {
  sessionPL: number;
  sessionPLPct: number;
  winRate: number;
  tradesCount: number;
  maxDrawdown: number;
  avgTradeSize: number;
  avgRR: number;
  bestTradePct: number;
  worstTradePct: number;
  orderFlow: {
    netFlow: string;
    buySellRatio: string;
    maxBar: string;
    buyVolume: number;
    sellVolume: number;
    barsCounted: number;
  };
  flowDetails: Array<{
    time: string;
    netFlow: string;
    ratio: string;
    positive: boolean;
  }>;
  openPositions: Array<{
    asset: string;
    side: 'Long' | 'Short';
    size: number;
    entry: number;
    plPct: number;
  }>;
  recentOrders: Array<{
    time: string;
    asset: string;
    side: 'Buy' | 'Sell';
    size: number;
    price: number;
  }>;
  orderbook: Array<{
    side: 'Bid' | 'Ask';
    price: number;
    size: number;
  }>;
  metricsBar: {
    volume24h: string;
    activeOrders: number;
    avgSpread: string;
    liquidity: string;
  };
}
```

**API Integration Example:**
```javascript
// Use updateTradingWorkspace() to push real data:
async function syncTradingData() {
  const response = await fetch('/api/trading/state');
  const apiData = await response.json();
  
  updateTradingWorkspace({
    sessionPL: apiData.session_pl,
    sessionPLPct: apiData.session_pl_pct,
    winRate: apiData.win_rate,
    tradesCount: apiData.trades_count,
    maxDrawdown: apiData.max_drawdown,
    // ... map remaining fields
    openPositions: apiData.positions.map(p => ({
      asset: `${p.symbol} · USD`,
      side: p.position_type,
      size: p.size,
      entry: p.entry_price,
      plPct: p.unrealized_pnl_pct
    })),
    // ... map other fields
  });
}

// Call periodically or on WebSocket update
setInterval(syncTradingData, 5000);
```

---

## Charts & Visualizations

### Chart Inventory

| Chart | Canvas ID | Module | Type | Data Source |
|-------|-----------|--------|------|-------------|
| Market Performance | `#marketChart` | `charts.js` | Line | `window.charts.market` |
| Portfolio Distribution | `#portfolioPieChart` | `charts.js` | Doughnut | `window.charts.portfolio` |
| Portfolio Holdings Value | `#portfolioValueChart` | `portfolio.module.js` | Bar | `valueChart` (local) |
| Portfolio P/L Timeline | `#pf-pl-chart` | `charts.js` | Line | `window.charts.pfPL` |
| Order Flow | `#tradingChart` | `charts.js` | Bar + Line | `window.charts.trading` |
| History Performance | `#historyChart` | `charts.js` | Bar | `window.charts.history` |
| Strategy Performance | `#analyticsChart` | `charts.js` | Radar | `window.charts.analytics` |
| Fear & Greed Gauge | `#pf-fear-greed-chart` | `charts.js` | Custom Canvas | `portfolioState.sentiment.index` |
| Coin Detail Modal | `#coin-modal-chart` | `topTables.module.js` | Candlestick | Generated per coin |

### Chart Data Formats

**Line/Bar Chart Data:**
```javascript
{
  labels: string[],  // X-axis labels (dates/times)
  datasets: [{
    label: string,
    data: number[],  // Y-axis values
    borderColor?: string,
    backgroundColor?: string,
    // ... Chart.js dataset options
  }]
}
```

**Doughnut Chart Data:**
```javascript
{
  labels: string[],  // Segment labels
  datasets: [{
    data: number[],  // Values for each segment
    backgroundColor: string[]  // Colors per segment
  }]
}
```

**Radar Chart Data:**
```javascript
{
  labels: string[],  // Axis labels (Risk, Return, etc.)
  datasets: [{
    label: string,
    data: number[],  // Values for each axis (0-100 scale)
    borderColor: string,
    backgroundColor: string
  }]
}
```

### Updating Chart Data

**Access Chart Instance:**
```javascript
// Charts are stored in window.charts
const marketChart = window.charts.market;

// Update data
marketChart.data.labels = newLabels;
marketChart.data.datasets[0].data = newData;
marketChart.update();
```

**Portfolio Charts (Local Instances):**
```javascript
// In portfolio.module.js, charts are local variables
// Access via module scope or expose via window if needed
// Example: Update distribution chart
distChart.data.datasets[0].data = [btcValue, ethValue, solValue];
distChart.update();
```

**Fear & Greed Gauge:**
```javascript
// Update via helper function
const canvas = document.getElementById('pf-fear-greed-chart');
window.renderFearGreedGauge(canvas, newIndexValue); // 0-100
```

---

## State & Persistence

### localStorage Usage

**Onboarding Tour:**
- **Key:** `alphaboardfx_tour_completed`
- **Value:** `'true'` (string)
- **Location:** `app.js` line 586-724
- **Purpose:** Track if user completed onboarding tour
- **Reset:** `window.resetAlphaBoardTour()` function

**Trading State (Potential):**
- Currently stored in memory (`tradingState` object)
- Can be persisted to localStorage if needed
- No persistence by default

### Resetting State

**Clear Tour Progress:**
```javascript
localStorage.removeItem('alphaboardfx_tour_completed');
location.reload();
```

**Clear All Local Storage:**
```javascript
localStorage.clear();
```

**Custom State Migration:**
- If adding new localStorage keys, implement migration logic
- Check for old keys on init and migrate/clear as needed

---

## Customization Guide

### Theme & Colors

**CSS Variables:**
Located in `style.css`, root `:root` selector. Key variables:

```css
--primary: /* Primary accent color */
--secondary: /* Secondary accent */
--bg: /* Background color */
--surface: /* Card/surface color */
--text: /* Primary text color */
--muted: /* Muted/secondary text */
```

**Theme Toggle:**
- Toggle via `#themeToggle` button in sidebar
- Toggles `data-theme` attribute on `<html>`
- Light theme styles defined with `html[data-theme="light"]` selectors

**Color Customization:**
1. Find `:root` selector in `style.css`
2. Update CSS variables
3. Or override in `html[data-theme="light"]` block

---

### Adding New Coins/Assets

**1. Add Icon:**
- Place SVG icon in `assets/icons/crypto/`
- Filename: lowercase ticker (e.g., `newcoin.svg`)

**2. Update Icon Map:**
```javascript
// In app.js, extend COIN_ICONS:
const COIN_ICONS = {
  // ... existing entries
  'NEWCOIN': 'assets/icons/crypto/newcoin.svg',
};
```

**3. Add to Market Data:**
- Add entry to `MOCK_COINS` array in `marketData.module.js`
- Or ensure your API returns the coin data

**4. Icon Resolution:**
- Icons auto-resolve via `getCoinIconPath(symbol)`
- Handles formats: `BTC/USD`, `BTC-USDT`, `BTCUSDT`, `BTC · USD`, `BTC`
- Falls back to badge if icon not found

---

### Disabling/Removing Modules

**Remove Module:**

1. **Remove from HTML:**
   - Remove section `<section id="module-name">` from `index.alpha.html`
   - Remove navigation link (`.nav-link[data-section="module-name"]`)

2. **Remove from Initialization:**
   ```javascript
   // In app.js, initDashboard():
   // Comment out or remove:
   // initModuleName();
   ```

3. **Remove Script Import (Optional):**
   - Module files can remain (won't execute if not called)
   - Or delete module file if not needed

**Example - Remove Calculator:**
```javascript
// In app.js, initDashboard():
export function initDashboard() {
  initCharts();
  initMarket();
  initTopTables();
  initPortfolio();
  initTradingWorkspace();
  initLiveData();
  startLive();
  // initCalculator(); // REMOVED
}
```

**Remove Navigation Item:**
```html
<!-- In index.alpha.html sidebar: -->
<!-- Remove this line: -->
<!-- <div class="nav-link" data-section="calculator">Calculator</div> -->
```

---

### Extending Functionality

**Add New Section:**
1. Create HTML section in `index.alpha.html`
2. Create module file `js/newSection.module.js`
3. Export `initNewSection()` function
4. Import and call in `app.js`
5. Add navigation link with `data-section="new-section"`

**Add New Chart:**
1. Create canvas element in HTML
2. Use chart helper from `charts.js` or Chart.js directly
3. Store instance in `window.charts` for resize handling
4. Update on data changes

---

## Limitations & Mock-only Areas

### Currently Mock (Require Real API)

1. **Market Data:**
   - Market lists (Top Gainers/Losers/Trending)
   - Market Overview tables
   - Sparklines (can use historical price API)
   - Market KPIs (Market Cap, Volume, BTC Dominance)

2. **Portfolio Data:**
   - Holdings (currently local array)
   - Risk metrics (volatility, Sharpe ratio, correlation)
   - Fear & Greed index (alternative.me API or custom)

3. **Trading Data:**
   - All trading state (positions, orders, order book)
   - Order flow metrics
   - Session KPIs

4. **Live Data:**
   - Watchlist prices (BTC, ETH, SOL)
   - Real-time price updates

5. **Historical Data:**
   - Trade history
   - Performance charts
   - Candle/OHLC data for coin detail modal

### Edge Cases

**Empty States:**
- Tables handle empty arrays gracefully
- No "No data" messages by default (can be added)

**Missing Icons:**
- Falls back to badge with first letter
- No broken image icons

**Chart Errors:**
- Wrapped in try-catch
- Charts fail silently (console.warn only)

**API Failures:**
- Modules fall back to mock data if API fails
- No user-facing error messages (can be added)

---

## Getting Started

### Local Development Setup

**1. Serve Static Files:**
```bash
# Using Python 3:
python3 -m http.server 8000

# Using Node.js (http-server):
npx http-server -p 8000

# Using PHP:
php -S localhost:8000
```

**2. Open Browser:**
```
http://localhost:8000/index.alpha.html
```

**3. Verify:**
- Dashboard loads
- Navigation works
- Charts render
- No console errors

---

### Minimal API Integration Checklist

**Step 1: Integrate Market Data**

1. Open `js/marketData.module.js`
2. Locate `loadTop100FromApi()` function (line 141)
3. Replace with real API call:
   ```javascript
   async function loadTop100FromApi() {
     const response = await fetch('YOUR_MARKET_API_URL');
     const data = await response.json();
     return mapToCoinShape(data); // Map to Coin interface
   }
   ```
4. Test: Navigate to Market section, verify real data appears

**Step 2: Integrate Portfolio Holdings**

1. Open `js/portfolio.module.js`
2. Locate `holdings` array initialization (line 64)
3. Replace with API fetch:
   ```javascript
   let holdings = [];
   async function loadHoldings() {
     const response = await fetch('YOUR_PORTFOLIO_API_URL');
     const data = await response.json();
     holdings = mapToHoldingShape(data);
   }
   ```
4. Call `loadHoldings()` in `initPortfolio()`
5. Test: Navigate to Portfolio section, verify holdings load

**Step 3: Integrate Trading Data**

1. Open `js/trading.module.js`
2. Locate `tradingState` object (line 28)
3. Create API fetch function:
   ```javascript
   async function fetchTradingState() {
     const response = await fetch('YOUR_TRADING_API_URL');
     const data = await response.json();
     updateTradingWorkspace(mapToTradingStateShape(data));
   }
   ```
4. Call `fetchTradingState()` in `initTradingWorkspace()`
5. Test: Navigate to Trading section, verify data loads

**Step 4: Test Integration**

- Verify all sections load real data
- Check console for errors
- Test user interactions (filters, search, etc.)
- Verify charts update with real data

---

### Common Integration Patterns

**Polling Pattern:**
```javascript
// Update data every 5 seconds
setInterval(async () => {
  const data = await fetchMarketData();
  updateMarketDisplay(data);
}, 5000);
```

**WebSocket Pattern:**
```javascript
const ws = new WebSocket('wss://your-api.com/stream');
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  updateTradingWorkspace(data);
};
```

**Event-Driven Pattern:**
```javascript
// Listen for custom events
window.addEventListener('portfolio-updated', (e) => {
  holdings = e.detail.holdings;
  fullRender();
});

// Trigger from your app
window.dispatchEvent(new CustomEvent('portfolio-updated', {
  detail: { holdings: newHoldings }
}));
```

---

## Additional Resources

### Code Locations Quick Reference

| Feature | File | Key Function/Location |
|---------|------|----------------------|
| Navigation | `app.js` | `setVisible()`, line 360 |
| Icon System | `app.js` | `COIN_ICONS`, line 34 |
| Market Lists | `marketData.module.js` | `renderMarketLists()`, line 330 |
| Market Tables | `topTables.module.js` | `renderTables()`, line 434 |
| Portfolio KPIs | `portfolio.module.js` | `renderKpi()`, line 188 |
| Portfolio Charts | `portfolio.module.js` | `renderCharts()`, line 304 |
| Trading State | `trading.module.js` | `tradingState`, line 28 |
| Chart Helpers | `charts.js` | Exported functions, line 560+ |
| Toast Notifications | `app.js` | `showToast()`, line 224 |
| CSV Export | `app.js` | `exportTableToCSV()`, line 262 |

---

## Support & Maintenance

### Code Organization Principles

- **Modular:** Each section has its own module
- **Stateless Rendering:** Render functions are pure (take data, render DOM)
- **Centralized State:** State objects at module level
- **Event-Driven:** User interactions trigger re-renders
- **Graceful Degradation:** Missing data/elements fail silently

### Debugging Tips

1. **Check Console:** All modules log warnings for missing elements
2. **Inspect State:** Access module state via browser console:
   ```javascript
   // Portfolio holdings
   // (If exposed via window or accessible via module scope)
   
   // Trading state (if exposed)
   window.tradingState
   ```
3. **Chart Debugging:** Access charts via `window.charts[chartName]`
4. **Network Tab:** Verify API calls are made and responses are correct

---

**End of Documentation**

For questions or issues, refer to code comments in respective module files. Each module has inline documentation explaining integration points and data shapes.

