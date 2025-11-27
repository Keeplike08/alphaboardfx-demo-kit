/**
 * charts.js
 * ---------
 * Chart helpers and global chart instances for AlphaBoardFX.
 * Uses Chart.js for all visualizations.
 *
 * Public API:
 * - initCharts(): Initialize global Chart.js defaults and create all charts
 * - renderLineChart(canvasEl, data, options): Create a line chart
 * - renderBarChart(canvasEl, data, options): Create a bar chart
 * - renderDonutChart(canvasEl, data, options): Create a donut/doughnut chart
 * - renderRadarChart(canvasEl, data, options): Create a radar chart
 *
 * Buyers:
 * - Use the render* helpers to create new charts in your custom modules.
 * - All charts are stored in window.charts for global access and resize handling.
 * - Charts automatically resize when sections become visible (handled by app.js).
 */

window.charts = window.charts || {};

function createMarketChart() {
  const el = document.getElementById('marketChart');
  if (!el) return;
  const ctx = el.getContext('2d');

  const gradient = ctx.createLinearGradient(0, 0, 0, 360);
  gradient.addColorStop(0, 'rgba(0,224,255,0.28)');
  gradient.addColorStop(1, 'rgba(0,140,255,0.02)');

  window.charts.market = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [{
        label: 'Portfolio',
        data: [320000, 332000, 310000, 355000, 366000, 378000, 385000],
        backgroundColor: gradient,
        borderColor: 'rgba(0,224,255,0.95)',
        borderWidth: 3,
        tension: 0.36,
        pointRadius: 3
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
              .trim()
          }
        },
        y: {
          grid: { color: 'rgba(0,224,255,0.04)' },
          ticks: {
            color: getComputedStyle(document.documentElement)
              .getPropertyValue('--muted')
              .trim(),
            callback: v => '$' + (v / 1000) + 'K'
          }
        }
      }
    }
  });

  setTimeout(() => {
    try {
      window.charts.market.resize();
      window.charts.market.update();
    } catch (e) {}
  }, 80);
}

function createPortfolioPie() {
  const el = document.getElementById('portfolioPie');
  if (!el) return;
  const ctx = el.getContext('2d');

  window.charts.pie = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['BTC', 'ETH', 'SOL'],
      datasets: [{
        data: [31.4, 15.8, 12.4],
        backgroundColor: ['#f7931a', '#8b5cf6', '#00ff88'],
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: getComputedStyle(document.documentElement)
              .getPropertyValue('--muted')
              .trim()
          }
        }
      }
    }
  });

  setTimeout(() => {
    try {
      window.charts.pie.resize();
      window.charts.pie.update();
    } catch (e) {}
  }, 80);
}

/* TRADING: Order Flow – combo line + bar */
function createTradingChart() {
  const el = document.getElementById('tradingChart');
  if (!el) return;
  const ctx = el.getContext('2d');

  const labels = ['9:00', '10:00', '11:00', '12:00', '13:00'];

  window.charts.trading = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        // Słupki wypełniające dół wykresu
        {
          type: 'bar',
          label: 'Volume',
          // wartości dobrane tak, żeby sięgały mniej więcej od 30k do 42k
          data: [32000, 33500, 31000, 34000, 36000],
          backgroundColor: 'rgba(56, 189, 248, 0.22)',
          borderWidth: 0,
          borderRadius: 6,
          order: 2
        },
        // Linia ceny jak wcześniej
        {
          type: 'line',
          label: 'Price',
          data: [43000, 43150, 42900, 43300, 43800],
          borderColor: 'rgba(0,224,255,0.9)',
          backgroundColor: 'rgba(0,224,255,0.9)',
          tension: 0.3,
          fill: false,
          pointRadius: 2,
          pointHoverRadius: 3,
          order: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: getComputedStyle(document.documentElement)
              .getPropertyValue('--muted')
              .trim()
          }
        },
        y: {
          grid: { color: 'rgba(0,224,255,0.06)' },
          ticks: {
            color: getComputedStyle(document.documentElement)
              .getPropertyValue('--muted')
              .trim()
          }
        }
      }
    }
  });

  setTimeout(() => {
    try {
      window.charts.trading.resize();
      window.charts.trading.update();
    } catch (e) {}
  }, 80);
}


function createHistoryChart() {
  const el = document.getElementById('historyChart');
  if (!el) return;
  const ctx = el.getContext('2d');

  const mutedColor = getComputedStyle(document.documentElement)
    .getPropertyValue('--muted')
    .trim() || '#94a3b8';

  window.charts.history = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
      datasets: [{
        label: 'Trades',
        data: [12, 19, 8, 14, 22],
        backgroundColor: 'rgba(0,224,255,0.15)',
        borderRadius: 8,
        borderSkipped: false,
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: {
        padding: {
          top: 16,
          bottom: 16,
          left: 8,
          right: 8
        }
      },
      plugins: { 
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          borderColor: 'rgba(0, 224, 255, 0.4)',
          borderWidth: 1,
          padding: 12,
          titleColor: '#e5edf9',
          bodyColor: '#cbd5f5',
          titleFont: { size: 12, weight: 600 },
          bodyFont: { size: 13 },
          cornerRadius: 8,
          displayColors: false
        }
      },
      scales: {
        x: {
          grid: { 
            display: false,
            drawBorder: false
          },
          ticks: {
            color: mutedColor,
            font: { size: 11, weight: 500 },
            padding: 12
          }
        },
        y: {
          grid: { 
            color: 'rgba(148, 163, 184, 0.08)',
            drawBorder: false,
            lineWidth: 1
          },
          ticks: {
            color: mutedColor,
            font: { size: 11, weight: 500 },
            padding: 10,
            callback: function(value) {
              return value;
            }
          },
          beginAtZero: true
        }
      }
    }
  });

  setTimeout(() => {
    try {
      // Force resize to ensure chart uses full container height
      if (window.charts.history && el.parentElement) {
        const container = el.parentElement;
        if (container.offsetHeight > 0) {
          window.charts.history.resize();
          window.charts.history.update();
        }
      } else {
        window.charts.history.resize();
        window.charts.history.update();
      }
    } catch (e) {}
  }, 100);
}

function createAnalyticsChart() {
  const el = document.getElementById('analyticsChart');
  if (!el) return;
  const ctx = el.getContext('2d');

  const mutedColor = getComputedStyle(document.documentElement)
    .getPropertyValue('--muted')
    .trim() || '#94a3b8';

  window.charts.analytics = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: ['Risk', 'Return', 'Volatility', 'Liquidity', 'Divers.'],
      datasets: [{
        label: 'Portfolio Score',
        data: [65, 78, 50, 60, 55],
        backgroundColor: 'rgba(0, 224, 255, 0.12)',
        borderColor: 'rgba(0, 224, 255, 0.8)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(0, 224, 255, 0.9)',
        pointBorderColor: '#00e0ff',
        pointHoverBackgroundColor: '#00e0ff',
        pointHoverBorderColor: '#ffffff',
        pointRadius: 4,
        pointHoverRadius: 5,
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: {
        padding: {
          top: 2,
          bottom: 2,
          left: 2,
          right: 2
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          borderColor: 'rgba(0, 224, 255, 0.4)',
          borderWidth: 1,
          padding: 12,
          titleColor: '#e5edf9',
          bodyColor: '#cbd5f5',
          titleFont: { size: 12, weight: 600 },
          bodyFont: { size: 13 },
          cornerRadius: 8,
          displayColors: true,
          callbacks: {
            label: function(context) {
              return context.dataset.label + ': ' + context.parsed.r + '%';
            }
          }
        }
      },
      scales: {
        r: {
          beginAtZero: true,
          max: 100,
          min: 0,
          ticks: {
            stepSize: 20,
            color: mutedColor,
            font: { size: 10, weight: 500 },
            backdropColor: 'transparent',
            showLabelBackdrop: false
          },
          grid: {
            color: 'rgba(148, 163, 184, 0.12)',
            lineWidth: 1
          },
          pointLabels: {
            color: mutedColor,
            font: { size: 12, weight: 500 },
            padding: 16
          },
          angleLines: {
            color: 'rgba(148, 163, 184, 0.12)',
            lineWidth: 1
          }
        }
      }
    }
  });

  setTimeout(() => {
    try {
      window.charts.analytics.resize();
      window.charts.analytics.update();
      // Force resize to ensure chart uses full container height
      if (window.charts.analytics && el.parentElement) {
        const container = el.parentElement;
        if (container.offsetHeight > 0) {
          window.charts.analytics.resize();
        }
      }
    } catch (e) {}
  }, 100);
}

/* PORTFOLIO: P/L TIMELINE (30 dni) */
function createPortfolioPLChart() {
  const el = document.getElementById('pf-pl-chart');
  if (!el) return;
  const ctx = el.getContext('2d');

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
              .trim()
          }
        },
        y: {
          grid: { color: 'rgba(0,224,255,0.06)' },
          ticks: {
            color: getComputedStyle(document.documentElement)
              .getPropertyValue('--muted')
              .trim(),
            callback: v => '$' + (v / 1000) + 'K'
          }
        }
      }
    }
  });

  setTimeout(() => {
    try {
      window.charts.pfPL.resize();
      window.charts.pfPL.update();
    } catch (e) {}
  }, 80);
}

/* FEAR & GREED GAUGE */

function drawFgGauge(value) {
  const canvas = document.getElementById('fg-gauge');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h * 0.95;
 const rOuter = Math.min(w, h * 2) / 2 - 2; // minimalnie większy promień
const rInner = rOuter - 20;                // było -10, teraz dwa razy grubiej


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
    const end   = (seg.to   * Math.PI) / 180;
    ctx.strokeStyle = seg.color;
    ctx.beginPath();
    ctx.arc(cx, cy, (rOuter + rInner) / 2, start, end);
    ctx.stroke();
  });

  const t = value / 100;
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

function classifyFg(value) {
  if (value <= 24) return 'Extreme fear';
  if (value <= 49) return 'Fear';
  if (value <= 74) return 'Greed';
  return 'Extreme greed';
}

async function initFearGreed() {
  const valEl = document.getElementById('fg-value');
  const statusEl = document.getElementById('fg-status');
  if (!valEl || !statusEl) return;

  try {
    const res = await fetch('https://api.alternative.me/fng/?limit=1');
    const json = await res.json();
    const data = json.data && json.data[0];
    const v = data ? Number(data.value) : 50;

    valEl.textContent = v;
    const cls = classifyFg(v);
    statusEl.textContent = cls;
    statusEl.style.color =
      v <= 24 ? '#f97373' :
      v <= 49 ? '#fbbf24' :
      v <= 74 ? '#4ade80' :
                '#22c55e';

    drawFgGauge(v);
  } catch (e) {
    drawFgGauge(50);
  }
}

// ============================================================================
// REUSABLE CHART HELPERS
// ============================================================================

/**
 * Create a line chart on a canvas element.
 * @param {HTMLCanvasElement} canvasEl - The canvas element
 * @param {Object} data - { labels: string[], datasets: ChartDataset[] }
 * @param {Object} options - Chart.js options override
 * @returns {Chart|null}
 */
export function renderLineChart(canvasEl, data, options = {}) {
  if (!canvasEl || typeof Chart === 'undefined') return null;
  
  const ctx = canvasEl.getContext('2d');
  const mutedColor = getComputedStyle(document.documentElement)
    .getPropertyValue('--muted')
    .trim() || '#94a3b8';
  
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: mutedColor }
      },
      y: {
        grid: { color: 'rgba(0,224,255,0.04)' },
        ticks: { color: mutedColor }
      }
    }
  };

  return new Chart(ctx, {
    type: 'line',
    data,
    options: { ...defaultOptions, ...options }
  });
}

/**
 * Create a bar chart on a canvas element.
 * @param {HTMLCanvasElement} canvasEl - The canvas element
 * @param {Object} data - { labels: string[], datasets: ChartDataset[] }
 * @param {Object} options - Chart.js options override
 * @returns {Chart|null}
 */
export function renderBarChart(canvasEl, data, options = {}) {
  if (!canvasEl || typeof Chart === 'undefined') return null;
  
  const ctx = canvasEl.getContext('2d');
  const mutedColor = getComputedStyle(document.documentElement)
    .getPropertyValue('--muted')
    .trim() || '#94a3b8';
  
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: mutedColor }
      },
      y: {
        grid: { color: 'rgba(0,224,255,0.06)' },
        ticks: { color: mutedColor }
      }
    }
  };

  return new Chart(ctx, {
    type: 'bar',
    data,
    options: { ...defaultOptions, ...options }
  });
}

/**
 * Create a donut/doughnut chart on a canvas element.
 * @param {HTMLCanvasElement} canvasEl - The canvas element
 * @param {Object} data - { labels: string[], datasets: ChartDataset[] }
 * @param {Object} options - Chart.js options override
 * @returns {Chart|null}
 */
export function renderDonutChart(canvasEl, data, options = {}) {
  if (!canvasEl || typeof Chart === 'undefined') return null;
  
  const ctx = canvasEl.getContext('2d');
  
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    layout: { padding: 8 }
  };

  return new Chart(ctx, {
    type: 'doughnut',
    data,
    options: { ...defaultOptions, ...options }
  });
}

/**
 * Create a radar chart on a canvas element.
 * @param {HTMLCanvasElement} canvasEl - The canvas element
 * @param {Object} data - { labels: string[], datasets: ChartDataset[] }
 * @param {Object} options - Chart.js options override
 * @returns {Chart|null}
 */
export function renderRadarChart(canvasEl, data, options = {}) {
  if (!canvasEl || typeof Chart === 'undefined') return null;
  
  const ctx = canvasEl.getContext('2d');
  const mutedColor = getComputedStyle(document.documentElement)
    .getPropertyValue('--muted')
    .trim() || '#94a3b8';
  
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        pointLabels: { color: mutedColor }
      }
    }
  };

  return new Chart(ctx, {
    type: 'radar',
    data,
    options: { ...defaultOptions, ...options }
  });
}

/**
 * Render a Fear & Greed gauge chart.
 * Renders a semi-circular gauge with colored segments (Extreme Fear -> Fear -> Greed -> Extreme Greed).
 * 
 * @param {HTMLCanvasElement} canvasEl - The canvas element to render on
 * @param {number} value - Fear & Greed index value (0-100)
 * @param {Object} options - Optional configuration
 * @param {string} options.label - Optional label text (e.g., 'Extreme fear')
 * @returns {void}
 */
export function renderFearGreedGauge(canvasEl, value, options = {}) {
  if (!canvasEl) return;
  
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return;
  
  const w = canvasEl.width || canvasEl.offsetWidth || 180;
  const h = canvasEl.height || canvasEl.offsetHeight || 90;
  const cx = w / 2;
  const cy = h * 0.95;
  const rOuter = Math.min(w, h * 2) / 2 - 4;
  const rInner = rOuter - 10;
  
  // Ensure canvas has proper dimensions
  if (canvasEl.width !== w) canvasEl.width = w;
  if (canvasEl.height !== h) canvasEl.height = h;
  
  ctx.clearRect(0, 0, w, h);
  
  // Define color segments: Extreme Fear (red) -> Fear (orange) -> Greed (green) -> Extreme Greed (dark green)
  const segments = [
    { from: 180, to: 225, color: '#f97373' },  // Extreme Fear
    { from: 225, to: 270, color: '#fbbf24' },  // Fear
    { from: 270, to: 315, color: '#22c55e' },  // Greed
    { from: 315, to: 360, color: '#16a34a' }   // Extreme Greed
  ];
  
  ctx.lineWidth = rOuter - rInner;
  
  // Draw segment arcs
  segments.forEach(seg => {
    const start = (seg.from * Math.PI) / 180;
    const end = (seg.to * Math.PI) / 180;
    ctx.strokeStyle = seg.color;
    ctx.beginPath();
    ctx.arc(cx, cy, (rOuter + rInner) / 2, start, end);
    ctx.stroke();
  });
  
  // Calculate pointer position based on value (0-100 maps to 180-360 degrees)
  const clampedValue = Math.max(0, Math.min(100, value || 0));
  const t = clampedValue / 100;
  const angleDeg = 180 + t * 180;
  const angle = (angleDeg * Math.PI) / 180;
  const pr = rInner - 4;
  
  const px = cx + pr * Math.cos(angle);
  const py = cy + pr * Math.sin(angle);
  
  // Draw pointer
  ctx.fillStyle = '#e5e7eb';
  ctx.beginPath();
  ctx.arc(px, py, 5, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Classify Fear & Greed index value into a label.
 * @param {number} value - Fear & Greed index (0-100)
 * @returns {string} Classification label
 */
export function classifyFearGreed(value) {
  const v = Math.max(0, Math.min(100, value || 0));
  if (v <= 24) return 'Extreme fear';
  if (v <= 49) return 'Fear';
  if (v <= 74) return 'Greed';
  return 'Extreme greed';
}

/**
 * Get color for Fear & Greed index value.
 * @param {number} value - Fear & Greed index (0-100)
 * @returns {string} Hex color code
 */
export function getFearGreedColor(value) {
  const v = Math.max(0, Math.min(100, value || 0));
  if (v <= 24) return '#f97373';
  if (v <= 49) return '#fbbf24';
  if (v <= 74) return '#4ade80';
  return '#22c55e';
}

// Expose Fear & Greed helpers on window for global access (since charts.js may be loaded as script tag)
if (typeof window !== 'undefined') {
  window.renderFearGreedGauge = renderFearGreedGauge;
  window.classifyFearGreed = classifyFearGreed;
  window.getFearGreedColor = getFearGreedColor;
}

// ============================================================================
// INIT
// ============================================================================

/**
 * Initialize all global charts and Chart.js defaults.
 * Called once from app.js on DOMContentLoaded.
 */
export function initCharts() {
  // Set Chart.js global defaults if needed
  if (typeof Chart !== 'undefined' && Chart.defaults) {
    const mutedColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--muted')
      .trim() || '#94a3b8';
    Chart.defaults.color = mutedColor;
    Chart.defaults.font.family = "'Inter', 'system-ui', sans-serif";
  }
}

// Create charts on window load (after DOM is fully ready)
window.addEventListener('load', () => {
  try {
    createMarketChart();
    createPortfolioPie();
    createTradingChart();
    createHistoryChart();
    createAnalyticsChart();
    createPortfolioPLChart();
    // Note: Fear & Greed gauge is now handled by portfolio.module.js
  } catch (e) {
    console.warn('Chart init failed', e);
  }
});
