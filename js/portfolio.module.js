/**
 * portfolio.module.js
 * -------------------
 * Controls the entire Portfolio section and all its widgets.
 *
 * Portfolio Section Features:
 * - Portfolio KPIs (Total Value, P/L, Invested, Holdings count)
 * - Portfolio Analytics:
 *   - Distribution donut chart (by asset allocation)
 *   - Holdings Value bar chart
 *   - Risk & Allocation metrics (top asset share, top 3 assets, diversification score)
 * - Holdings table with search/filter/remove functionality
 * - Top Signals panel (largest position, best/worst P/L %)
 * - Fear & Greed gauge (from external API)
 * - P/L Timeline chart (last 30 days)
 * - Risk Metrics panel (Volatility, Max Drawdown, Sharpe ratio, Correlation vs BTC)
 * - Add coin modal (manual position entry)
 * - CSV export functionality
 *
 * Public API:
 * - initPortfolio(): Initializes and renders all Portfolio widgets with mock holdings data
 *
 * Buyers - How to plug in real API data:
 * 1. Replace the `holdings` array (line ~30) with data from your API/database.
 *    Required shape: { symbol, amount, buy, current, change24h }
 *    - symbol: string (e.g., 'BTC')
 *    - amount: number (quantity held)
 *    - buy: number (average buy price in USD)
 *    - current: number (current market price in USD)
 *    - change24h: number (24h price change percentage)
 *
 * 2. To load holdings from API, modify initPortfolio() to:
 *    - Fetch holdings from your backend/exchange API
 *    - Map API response to the holdings array shape above
 *    - Call fullRender() after loading
 *
 * 3. Update calcMetrics() (line ~97) if you need custom KPI calculations
 *
 * 4. Update calcRiskMetrics() (line ~112) to use real volatility/correlation data
 *
 * 5. Replace updateRiskMetricsMock() (line ~41) with real risk calculations:
 *    - Volatility 30D: calculate from historical price data
 *    - Max Drawdown: find largest peak-to-trough decline
 *    - Sharpe ratio: (returns - risk-free rate) / volatility
 *    - Correlation vs BTC: calculate correlation coefficient
 *
 * 6. The Add Coin modal (pf-add-modal) currently adds to the local holdings array.
 *    To integrate with your API:
 *    - Modify the save button handler (line ~443) to POST to your backend
 *    - Update holdings array after successful API response
 *
 * 7. CSV export (exportCsv function, line ~363) can be extended with more fields
 *    or changed to export to your database/cloud storage.
 *
 * State Management:
 * - Holdings are stored in the `holdings` array (module-level variable)
 * - Charts are stored in `distChart` and `valueChart` variables
 * - P/L Timeline chart is created/managed by charts.js (window.charts.pfPL)
 */

// js/portfolio.module.js
// Prosty lokalny tracker portfela: holdings + KPI + wykresy + CSV

let holdings = [
  { symbol: 'BTC', amount: 1.2, buy: 28000, current: 43000, change24h: 3.5 },
  { symbol: 'ETH', amount: 8, buy: 1600, current: 2900, change24h: 2.1 },
  { symbol: 'SOL', amount: 120, buy: 35, current: 100, change24h: -1.4 }
];

let distChart = null;
let valueChart = null;

/* --- Portfolio State (including Fear & Greed sentiment) --- */

// Initialize portfolio state with mock sentiment data
// Buyers: Replace this with real Fear & Greed index from your API
const portfolioState = {
  sentiment: {
    index: 12,
    label: 'Extreme fear'
  }
};

// Helper to classify sentiment value (can also use window.classifyFearGreed if available)
function classifySentiment(value) {
  const v = Math.max(0, Math.min(100, value || 0));
  if (v <= 24) return 'Extreme fear';
  if (v <= 49) return 'Fear';
  if (v <= 74) return 'Greed';
  return 'Extreme greed';
}

// Initialize sentiment label from index
portfolioState.sentiment.label = classifySentiment(portfolioState.sentiment.index);

/* --- MOCK: dodatkowe Risk Metrics + Top Signals --- */

function updateRiskMetricsMock() {
  const volEl  = document.getElementById('pf-risk-vol');
  const mddEl  = document.getElementById('pf-risk-mdd');
  const shEl   = document.getElementById('pf-risk-sharpe');
  const corrEl = document.getElementById('pf-risk-corr-btc');

  if (!volEl || !mddEl || !shEl || !corrEl) return;

  volEl.textContent  = '38.4%';
  mddEl.textContent  = '-21.7%';
  shEl.textContent   = '0.92';
  corrEl.textContent = '0.74';
}

function updateTopSignalsMock(positions) {
  const largestAssetEl = document.getElementById('pf-sig-largest-asset');
  const largestSizeEl  = document.getElementById('pf-sig-largest-size');
  const bestAssetEl    = document.getElementById('pf-sig-best-asset');
  const bestPlEl       = document.getElementById('pf-sig-best-pl');
  const worstAssetEl   = document.getElementById('pf-sig-worst-asset');
  const worstPlEl      = document.getElementById('pf-sig-worst-pl');

  if (!positions || !positions.length || !largestAssetEl) return;

  const byValue = [...positions].sort((a, b) => b.valueUsd - a.valueUsd);
  const byPl    = [...positions].sort((a, b) => b.plPct - a.plPct);

  const largest = byValue[0];
  const best    = byPl[0];
  const worst   = byPl[byPl.length - 1];

  if (largest) {
    largestAssetEl.textContent = largest.symbol;
    largestSizeEl.textContent  = formatUsd(largest.valueUsd);
  }
  if (best) {
    bestAssetEl.textContent = best.symbol;
    bestPlEl.textContent    = best.plPct.toFixed(2) + '%';
  }
  if (worst) {
    worstAssetEl.textContent = worst.symbol;
    worstPlEl.textContent    = worst.plPct.toFixed(2) + '%';
  }
}

/* --- Utility --- */

function formatUsd(v) {
  return '$' + v.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/* --- KPI + Risk & Allocation --- */

function calcMetrics() {
  let invested = 0;
  let value = 0;

  holdings.forEach(h => {
    invested += h.amount * h.buy;
    value += h.amount * h.current;
  });

  const pl = value - invested;
  const plPct = invested > 0 ? (pl / invested) * 100 : 0;

  return { invested, value, pl, plPct, count: holdings.length };
}

function calcRiskMetrics() {
  const totalValue = holdings.reduce((sum, h) => sum + h.amount * h.current, 0);
  if (totalValue === 0 || holdings.length === 0) {
    return { top1Share: 0, top3Share: 0, divScore: 0 };
  }

  const weights = holdings
    .map(h => (h.amount * h.current) / totalValue)
    .sort((a, b) => b - a);

  const top1Share = weights[0] || 0;
  const top3Share = (weights[0] || 0) + (weights[1] || 0) + (weights[2] || 0);

  const hhi = weights.reduce((s, w) => s + w * w, 0);
  const divScore = Math.max(0, Math.min(100, Math.round((1 - hhi) * 100)));

  return { top1Share, top3Share, divScore };
}

function renderKpi() {
  const { invested, value, pl, plPct, count } = calcMetrics();

  document.getElementById('pf-total-value').textContent = formatUsd(value);
  const plEl = document.getElementById('pf-pl');
  plEl.textContent = formatUsd(pl);
  plEl.classList.toggle('positive', pl >= 0);
  plEl.classList.toggle('negative', pl < 0);

  document.getElementById('pf-pl-percent').textContent = plPct.toFixed(2) + '%';
  document.getElementById('pf-invested').textContent = formatUsd(invested);
  document.getElementById('pf-holdings-count').textContent = String(count);

  // RISK & ALLOCATION (górny panel)
  const { top1Share, top3Share, divScore } = calcRiskMetrics();
  const elTop1 = document.getElementById('pf-top1-share');
  const elTop3 = document.getElementById('pf-top3-share');
  const elDiv  = document.getElementById('pf-div-score');

  if (elTop1) elTop1.textContent = (top1Share * 100).toFixed(1) + '%';
  if (elTop3) elTop3.textContent = (top3Share * 100).toFixed(1) + '%';
  if (elDiv) {
    elDiv.textContent = divScore + '/100';
    elDiv.classList.remove('low','medium','high');
    if (divScore < 40) elDiv.classList.add('low');
    else if (divScore < 70) elDiv.classList.add('medium');
    else elDiv.classList.add('high');
  }

  // Update progress bars
  const elTop1Progress = document.getElementById('pf-top1-progress');
  const elTop3Progress = document.getElementById('pf-top3-progress');
  if (elTop1Progress) elTop1Progress.style.width = (top1Share * 100) + '%';
  if (elTop3Progress) elTop3Progress.style.width = (top3Share * 100) + '%';
}

/* --- Tabela holdings + Top Signals --- */

function renderTable(filterText = '', maxRows = 25) {
  const tbody = document.querySelector('#pf-holdings-table tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  const q = filterText.trim().toLowerCase();
  const positionsForSignals = [];

  let rows = holdings.map(h => {
    const value = h.amount * h.current;
    const invested = h.amount * h.buy;
    const pl = value - invested;
    const plPct = invested > 0 ? (pl / invested) * 100 : 0;
    return { ...h, value, invested, pl, plPct };
  });

  if (q) {
    rows = rows.filter(r => r.symbol.toLowerCase().includes(q));
  }

  rows.slice(0, maxRows).forEach((row, idx) => {
    positionsForSignals.push({
      symbol: row.symbol,
      valueUsd: row.value,
      plPct: row.plPct
    });

    const tr = document.createElement('tr');

    // Build asset cell with icon
    const iconSrc = window.getCoinIconPath ? window.getCoinIconPath(row.symbol) : null;
    const assetCell = iconSrc
      ? `<td class="asset-cell">
           <img class="asset-icon" src="${iconSrc}" alt="${row.symbol}" />
           <span class="asset-symbol">${row.symbol}</span>
         </td>`
      : `<td class="asset-cell">
           <img class="asset-icon" style="display: none;" alt="" />
           <span class="asset-symbol asset-badge">${row.symbol}</span>
         </td>`;

    tr.innerHTML = `
      ${assetCell}
      <td>${row.amount}</td>
      <td>${formatUsd(row.buy)}</td>
      <td>${formatUsd(row.current)}</td>
      <td class="${row.change24h >= 0 ? 'market-table-change-pos' : 'market-table-change-neg'}">
        ${row.change24h.toFixed(2)}%
      </td>
      <td>${formatUsd(row.value)}</td>
      <td class="${row.pl >= 0 ? 'market-table-change-pos' : 'market-table-change-neg'}">
        ${formatUsd(row.pl)}
      </td>
      <td class="${row.pl >= 0 ? 'market-table-change-pos' : 'market-table-change-neg'}">
        ${row.plPct.toFixed(2)}%
      </td>
      <td>
        <button class="btn-link pf-remove" data-index="${idx}">Remove</button>
      </td>
    `;

    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.pf-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = Number(btn.getAttribute('data-index'));
      holdings.splice(i, 1);
      fullRender();
    });
  });

  // uzupełnij panel Top Signals
  updateTopSignalsMock(positionsForSignals);
}

/* --- Wykresy Distribution + Value --- */

function renderCharts() {
  const ctxDist = document.getElementById('pf-distribution-chart');
  const ctxValue = document.getElementById('pf-value-chart');
  if (!ctxDist || !ctxValue) return;

  const labels = holdings.map(h => h.symbol);
  const values = holdings.map(h => h.amount * h.current);

  if (distChart) distChart.destroy();
  if (valueChart) valueChart.destroy();

  distChart = new Chart(ctxDist, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: ['#f59e0b', '#6366f1', '#10b981', '#f97316', '#ec4899'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      layout: {
        padding: 8
      }
    }
  });

  // Render custom legend below donut
  const legendEl = document.getElementById('distribution-legend');
  if (legendEl) {
    legendEl.innerHTML = '';
    const total = values.reduce((a, b) => a + b, 0);
    const colors = ['#f59e0b', '#6366f1', '#10b981', '#f97316', '#ec4899'];
    
    labels.forEach((label, idx) => {
      const value = values[idx];
      const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
      const item = document.createElement('div');
      item.className = 'distribution-legend-item';
      item.innerHTML = `
        <span class="distribution-legend-color" style="background-color: ${colors[idx]}"></span>
        <span class="distribution-legend-label">${label}</span>
        <span class="distribution-legend-value">${percentage}%</span>
      `;
      legendEl.appendChild(item);
    });
  }

  valueChart = new Chart(ctxValue, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Value (USD)',
        data: values,
        backgroundColor: '#f59e0b',
        borderRadius: 6,
        barThickness: 'flex',
        maxBarThickness: 60,
        categoryPercentage: 0.6,
        barPercentage: 0.8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: {
        padding: {
          top: 8,
          bottom: 8,
          left: 8,
          right: 8
        }
      },
      scales: {
        x: { 
          ticks: { 
            color: '#cbd5f5', 
            font: { size: 12 },
            padding: 8
          },
          grid: { display: false }
        },
        y: {
          ticks: {
            color: '#cbd5f5',
            font: { size: 12 },
            padding: 8,
            callback: v => '$' + (v / 1000).toFixed(1) + 'K'
          },
          grid: { 
            color: 'rgba(148, 163, 184, 0.12)',
            drawBorder: false
          },
          beginAtZero: true
        }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });

  // Ensure charts resize to fill their containers
  setTimeout(() => {
    try {
      if (distChart) {
        distChart.resize();
        distChart.update();
      }
      if (valueChart) {
        valueChart.resize();
        valueChart.update();
      }
    } catch (e) {
      console.warn('Portfolio chart resize failed', e);
    }
  }, 100);
}

/* --- CSV --- */

function exportCsv() {
  const header = ['Coin','Amount','Buy Price','Current','24h %','Value','P/L','P/L %'];
  const lines = [header.join(',')];

  holdings.forEach(h => {
    const value = h.amount * h.current;
    const invested = h.amount * h.buy;
    const pl = value - invested;
    const plPct = invested > 0 ? (pl / invested) * 100 : 0;

    lines.push([
      h.symbol,
      h.amount,
      h.buy,
      h.current,
      h.change24h.toFixed(2),
      value,
      pl,
      plPct.toFixed(2)
    ].join(','));
  });

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'portfolio.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* --- Fear & Greed Gauge --- */

/**
 * Render Fear & Greed gauge and update text labels.
 * Uses renderFearGreedGauge() helper from charts.js.
 * 
 * Buyers: To plug in real Fear & Greed index from your API:
 * 1. Fetch Fear & Greed index from your API (e.g., alternative.me/fng API or your own source)
 * 2. Update portfolioState.sentiment.index (0-100) and portfolioState.sentiment.label
 *    Example:
 *      portfolioState.sentiment.index = apiResponse.value;
 *      portfolioState.sentiment.label = classifyFearGreedValue(apiResponse.value);
 * 3. Call renderFearGreedWidget() to re-render the gauge and labels
 */
function renderFearGreedWidget() {
  const canvas = document.getElementById('pf-fear-greed-chart');
  const valueEl = document.getElementById('pf-fg-value');
  const statusEl = document.getElementById('pf-fg-status');
  
  if (!canvas) return;
  
  // Use helper function from charts.js (exposed on window)
  // The function may not be available immediately, so we try multiple times or use inline fallback
  if (typeof window !== 'undefined' && typeof window.renderFearGreedGauge === 'function') {
    window.renderFearGreedGauge(canvas, portfolioState.sentiment.index);
  } else {
    // Fallback: render inline if helper not yet available
    // This ensures the gauge works even if charts.js hasn't fully loaded
    renderFearGreedInline(canvas, portfolioState.sentiment.index);
  }
  
  // Update text labels
  if (valueEl) valueEl.textContent = String(portfolioState.sentiment.index);
  if (statusEl) {
    statusEl.textContent = portfolioState.sentiment.label;
    // Update color based on sentiment value
    const v = portfolioState.sentiment.index;
    const color = v <= 24 ? '#f97373' : v <= 49 ? '#fbbf24' : v <= 74 ? '#4ade80' : '#22c55e';
    statusEl.style.color = color;
  }
}

/**
 * Inline Fear & Greed gauge rendering (fallback implementation).
 * This matches the logic from charts.js renderFearGreedGauge().
 */
function renderFearGreedInline(canvas, value) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  
  const w = canvas.width || canvas.offsetWidth || 180;
  const h = canvas.height || canvas.offsetHeight || 90;
  const cx = w / 2;
  const cy = h * 0.95;
  const rOuter = Math.min(w, h * 2) / 2 - 4;
  const rInner = rOuter - 10;
  
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  
  ctx.clearRect(0, 0, w, h);
  
  const segments = [
    { from: 180, to: 225, color: '#f97373' },
    { from: 225, to: 270, color: '#fbbf24' },
    { from: 270, to: 315, color: '#22c55e' },
    { from: 315, to: 360, color: '#16a34a' }
  ];
  
  ctx.lineWidth = rOuter - rInner;
  
  segments.forEach(seg => {
    const start = (seg.from * Math.PI) / 180;
    const end = (seg.to * Math.PI) / 180;
    ctx.strokeStyle = seg.color;
    ctx.beginPath();
    ctx.arc(cx, cy, (rOuter + rInner) / 2, start, end);
    ctx.stroke();
  });
  
  const clampedValue = Math.max(0, Math.min(100, value || 0));
  const t = clampedValue / 100;
  const angleDeg = 180 + t * 180;
  const angle = (angleDeg * Math.PI) / 180;
  const pr = rInner - 4;
  
  const px = cx + pr * Math.cos(angle);
  const py = cy + pr * Math.sin(angle);
  
  ctx.fillStyle = '#e5e7eb';
  ctx.beginPath();
  ctx.arc(px, py, 5, 0, Math.PI * 2);
  ctx.fill();
}

/* --- P/L Timeline Chart --- */

function ensurePLTimelineChart() {
  const canvas = document.getElementById('pf-pl-chart');
  if (!canvas || typeof Chart === 'undefined') return;

  // Chart is created by charts.js on window load, but ensure it exists
  // If it doesn't exist yet, create it here
  if (!window.charts || !window.charts.pfPL) {
    // Use charts.js helper to create the chart
    const ctx = canvas.getContext('2d');
    const labels = [];
    const data = [];
    let value = 50000;

    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      labels.push(`${d.getDate()}.${d.getMonth() + 1}`);
      const drift = 300;
      const noise = (Math.random() - 0.5) * 800;
      value = Math.max(20000, value + drift + noise);
      data.push(Math.round(value));
    }

    const gradient = ctx.createLinearGradient(0, 0, 0, 260);
    gradient.addColorStop(0, 'rgba(0,224,255,0.32)');
    gradient.addColorStop(1, 'rgba(0,224,255,0.02)');

    if (!window.charts) window.charts = {};
    window.charts.pfPL = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Portfolio Value (USD)',
          data,
          backgroundColor: gradient,
          borderColor: 'rgba(0,224,255,0.95)',
          borderWidth: 3,
          tension: 0.35,
          pointRadius: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: getComputedStyle(document.documentElement)
                .getPropertyValue('--muted')
                .trim() || '#94a3b8'
            }
          },
          y: {
            grid: { color: 'rgba(0,224,255,0.06)' },
            ticks: {
              color: getComputedStyle(document.documentElement)
                .getPropertyValue('--muted')
                .trim() || '#94a3b8',
              callback: v => '$' + (v / 1000) + 'K'
            }
          }
        }
      }
    });

    setTimeout(() => {
      try {
        if (window.charts.pfPL) {
          window.charts.pfPL.resize();
          window.charts.pfPL.update();
        }
      } catch (e) {
        console.warn('Portfolio P/L chart resize failed', e);
      }
    }, 100);
  } else {
    // Chart exists, just update it
    setTimeout(() => {
      try {
        if (window.charts.pfPL) {
          window.charts.pfPL.resize();
          window.charts.pfPL.update();
        }
      } catch (e) {}
    }, 100);
  }
}

/* --- Główne odświeżenie --- */

function fullRender() {
  renderKpi();
  updateRiskMetricsMock();   // zasila panel Risk Metrics (dół)

  const rowsSelect = document.getElementById('pf-rows-select');
  const searchInput = document.getElementById('pf-search');
  const maxRows = rowsSelect ? Number(rowsSelect.value) : 25;
  const q = searchInput ? searchInput.value : '';
  renderTable(q, maxRows);
  renderCharts();
  ensurePLTimelineChart();  // Ensure P/L Timeline chart is created/updated
  renderFearGreedWidget();  // Render Fear & Greed gauge
}

/* --- Init + modal --- */

export function initPortfolio() {
  const addBtn = document.getElementById('pf-add-coin-btn');
  const exportBtn = document.getElementById('pf-export-csv-btn');
  const clearBtn = document.getElementById('pf-clear-all-btn');
  const rowsSelect = document.getElementById('pf-rows-select');
  const searchInput = document.getElementById('pf-search');

  const modal = document.getElementById('pf-add-modal');
  const closeBtn = document.getElementById('pf-add-close');
  const saveBtn = document.getElementById('pf-save-btn');

  const inputSymbol = document.getElementById('pf-input-symbol');
  const inputAmount = document.getElementById('pf-input-amount');
  const inputBuy = document.getElementById('pf-input-buy');
  const inputCurrent = document.getElementById('pf-input-current');

  if (addBtn && modal) {
    const openModal = () => {
      modal.classList.add('coin-modal-open');
      inputSymbol.value = '';
      inputAmount.value = '';
      inputBuy.value = '';
      inputCurrent.value = '';
      inputSymbol.focus();
    };
    const closeModal = () => modal.classList.remove('coin-modal-open');

    addBtn.addEventListener('click', openModal);
    closeBtn?.addEventListener('click', closeModal);
    modal.querySelector('.coin-modal-backdrop')?.addEventListener('click', closeModal);

    saveBtn?.addEventListener('click', () => {
      const symbol = inputSymbol.value.trim().toUpperCase();
      const amount = Number(inputAmount.value);
      const buy = Number(inputBuy.value);
      const current = Number(inputCurrent.value);

      if (!symbol || !amount || !buy || !current) return;

      holdings.push({
        symbol,
        amount,
        buy,
        current,
        change24h: 0
      });

      closeModal();
      fullRender();
    });
  }

  exportBtn?.addEventListener('click', exportCsv);
  clearBtn?.addEventListener('click', () => {
    holdings = [];
    fullRender();
  });

  rowsSelect?.addEventListener('change', () => fullRender());
  searchInput?.addEventListener('input', () => fullRender());

  fullRender();
}
