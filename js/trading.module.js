/**
 * trading.module.js
 * -----------------
 * Responsible for the Trading workspace section:
 * - Order flow chart and metrics
 * - Flow summary and details
 * - Open positions table
 * - Recent orders table
 * - Trade stats (session metrics)
 * - Order book display
 * - Quick order form
 * - Trading metrics bar
 *
 * Public API:
 * - initTradingWorkspace(): Render initial state using mock data
 * - updateTradingWorkspace(nextData): Re-render using external data
 *
 * Buyers:
 * - Map your API responses into the `tradingState` shape below
 *   and call updateTradingWorkspace(mappedData) as new data arrives.
 * - The Quick Order form currently adds mock positions; replace with real API calls.
 */

// ============================================================================
// TRADING STATE - All mock data for the trading workspace
// ============================================================================

const tradingState = {
  // Session KPIs
  sessionPL: 36200,
  sessionPLPct: 4.65,
  winRate: 68,
  tradesCount: 24,
  maxDrawdown: -5.4,

  // Trade Stats
  avgTradeSize: 0.42,
  avgRR: 1.8,
  bestTradePct: 12.4,
  worstTradePct: -3.1,

  // Order Flow Metrics
  orderFlow: {
    netFlow: '+12.3 BTC',
    buySellRatio: '1.8 : 1',
    maxBar: '36.0k',
    buyVolume: 68,
    sellVolume: 32,
    barsCounted: 24
  },

  // Flow Details (per bar)
  flowDetails: [
    { time: '09:00', netFlow: '+3.2 BTC', ratio: '1.6 : 1', positive: true },
    { time: '10:00', netFlow: '+2.1 BTC', ratio: '1.4 : 1', positive: true },
    { time: '11:00', netFlow: '‑0.8 BTC', ratio: '0.9 : 1', positive: false },
    { time: '12:00', netFlow: '+4.5 BTC', ratio: '2.1 : 1', positive: true },
    { time: '13:00', netFlow: '+2.3 BTC', ratio: '1.5 : 1', positive: true }
  ],

  // Open Positions
  openPositions: [
    { asset: 'BTC · USD', side: 'Long', size: 0.85, entry: 41200, plPct: 12.4 },
    { asset: 'ETH · USD', side: 'Short', size: 5.0, entry: 2750, plPct: -3.1 },
    { asset: 'SOL · USD', side: 'Long', size: 45, entry: 98.50, plPct: 2.8 }
  ],

  // Recent Orders
  recentOrders: [
    { time: '14:23', asset: 'BTC · USD', side: 'Buy', size: 0.25, price: 43500 },
    { time: '13:45', asset: 'ETH · USD', side: 'Sell', size: 2.0, price: 2920 },
    { time: '12:10', asset: 'SOL · USD', side: 'Buy', size: 25, price: 100.50 },
    { time: '11:32', asset: 'BTC · USD', side: 'Buy', size: 0.15, price: 43200 },
    { time: '10:24', asset: 'BTC · USD', side: 'Sell', size: 0.10, price: 43800 },
    { time: '09:51', asset: 'SOL · USD', side: 'Sell', size: 150, price: 98.4 }
  ],

  // Order Book
  orderbook: [
    { side: 'Bid', price: 43780, size: 0.45 },
    { side: 'Bid', price: 43760, size: 0.80 },
    { side: 'Bid', price: 43740, size: 1.20 },
    { side: 'Ask', price: 43820, size: 0.50 },
    { side: 'Ask', price: 43840, size: 0.95 },
    { side: 'Ask', price: 43860, size: 1.10 }
  ],

  // Metrics Bar
  metricsBar: {
    volume24h: '$2.4B',
    activeOrders: 12,
    avgSpread: '0.02%',
    liquidity: 'High'
  }
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function formatUsd(v) {
  return '$' + v.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatPct(v) {
  const sign = v >= 0 ? '+' : '';
  return sign + v.toFixed(2) + '%';
}

// ============================================================================
// RENDER FUNCTIONS
// ============================================================================

/**
 * Render session KPIs (Session P/L, Win Rate, Trades Count, Max Drawdown)
 */
function renderTradingKpis() {
  const { sessionPL, sessionPLPct, winRate, tradesCount, maxDrawdown } = tradingState;

  const plEl = document.getElementById('tr-sess-pl');
  const plPctEl = document.getElementById('tr-sess-pl-pct');
  if (plEl && plPctEl) {
    plEl.textContent = formatUsd(sessionPL);
    plPctEl.textContent = formatPct(sessionPLPct);
    plEl.classList.toggle('positive', sessionPLPct >= 0);
    plEl.classList.toggle('negative', sessionPLPct < 0);
  }

  const winEl = document.getElementById('tr-win-rate');
  if (winEl) winEl.textContent = winRate + '%';

  const countEl = document.getElementById('tr-trades-count');
  if (countEl) countEl.textContent = String(tradesCount);

  const ddEl = document.getElementById('tr-max-dd');
  if (ddEl) ddEl.textContent = maxDrawdown.toFixed(1) + '%';
}

/**
 * Render trade stats (Avg trade size, Avg R:R, Best/Worst trade P/L)
 */
function renderTradeStats() {
  const { avgTradeSize, avgRR, bestTradePct, worstTradePct } = tradingState;

  const avgSizeEl = document.getElementById('tr-avg-size');
  if (avgSizeEl) avgSizeEl.textContent = avgTradeSize.toFixed(2);

  const avgRrEl = document.getElementById('tr-avg-rr');
  if (avgRrEl) avgRrEl.textContent = avgRR.toFixed(1);

  const bestEl = document.getElementById('tr-best-trade');
  if (bestEl) bestEl.textContent = formatPct(bestTradePct);

  const worstEl = document.getElementById('tr-worst-trade');
  if (worstEl) worstEl.textContent = formatPct(worstTradePct);
}

/**
 * Render order flow metrics (Net flow, Buy/Sell ratio, Max bar)
 * Updates the inline metrics under the order flow chart
 */
function renderOrderFlowMetrics() {
  const { orderFlow } = tradingState;
  
  const metricsWrap = document.querySelector('.orderflow-metrics');
  if (!metricsWrap) return;

  const ofValues = metricsWrap.querySelectorAll('.of-value');
  if (ofValues.length >= 3) {
    ofValues[0].textContent = orderFlow.netFlow;
    ofValues[0].className = 'of-value ' + (orderFlow.netFlow.startsWith('+') ? 'positive' : 'negative');
    ofValues[1].textContent = orderFlow.buySellRatio;
    ofValues[2].textContent = orderFlow.maxBar;
  }
}

/**
 * Render flow summary table
 */
function renderFlowSummary() {
  const { orderFlow } = tradingState;
  const tbody = document.querySelector('#tr-flow-summary tbody');
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td>Total net flow</td>
      <td class="${orderFlow.netFlow.startsWith('+') ? 'positive' : 'negative'}">${orderFlow.netFlow}</td>
    </tr>
    <tr>
      <td>Buy volume</td>
      <td>${orderFlow.buyVolume}%</td>
    </tr>
    <tr>
      <td>Sell volume</td>
      <td>${orderFlow.sellVolume}%</td>
    </tr>
    <tr>
      <td>Bars counted</td>
      <td>${orderFlow.barsCounted}</td>
    </tr>
  `;
}

/**
 * Render flow details table (per-bar breakdown)
 */
function renderFlowDetails() {
  const { flowDetails } = tradingState;
  const tbody = document.querySelector('#tr-flow-details tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  flowDetails.forEach(row => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${row.time}</td>
      <td class="${row.positive ? 'positive' : 'negative'}">${row.netFlow}</td>
      <td>${row.ratio}</td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Render open positions table
 */
function renderOpenPositions() {
  const { openPositions } = tradingState;
  const tbody = document.querySelector('#table-positions tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  openPositions.forEach(p => {
    const tr = document.createElement('tr');
    const plClass = p.plPct >= 0 ? 'market-table-change-pos' : 'market-table-change-neg';
    
    // Extract base symbol from asset (e.g., "BTC · USD" -> "BTC")
    const baseSymbol = p.asset.split('·')[0].trim();
    const iconSrc = window.getCoinIconPath ? window.getCoinIconPath(baseSymbol) : null;
    const assetCell = iconSrc
      ? `<td class="asset-cell">
           <img class="asset-icon" src="${iconSrc}" alt="${baseSymbol}" />
           <span class="asset-symbol">${p.asset}</span>
         </td>`
      : `<td class="asset-cell">
           <img class="asset-icon" style="display: none;" alt="" />
           <span class="asset-symbol asset-badge">${p.asset}</span>
         </td>`;
    
    tr.innerHTML = `
      ${assetCell}
      <td class="${plClass}">${p.side}</td>
      <td>${p.size}</td>
      <td>${formatUsd(p.entry)}</td>
      <td class="${plClass}">${formatPct(p.plPct)}</td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Render recent orders table
 */
function renderRecentOrders(highlightIndex = null) {
  const { recentOrders } = tradingState;
  const tbody = document.querySelector('#table-orders tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  recentOrders.forEach((o, idx) => {
    const tr = document.createElement('tr');
    const sideClass = o.side === 'Buy' ? 'market-table-change-pos' : 'market-table-change-neg';
    
    // Extract base symbol from asset (e.g., "BTC · USD" -> "BTC")
    const baseSymbol = o.asset.split('·')[0].trim();
    const iconSrc = window.getCoinIconPath ? window.getCoinIconPath(baseSymbol) : null;
    const assetCell = iconSrc
      ? `<td class="asset-cell">
           <img class="asset-icon" src="${iconSrc}" alt="${baseSymbol}" />
           <span class="asset-symbol">${o.asset}</span>
         </td>`
      : `<td class="asset-cell">
           <img class="asset-icon" style="display: none;" alt="" />
           <span class="asset-symbol asset-badge">${o.asset}</span>
         </td>`;
    
    tr.innerHTML = `
      <td>${o.time}</td>
      ${assetCell}
      <td class="${sideClass}">${o.side}</td>
      <td>${o.size}</td>
      <td>${formatUsd(o.price)}</td>
    `;
    if (highlightIndex !== null && idx === highlightIndex) {
      tr.classList.add('tr-row-flash');
      setTimeout(() => tr.classList.remove('tr-row-flash'), 650);
    }
    tbody.appendChild(tr);
  });
}

/**
 * Render order book table
 */
function renderOrderbook() {
  const { orderbook } = tradingState;
  const tbody = document.querySelector('#tr-orderbook tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  orderbook.forEach(l => {
    const tr = document.createElement('tr');
    const sideClass = l.side === 'Bid' ? 'market-table-change-pos' : 'market-table-change-neg';
    tr.innerHTML = `
      <td class="${sideClass}">${l.side}</td>
      <td>${formatUsd(l.price)}</td>
      <td>${l.size}</td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Render trading metrics bar (Volume 24h, Active orders, Avg spread, Liquidity)
 */
function renderMetricsBar() {
  const { metricsBar } = tradingState;
  
  const activeOrdersEl = document.getElementById('tr-active-orders');
  if (activeOrdersEl) activeOrdersEl.textContent = String(metricsBar.activeOrders);
  
  // Note: Other metrics bar values are static in HTML. If you want to make them dynamic,
  // add IDs to those elements and update them here.
}

// ============================================================================
// QUICK ORDER FORM
// ============================================================================

/**
 * Bind quick order form event handlers
 */
function bindQuickOrder() {
  const form = document.getElementById('tr-quick-order');
  if (!form) return;

  const sideBtns = form.querySelectorAll('.qo-side');
  let currentSide = 'BUY';

  const sizeInput = document.getElementById('tr-size');
  const sizeBtns = form.querySelectorAll('.qo-size-buttons button');

  const MOCK_BALANCE = 100000; // USD
  const RISK_PER_TRADE = 0.01; // 1%

  // Size percentage buttons
  sizeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (!sizeInput) return;
      const pct = Number(btn.dataset.pct || '0') / 100;
      const riskUsd = MOCK_BALANCE * RISK_PER_TRADE * pct;
      const price = Number(document.getElementById('tr-price')?.value || 0) || 1;
      sizeInput.value = (riskUsd / price).toFixed(4);
    });
  });

  // Side toggle
  sideBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentSide = btn.dataset.side;
      sideBtns.forEach(b => b.classList.toggle('active', b === btn));
    });
  });

  // Form submit - create mock order
  form.addEventListener('submit', e => {
    e.preventDefault();

    const pair = document.getElementById('tr-pair')?.value || 'BTC · USD';
    const size = Number(document.getElementById('tr-size')?.value || 0);
    const price = Number(document.getElementById('tr-price')?.value || 0);

    if (!size || !price) return;

    const now = new Date();
    const time = now.toTimeString().slice(0, 5);

    // Add to recent orders
    tradingState.recentOrders.unshift({
      time,
      asset: pair,
      side: currentSide === 'BUY' ? 'Buy' : 'Sell',
      size,
      price
    });
    if (tradingState.recentOrders.length > 20) tradingState.recentOrders.pop();

    // Add mock position
    const plPct = (Math.random() - 0.3) * 15;
    tradingState.openPositions.push({
      asset: pair,
      side: currentSide === 'BUY' ? 'Long' : 'Short',
      size,
      entry: price,
      plPct
    });
    if (tradingState.openPositions.length > 15) tradingState.openPositions.shift();

    // Update counts
    tradingState.tradesCount++;
    tradingState.metricsBar.activeOrders++;

    // Re-render
    renderRecentOrders(0);
    renderOpenPositions();
    renderTradingKpis();
    renderMetricsBar();

    // Clear TP/SL inputs
    const tp = document.getElementById('tr-tp');
    const sl = document.getElementById('tr-sl');
    if (tp) tp.value = '';
    if (sl) sl.value = '';
  });
}

// ============================================================================
// PUBLIC API
// ============================================================================

/**
 * Initialize the trading workspace with mock data.
 * Call this on page load or when navigating to the Trading section.
 */
export function initTradingWorkspace() {
  renderTradingKpis();
  renderTradeStats();
  renderOrderFlowMetrics();
  renderFlowSummary();
  renderFlowDetails();
  renderOpenPositions();
  renderRecentOrders();
  renderOrderbook();
  renderMetricsBar();
  bindQuickOrder();
}

/**
 * Update the trading workspace with new data.
 * 
 * Buyers: Call this function when you receive new data from your API.
 * The nextData object should match the structure of tradingState.
 * Only include the properties you want to update.
 * 
 * @param {Partial<typeof tradingState>} nextData - New data to merge
 */
export function updateTradingWorkspace(nextData) {
  // Merge new data into trading state
  Object.assign(tradingState, nextData);
  
  // Re-render all components
  renderTradingKpis();
  renderTradeStats();
  renderOrderFlowMetrics();
  renderFlowSummary();
  renderFlowDetails();
  renderOpenPositions();
  renderRecentOrders();
  renderOrderbook();
  renderMetricsBar();
}

// Legacy export for backward compatibility
export { initTradingWorkspace as initTrading };
