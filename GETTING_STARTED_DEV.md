# Getting Started – Developer Guide

**Quick integration guide for developers connecting real APIs to AlphaBoardFX.**

For complete technical details, see `DEVELOPER_DOCUMENTATION.md`. This guide provides the minimal steps to get your first real API integrated.

---

## Project Layout

```
alphaboardfx-demo-kit/
├── index.alpha.html          # Main dashboard
├── landing.html              # Landing page
├── js/
│   ├── app.js                # Main orchestrator
│   ├── charts.js             # Chart helpers
│   ├── marketData.module.js  # Market section
│   ├── topTables.module.js   # Market tables
│   ├── portfolio.module.js   # Portfolio section
│   ├── trading.module.js     # Trading workspace
│   └── liveData.module.js    # Live data feeds
├── style.css                 # Global styles
└── assets/icons/crypto/      # Coin icons
```

---

## Running Locally

### Python 3
```bash
python3 -m http.server 8000
```

### Node.js (http-server)
```bash
npx http-server -p 8000
```

### PHP
```bash
php -S localhost:8000
```

Then open: `http://localhost:8000/index.alpha.html`

---

## First Integration Checklist

### Step 1: Open Market Data Module

**File:** `js/marketData.module.js`

**Find:** `loadTop100FromApi()` function (around line 141)

**Current code:**
```javascript
async function loadTop100FromApi() {
  return null; // Uses mock data
}
```

### Step 2: Replace with Real API Call

**Replace with:**
```javascript
async function loadTop100FromApi() {
  try {
    const response = await fetch('YOUR_API_URL/markets');
    const data = await response.json();
    
    // Map your API response to the expected shape
    return data.map(coin => ({
      id: coin.id || coin.symbol.toLowerCase(),
      name: coin.name,
      symbol: coin.symbol.toUpperCase(),
      price: coin.price || coin.current_price,
      change24h: coin.change_24h || coin.price_change_percentage_24h,
      change7d: coin.change_7d || coin.price_change_percentage_7d,
      change30d: coin.change_30d || coin.price_change_percentage_30d,
      marketCap: coin.market_cap,
      volume24h: coin.volume_24h,
      segment: coin.category || null
    }));
  } catch (error) {
    console.error('Market data fetch failed:', error);
    return null; // Falls back to mock data
  }
}
```

### Step 3: Test Market Section

1. Save file
2. Refresh browser
3. Navigate to Market section
4. Verify real data appears in Top Gainers/Losers/Trending lists
5. Check Market Overview tables show your data

### Step 4: Verify Data Shape

Your API response should map to this structure:
- `id`: string (unique identifier)
- `name`: string (full coin name)
- `symbol`: string (ticker, e.g., "BTC")
- `price`: number (current price in USD)
- `change24h`: number (24h change percentage)
- `change7d`: number (7d change percentage)
- `change30d`: number (30d change percentage)
- `marketCap`: number (market capitalization)
- `volume24h`: number (24h trading volume)
- `segment`: string | null (category: "L1", "DeFi", "Meme", "AI", or null)

### Step 5: Handle Errors Gracefully

The current code returns `null` on error, which falls back to mock data. This is fine for development. For production, consider:
- Showing error toast notifications
- Displaying "Unable to load data" message
- Retrying failed requests

---

## Next Steps

### Portfolio Integration

**File:** `js/portfolio.module.js`

**See:** `DEVELOPER_DOCUMENTATION.md` → "Modules Detail" → "portfolio.module.js"

**Key points:**
- Replace `holdings` array (line 64) with API fetch
- Update "Add Coin" handler (line 703) to POST to your backend
- Map API response to: `{ symbol, amount, buy, current, change24h }`

### Trading Integration

**File:** `js/trading.module.js`

**See:** `DEVELOPER_DOCUMENTATION.md` → "Modules Detail" → "trading.module.js"

**Key points:**
- Use `updateTradingWorkspace(mappedData)` to push real data
- Map your API response to the `tradingState` shape
- Connect Quick Order form submit (line 380) to your order placement API

### Live Data Integration

**File:** `js/liveData.module.js`

**See:** `DEVELOPER_DOCUMENTATION.md` → "Modules Detail" → "liveData.module.js"

**Key points:**
- Replace `fetchSimplePrices()` (line 26) with real price API
- Set up WebSocket or polling for real-time updates
- Update watchlist price elements: `#btc-price`, `#eth-price`, `#sol-price`

---

## Deep Links to Full Documentation

### Market Data Integration
**`DEVELOPER_DOCUMENTATION.md` → "Data Model & API Integration Points" → "Market Data Model"**

Complete data shape, field mappings, and integration examples.

### Portfolio Integration
**`DEVELOPER_DOCUMENTATION.md` → "Modules Detail" → "portfolio.module.js"**

Portfolio holdings data model, risk metrics integration, Fear & Greed API.

### Trading Integration
**`DEVELOPER_DOCUMENTATION.md` → "Modules Detail" → "trading.module.js"**

Trading state model, `updateTradingWorkspace()` usage, order placement.

### Charts & Visualizations
**`DEVELOPER_DOCUMENTATION.md` → "Charts & Visualizations"**

All 9 charts, data formats, update methods, chart instance access.

### Live Updates
**`DEVELOPER_DOCUMENTATION.md` → "Modules Detail" → "liveData.module.js"**

Live data feed setup, WebSocket patterns, polling intervals.

### Data Models Reference
**`DEVELOPER_DOCUMENTATION.md` → "Data Model & API Integration Points"**

Complete TypeScript-style interfaces for all data structures.

---

## Common Integration Patterns

### Polling Pattern
```javascript
// Update every 5 seconds
setInterval(async () => {
  const data = await fetchMarketData();
  // Update display
}, 5000);
```

### WebSocket Pattern
```javascript
const ws = new WebSocket('wss://your-api.com/stream');
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  updateTradingWorkspace(data);
};
```

### Event-Driven Pattern
```javascript
window.addEventListener('portfolio-updated', (e) => {
  holdings = e.detail.holdings;
  fullRender();
});
```

See `DEVELOPER_DOCUMENTATION.md` → "Getting Started" → "Common Integration Patterns" for more examples.

---

## Troubleshooting

### Data Not Appearing

1. Check browser console for errors
2. Verify API response format matches expected shape
3. Check network tab to confirm API calls are made
4. Verify data mapping in your integration code

### Charts Not Rendering

1. Check `window.charts` object in console
2. Verify canvas elements exist in DOM
3. Check for Chart.js errors in console
4. Ensure data arrays are not empty

### Module Not Loading

1. Check ES module imports in `app.js`
2. Verify file paths are correct
3. Check browser console for module loading errors
4. Ensure you're using a static server (not file:// protocol)

---

## Quick Reference

| Task | File | Function/Location |
|------|------|-------------------|
| Market data | `js/marketData.module.js` | `loadTop100FromApi()`, line 141 |
| Portfolio holdings | `js/portfolio.module.js` | `holdings` array, line 64 |
| Trading data | `js/trading.module.js` | `updateTradingWorkspace()` |
| Live prices | `js/liveData.module.js` | `fetchSimplePrices()`, line 26 |
| Add coin | `js/portfolio.module.js` | Save button handler, line 703 |
| Place order | `js/trading.module.js` | Form submit handler, line 380 |

---

**Ready for full documentation?** See `DEVELOPER_DOCUMENTATION.md` for complete technical reference.

