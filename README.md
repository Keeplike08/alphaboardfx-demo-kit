# AlphaBoardFX

**Premium Trading & Portfolio Dashboard Template**

AlphaBoardFX is a complete front-end dashboard template for cryptocurrency trading platforms, portfolio management, and market analytics. Built with vanilla HTML/CSS/JavaScript and Chart.js, it provides a production-ready UI that you can connect to your own APIs and backend services.

---

## What's Included

### Dashboard Sections

- **Dashboard** – Portfolio overview, market KPIs, watchlist, recent activity, smart insights
- **Market** – Market data tables, top gainers/losers, trending assets, segment filters, search
- **Portfolio** – Holdings management, analytics charts, risk metrics, P/L tracking, Fear & Greed gauge
- **Trading** – Order flow visualization, position management, order book, quick order form
- **History** – Trade history, performance charts
- **Analytics** – Strategy performance, backtesting results, strategy comparison
- **Calculator** – Position sizing and P/L calculators
- **Alerts** – Alert management and templates
- **Profile & Settings** – User settings and account management

### Technical Stack

- Vanilla JavaScript (ES6+) with native ES Modules
- Chart.js 4.4.0 for data visualizations
- No bundler, no framework – runs directly in modern browsers
- Responsive design with dark/light theme toggle
- Premium UI with glassmorphism effects and neon accents

### Files & Modules

- `index.alpha.html` – Main dashboard application
- `landing.html` – Landing/marketing page
- `js/app.js` – Main orchestrator and routing
- `js/charts.js` – Chart helpers and global chart instances
- `js/marketData.module.js` – Market section + Dashboard widgets
- `js/topTables.module.js` – Market Overview tables
- `js/portfolio.module.js` – Portfolio section
- `js/trading.module.js` – Trading workspace
- `js/liveData.module.js` – Live data feed manager
- `style.css` – Global stylesheet

See `DEVELOPER_DOCUMENTATION.md` for complete technical details.

---

## Quick Start

### 1. Run Local Server

**Python 3:**
```bash
python3 -m http.server 8000
```

**Node.js:**
```bash
npx http-server -p 8000
```

**PHP:**
```bash
php -S localhost:8000
```

### 2. Open in Browser

- **Landing page:** `http://localhost:8000/landing.html`
- **Dashboard:** `http://localhost:8000/index.alpha.html`

---

## Using the Demo

### Navigation

- Click sidebar links to switch between sections
- Use keyboard shortcuts:
  - `d` – Dashboard
  - `m` – Market
  - `p` – Portfolio
  - `t` – Trading
  - `h` – History
  - `a` – Analytics
  - `c` – Calculator
  - `l` – Alerts
  - `s` – Settings

### Demo Flow

1. Start at `landing.html` (optional landing page)
2. Navigate to `index.alpha.html` (main dashboard)
3. Explore sections via sidebar or keyboard shortcuts
4. Test interactions:
   - Market: Toggle timeframes (24h/7d/30d), search, export CSV
   - Portfolio: Add coin, clear all, export CSV
   - Trading: Place mock orders, view positions

### Features to Try

- **Theme toggle** – Switch between dark and light modes (sidebar)
- **Global search** – Search assets across Market and Portfolio sections
- **Global export** – Export tables to CSV (context-aware per section)
- **Onboarding tour** – First-time user walkthrough (auto-starts on first visit)

---

## Connecting Real APIs

This template is **front-end only** with mock data. To connect real APIs:

### High-Level Integration Points

1. **Market Data** → `js/marketData.module.js`
   - Replace `loadTop100FromApi()` function
   - Map API response to coin data shape

2. **Portfolio Holdings** → `js/portfolio.module.js`
   - Replace `holdings` array initialization
   - Connect "Add Coin" modal to your backend

3. **Trading Data** → `js/trading.module.js`
   - Use `updateTradingWorkspace()` function to push real data
   - Connect Quick Order form to your order placement API

4. **Live Prices** → `js/liveData.module.js`
   - Replace `fetchSimplePrices()` function
   - Set up WebSocket or polling for real-time updates

See `GETTING_STARTED_DEV.md` for a quick integration guide, or `DEVELOPER_DOCUMENTATION.md` for complete technical documentation.

---

## Important Notes

### Front-End Only

- **No backend included** – This is a static HTML/CSS/JS template
- **No authentication** – You'll need to implement your own auth system
- **No broker integration** – Connect to your exchange/trading API
- **Mock data only** – All data is simulated for demo purposes

### Browser Support

- Modern browsers with ES6+ and ES Module support
- Chrome 61+, Firefox 60+, Safari 10.1+, Edge 79+

### Requirements

- Static file server (any local server works)
- Modern browser with JavaScript enabled
- No build step or dependencies installation required

---

## Documentation

- **`DEVELOPER_DOCUMENTATION.md`** – Complete technical reference for developers
- **`GETTING_STARTED_DEV.md`** – Quick integration guide
- **`REVIEW_ASSESSMENT.md`** – Code quality and functionality assessment

---

## Support

For integration questions, refer to the developer documentation files. Each module includes inline code comments explaining integration points and data structures.

