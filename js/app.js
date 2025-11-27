/**
 * app.js
 * ------
 * Main orchestrator / entry point for AlphaBoardFX dashboard.
 * 
 * Public API:
 * - initDashboard(): Initializes all dashboard modules on DOMContentLoaded
 * 
 * Buyers (TODO):
 * - Replace mock fetchers in marketData.module.js, portfolio.module.js and trading.module.js
 *   with real API calls, but keep the same shape of returned objects.
 * - Each module exposes initX() and optionally updateX() functions.
 * - Real-time data can be pushed via liveData.module.js hooks.
 */

import { startLive, initLiveData } from './liveData.module.js';
import { initMarket } from './marketData.module.js';
import { initTopTables } from './topTables.module.js';
import { initPortfolio } from './portfolio.module.js';
import { initTradingWorkspace } from './trading.module.js';
import { initCharts } from './charts.js';

// ============================================================================
// CRYPTO ICON SYSTEM
// ============================================================================

/**
 * Centralized cryptocurrency icon map.
 * Maps base ticker symbols to their SVG icon paths.
 * 
 * Buyers: Add more coins to this map as needed. All icons should be in
 * assets/icons/crypto/ directory with lowercase filenames (e.g., btc.svg).
 */
const COIN_ICONS = {
  // Core major coins
  'BTC': 'assets/icons/crypto/btc.svg',
  'ETH': 'assets/icons/crypto/eth.svg',
  'SOL': 'assets/icons/crypto/sol.svg',
  'ADA': 'assets/icons/crypto/ada.svg',
  'AVAX': 'assets/icons/crypto/avax.svg',
  'DOT': 'assets/icons/crypto/dot.svg',
  'MATIC': 'assets/icons/crypto/matic.svg',
  'UNI': 'assets/icons/crypto/uni.svg',
  'LINK': 'assets/icons/crypto/link.svg',
  'XRP': 'assets/icons/crypto/xrp.svg',
  'BNB': 'assets/icons/crypto/bnb.svg',
  'LTC': 'assets/icons/crypto/ltc.svg',
  'DOGE': 'assets/icons/crypto/doge.svg',
  'USDT': 'assets/icons/crypto/usdt.svg',
  'USDC': 'assets/icons/crypto/usdc.svg',
  'TRX': 'assets/icons/crypto/trx.svg',
  'ATOM': 'assets/icons/crypto/atom.svg',
  'ICP': 'assets/icons/crypto/icp.svg',
  
  // DeFi tokens
  'AAVE': 'assets/icons/crypto/aave.svg',
  'MKR': 'assets/icons/crypto/mkr.svg',
  'CRV': 'assets/icons/crypto/crv.svg',
  'COMP': 'assets/icons/crypto/comp.svg',
  'RAY': 'assets/icons/crypto/ray.svg',
  
  // Layer 1 & other chains
  'ALGO': 'assets/icons/crypto/algo.svg',
  'FIL': 'assets/icons/crypto/fil.svg',
  'VET': 'assets/icons/crypto/vet.svg',
  'GRT': 'assets/icons/crypto/grt.svg',
  
  // Note: Many icons don't exist yet (BONK, PEPE, NOT, FLOKI, SHIB, FET, TAO, INJ, RENDER, WLD, LDO, etc.)
  // These will gracefully fall back to badge display
};

/**
 * Resolve cryptocurrency icon path from a symbol or trading pair.
 * 
 * Handles various formats:
 * - "BTC/USD" → extracts "BTC"
 * - "ETHUSDT" → extracts "ETH"
 * - "SOL" → uses "SOL" directly
 * - "btc" → converts to uppercase "BTC"
 * 
 * @param {string} symbol - Coin symbol or trading pair (e.g., 'BTC/USD', 'ETH', 'btc')
 * @returns {string|null} - Path to icon SVG or null if not found
 */
export function getCoinIconPath(symbol) {
  if (!symbol || typeof symbol !== 'string') return null;
  
  // Normalize: uppercase and trim
  let base = symbol.trim().toUpperCase();
  
  // Extract base ticker from trading pairs
  // Handle formats like: "BTC/USD", "ETH-USDT", "SOLUSD", "BTCUSDT", "BTC · USD"
  const separators = ['/', '-', ' ', '·'];
  for (const sep of separators) {
    if (base.includes(sep)) {
      base = base.split(sep)[0].trim();
      break;
    }
  }
  
  // Remove common quote currencies if appended (USDT, USD, USDC, etc.)
  const quoteCurrencies = ['USDT', 'USD', 'USDC', 'BUSD', 'DAI'];
  for (const quote of quoteCurrencies) {
    if (base.endsWith(quote) && base.length > quote.length) {
      base = base.slice(0, -quote.length);
      break;
    }
  }
  
  // Return mapped icon path or null
  return COIN_ICONS[base] || null;
}

/**
 * Render an asset cell with icon and symbol.
 * Updates existing cell structure to include icon image.
 * 
 * @param {HTMLElement} cellEl - The table cell element to update
 * @param {string} symbol - Coin symbol or trading pair
 * @param {string} name - Optional coin name for alt text
 */
export function renderAssetCell(cellEl, symbol, name = null) {
  if (!cellEl) return;
  
  const iconSrc = getCoinIconPath(symbol);
  const iconEl = cellEl.querySelector('.asset-icon');
  const symbolEl = cellEl.querySelector('.asset-symbol') || cellEl.querySelector('.market-table-symbol');
  
  // Update symbol text
  if (symbolEl) {
    symbolEl.textContent = symbol;
  }
  
  // Handle icon
  if (iconEl) {
    if (iconSrc) {
      iconEl.src = iconSrc;
      iconEl.alt = name || symbol;
      iconEl.style.display = '';
      iconEl.style.visibility = 'visible';
      // Remove badge fallback class if icon exists
      if (symbolEl) {
        symbolEl.classList.remove('asset-badge');
      }
    } else {
      // No icon available, hide img and show badge fallback
      iconEl.style.display = 'none';
      if (symbolEl) {
        symbolEl.classList.add('asset-badge');
      }
    }
  }
}

// ============================================================================
// MAIN DASHBOARD INITIALIZATION
// ============================================================================

/**
 * Initialize all dashboard modules.
 * Called once on DOMContentLoaded.
 * 
 * Buyers: This is the single entry point. Each module handles its own
 * DOM queries and rendering. To plug in real APIs, modify the individual
 * module files, not this orchestrator.
 */
export function initDashboard() {
  // 1) Initialize chart library defaults and global chart instances
  initCharts();

  // 2) Initialize market data module (Top Gainers/Losers, Market KPIs)
  initMarket();

  // 3) Initialize top tables (Market Overview tables with segments)
  initTopTables();

  // 4) Initialize portfolio module (Holdings, Analytics, Charts)
  initPortfolio();

  // 5) Initialize trading workspace (Order Flow, Positions, Orders, Stats)
  initTradingWorkspace();

  // 6) Initialize live data module configuration
  initLiveData();
  
  // 7) Start live data feed (Watchlist prices, real-time updates)
  startLive();
}


// Expose icon helpers globally for use in other modules
window.getCoinIconPath = getCoinIconPath;
window.renderAssetCell = renderAssetCell;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Debounce helper function to limit function execution frequency.
 * 
 * @param {Function} func - Function to debounce
 * @param {number} wait - Milliseconds to wait
 * @returns {Function} Debounced function
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Show a non-blocking toast notification.
 * 
 * @param {string} message - Message to display
 * @param {string} type - Notification type: 'success', 'error', 'info' (default: 'success')
 * @param {number} duration - Duration in milliseconds (default: 3000)
 */
export function showToast(message, type = 'success', duration = 3000) {
  // Remove existing toast if any
  const existingToast = document.querySelector('.toast-notification');
  if (existingToast) {
    existingToast.remove();
  }

  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast-notification toast-${type}`;
  toast.textContent = message;
  
  // Add to page (top-right corner)
  document.body.appendChild(toast);
  
  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.add('toast-visible');
  });
  
  // Remove after duration
  setTimeout(() => {
    toast.classList.remove('toast-visible');
    setTimeout(() => {
      if (toast.parentElement) {
        toast.remove();
      }
    }, 300); // Wait for fade-out animation
  }, duration);
}

/**
 * Export table to CSV file.
 * Only exports currently visible rows (respects search filters).
 * 
 * @param {HTMLElement} tableElement - The <table> element to export
 * @param {string} filename - Filename for the CSV download
 */
export function exportTableToCSV(tableElement, filename) {
  if (!tableElement || tableElement.tagName !== 'TABLE') {
    console.error('exportTableToCSV: Invalid table element');
    return;
  }

  const rows = [];
  
  // Get header row
  const headerRow = tableElement.querySelector('thead tr');
  if (headerRow) {
    const headers = Array.from(headerRow.querySelectorAll('th')).map(th => {
      return `"${th.textContent.trim().replace(/"/g, '""')}"`;
    });
    rows.push(headers.join(','));
  }
  
  // Get visible body rows only
  const bodyRows = Array.from(tableElement.querySelectorAll('tbody tr')).filter(tr => {
    return tr.style.display !== 'none' && !tr.classList.contains('search-hidden');
  });
  
  if (bodyRows.length === 0) {
    showToast('No rows to export', 'error');
    return;
  }
  
  bodyRows.forEach(tr => {
    const cells = Array.from(tr.querySelectorAll('td')).map(td => {
      // Get text content, handling nested elements
      let text = td.textContent.trim();
      
      // For asset cells, prefer data attributes or extract meaningful text
      if (td.classList.contains('market-table-asset')) {
        // Try to get symbol from data attribute first
        const symbol = tr.dataset.symbol || '';
        const name = tr.dataset.name || '';
        if (symbol && name) {
          text = `${name} (${symbol})`;
        } else {
          // Extract from DOM if data attributes not available
          const nameEl = td.querySelector('.market-table-name');
          const symbolEl = td.querySelector('.market-table-symbol');
          if (nameEl && symbolEl) {
            text = `${nameEl.textContent.trim()} (${symbolEl.textContent.trim()})`;
          }
        }
      }
      
      // Clean up whitespace
      text = text.replace(/\s+/g, ' ').trim();
      
      // Escape quotes and wrap in quotes
      return `"${text.replace(/"/g, '""')}"`;
    });
    rows.push(cells.join(','));
  });
  
  // Create CSV content
  const csvContent = rows.join('\n');
  
  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.display = 'none';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up URL
  setTimeout(() => URL.revokeObjectURL(url), 100);
  
  // Show success notification
  showToast(`Exported ${bodyRows.length} rows as CSV`, 'success');
}

// Expose utilities globally
window.debounce = debounce;
window.showToast = showToast;
window.exportTableToCSV = exportTableToCSV;

document.addEventListener('DOMContentLoaded', () => {
  // start w dark mode
  document.documentElement.setAttribute('data-theme', 'dark');

  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const sections = Array.from(document.querySelectorAll('.section'));
  const pageTitle = document.getElementById('pageTitle');
  const themeToggle = document.getElementById('themeToggle');

  // Track current section for global search/export
  let currentSectionId = 'dashboard';

  function setVisible(sectionId) {
    currentSectionId = sectionId;
    
    sections.forEach(s => {
      const isActive = s.id === sectionId;
      if (isActive) {
        s.classList.add('section-visible');
      } else {
        s.classList.remove('section-visible');
      }
    });

    navLinks.forEach(link => {
      if (link.getAttribute('data-section') === sectionId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    if (pageTitle) {
      const pretty =
        sectionId === 'dashboard' ? 'Dashboard' :
        sectionId.charAt(0).toUpperCase() + sectionId.slice(1);
      pageTitle.textContent = pretty;
    }

    if (window.charts) {
      Object.values(window.charts).forEach(c => {
        try { c.resize && c.resize(); } catch {}
        try { c.update && c.update(); } catch {}
      });
    }
  }

  const keyMap = {
    d: 'dashboard',
    m: 'market',
    p: 'portfolio',
    t: 'trading',
    h: 'history',
    a: 'analytics',
    c: 'calculator',
    l: 'alerts',
    s: 'settings'
  };

  let marketInited = false;
  function ensureMarketInited() {
    if (marketInited) return;
    marketInited = true;
    initMarket();
    initTopTables();
  }

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      const target = link.getAttribute('data-section');
      if (!target) return;

      if (target === 'market') {
        ensureMarketInited();
      }
      if (target === 'portfolio') {
        initPortfolio();
      }
      if (target === 'trading') {
        initTradingWorkspace();
      }

      setVisible(target);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    const key = e.key.toLowerCase();
    const sectionId = keyMap[key];
    if (!sectionId) return;

    e.preventDefault();

    if (sectionId === 'market') {
      ensureMarketInited();
    }
    if (sectionId === 'portfolio') {
      initPortfolio();
    }
    if (sectionId === 'trading') {
      initTradingWorkspace();
    }

    setVisible(sectionId);
  });

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const html = document.documentElement;
      const isLight = html.getAttribute('data-theme') === 'light';
      html.setAttribute('data-theme', isLight ? 'dark' : 'light');
      themeToggle.setAttribute('aria-pressed', String(!isLight));
    });
  }

  // Initialize all dashboard modules through single entry point
  initDashboard();
  
  // Start on dashboard section
  setVisible('dashboard');

  // Make setVisible available for tour
  window.setVisible = setVisible;
  window.ensureMarketInited = ensureMarketInited;

  // ============================================================================
  // GLOBAL SEARCH & EXPORT HANDLERS
  // ============================================================================

  /**
   * Handle global search pill click - context-aware search focus
   */
  function handleGlobalSearch() {
    const section = currentSectionId;

    if (section === 'market') {
      // Ensure Market is initialized
      ensureMarketInited();
      
      // Focus Market Overview search input
      setTimeout(() => {
        const marketSearchInput = document.getElementById('market-search-input');
        if (marketSearchInput) {
          marketSearchInput.focus();
          marketSearchInput.select();
        } else {
          showToast('Market search is not ready yet', 'info');
        }
      }, 100);
    } else if (section === 'portfolio') {
      // Focus Portfolio holdings search
      const portfolioSearch = document.getElementById('pf-search');
      if (portfolioSearch) {
        portfolioSearch.focus();
        portfolioSearch.select();
      } else {
        showToast('Portfolio search is not ready yet', 'info');
      }
    } else {
      // Other sections - show info toast
      showToast('Global search is not available for this view yet', 'info');
    }
  }

  /**
   * Handle global export button click - context-aware export
   */
  function handleGlobalExport() {
    const section = currentSectionId;

    if (section === 'market') {
      // Export Top Market Cap table
      const table = document.getElementById('table-top-cap');
      if (table) {
        const visibleRows = Array.from(table.querySelectorAll('tbody tr')).filter(
          tr => tr.style.display !== 'none' && !tr.classList.contains('search-hidden')
        ).length;
        exportTableToCSV(table, 'alphaboardfx-top-market-cap.csv');
        showToast(`Exported ${visibleRows} market rows as CSV`, 'success');
      } else {
        showToast('Market table not found', 'error');
      }
    } else if (section === 'portfolio') {
      // Export Portfolio holdings table
      const table = document.getElementById('pf-holdings-table');
      if (table) {
        const visibleRows = Array.from(table.querySelectorAll('tbody tr')).filter(
          tr => tr.style.display !== 'none' && !tr.classList.contains('search-hidden')
        ).length;
        exportTableToCSV(table, 'alphaboardfx-portfolio-holdings.csv');
        showToast(`Exported ${visibleRows} portfolio rows as CSV`, 'success');
      } else {
        showToast('Portfolio table not found', 'error');
      }
    } else if (section === 'history') {
      // Export Trade History table
      const table = document.getElementById('history-trade-history-table');
      if (table) {
        const visibleRows = Array.from(table.querySelectorAll('tbody tr')).filter(
          tr => tr.style.display !== 'none' && !tr.classList.contains('search-hidden')
        ).length;
        exportTableToCSV(table, 'alphaboardfx-trade-history.csv');
        showToast(`Exported ${visibleRows} trade history rows as CSV`, 'success');
      } else {
        showToast('Trade history table not found', 'error');
      }
    } else {
      // Other sections - show info toast
      showToast('Nothing to export on this view yet', 'info');
    }
  }

  // Wire up global search pill
  const globalSearchPill = document.querySelector('.search-pill');
  if (globalSearchPill) {
    globalSearchPill.addEventListener('click', handleGlobalSearch);
    globalSearchPill.style.cursor = 'pointer';
  }

  // Wire up global export button
  const globalExportBtn = document.getElementById('exportBtn');
  if (globalExportBtn) {
    globalExportBtn.addEventListener('click', handleGlobalExport);
  }

  // Initialize onboarding tour
  initOnboardingTour(setVisible, ensureMarketInited);
  
  // Initialize tooltips
  initTooltips();
});

// ============================================================================
// Onboarding Tour
// ============================================================================

function initOnboardingTour(setVisible, ensureMarketInited) {
  const TOUR_STORAGE_KEY = 'alphaboardfx_tour_completed';
  
  // Check if tour already completed
  if (localStorage.getItem(TOUR_STORAGE_KEY) === 'true') {
    return;
  }

  const tourSteps = [
    {
      id: 'dashboard',
      targetSelector: '.nav-link[data-section="dashboard"]',
      title: 'Dashboard – full account snapshot',
      description: "See total portfolio value, today's P/L and the main performance trend in one executive view."
    },
    {
      id: 'market',
      targetSelector: '.nav-link[data-section="market"]',
      title: 'Market – where the action is',
      description: 'Scan top movers, volume and BTC dominance to spot momentum across assets in seconds.'
    },
    {
      id: 'portfolio',
      targetSelector: '.nav-link[data-section="portfolio"]',
      title: 'Portfolio – your capital at work',
      description: 'Understand how your capital is allocated, where risk is concentrated, and how each position contributes to P/L.'
    }
  ];

  const overlay = document.getElementById('abfx-tour-overlay');
  const highlight = overlay.querySelector('.tour-highlight');
  const card = overlay.querySelector('.tour-card');
  const stepNumber = document.getElementById('tour-step-number');
  const title = document.getElementById('tour-title');
  const description = document.getElementById('tour-description');
  const nextBtn = document.getElementById('tour-next-btn');
  const skipBtn = document.getElementById('tour-skip-btn');

  let currentStep = 0;

  function showStep(stepIndex) {
    if (stepIndex >= tourSteps.length) {
      completeTour();
      return;
    }

    const step = tourSteps[stepIndex];
    currentStep = stepIndex;

    // Switch to the target section
    if (step.id === 'market') {
      ensureMarketInited();
    }
    if (step.id === 'portfolio') {
      initPortfolio();
    }
    setVisible(step.id);

    // Wait for section to be visible, then position tour
    setTimeout(() => {
      const targetEl = document.querySelector(step.targetSelector);
      if (!targetEl) {
        // Fallback: center the card
        positionCardCentered();
        return;
      }

      const rect = targetEl.getBoundingClientRect();
      highlight.style.display = 'block';
      positionHighlight(rect);
      positionCard(rect, stepIndex);
      
      // Update content
      stepNumber.textContent = stepIndex + 1;
      title.textContent = step.title;
      description.textContent = step.description;
      
      // Update buttons
      if (stepIndex === tourSteps.length - 1) {
        nextBtn.textContent = 'Done';
      } else {
        nextBtn.textContent = 'Next';
      }

      overlay.style.display = 'block';
    }, 100);
  }

  function positionHighlight(rect) {
    highlight.style.top = `${rect.top - 8}px`;
    highlight.style.left = `${rect.left - 8}px`;
    highlight.style.width = `${rect.width + 16}px`;
    highlight.style.height = `${rect.height + 16}px`;
  }

  function positionCard(rect, stepIndex) {
    const cardRect = card.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    // Try to position card to the right of target, or below if not enough space
    let top = rect.bottom + 24;
    let left = rect.left;
    
    // If not enough space below, position above
    if (top + cardRect.height > viewportHeight - 20) {
      top = rect.top - cardRect.height - 24;
    }
    
    // If not enough space on right, center horizontally
    if (left + cardRect.width > viewportWidth - 20) {
      left = (viewportWidth - cardRect.width) / 2;
    }
    
    // Ensure card stays within viewport
    top = Math.max(20, Math.min(top, viewportHeight - cardRect.height - 20));
    left = Math.max(20, Math.min(left, viewportWidth - cardRect.width - 20));
    
    card.style.top = `${top}px`;
    card.style.left = `${left}px`;
  }

  function positionCardCentered() {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const cardRect = card.getBoundingClientRect();
    
    card.style.top = `${(viewportHeight - cardRect.height) / 2}px`;
    card.style.left = `${(viewportWidth - cardRect.width) / 2}px`;
    
    highlight.style.display = 'none';
  }

  function completeTour() {
    // Simply hide the overlay and highlight - no style modifications needed
    overlay.style.display = 'none';
    highlight.style.display = 'none';
    
    // Mark tour as completed
    localStorage.setItem(TOUR_STORAGE_KEY, 'true');
  }

  nextBtn.addEventListener('click', () => {
    if (currentStep === tourSteps.length - 1) {
      completeTour();
    } else {
      showStep(currentStep + 1);
    }
  });

  skipBtn.addEventListener('click', completeTour);

  // Start tour after a short delay to ensure DOM is ready
  setTimeout(() => {
    showStep(0);
  }, 500);
}

// Reset tour function for dev console
window.resetAlphaBoardTour = function() {
  localStorage.removeItem('alphaboardfx_tour_completed');
  location.reload();
};

// ============================================================================
// Tooltips
// ============================================================================

function initTooltips() {
  const infoIcons = document.querySelectorAll('.info-icon');
  
  infoIcons.forEach(icon => {
    const tooltipText = icon.getAttribute('data-tooltip');
    if (!tooltipText) return;

    let tooltip = null;
    let isVisible = false;

    function createTooltip() {
      tooltip = document.createElement('div');
      tooltip.className = 'info-tooltip';
      tooltip.textContent = tooltipText;
      document.body.appendChild(tooltip);
      positionTooltip();
    }

    function positionTooltip() {
      if (!tooltip) return;
      
      const iconRect = icon.getBoundingClientRect();
      const tooltipRect = tooltip.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      // Position above icon by default
      let top = iconRect.top - tooltipRect.height - 8;
      let left = iconRect.left + (iconRect.width / 2) - (tooltipRect.width / 2);
      let position = 'above';
      
      // If not enough space above, position below
      if (top < 20) {
        top = iconRect.bottom + 8;
        position = 'below';
      }
      
      // Ensure tooltip stays within viewport horizontally
      if (left < 20) {
        left = 20;
      } else if (left + tooltipRect.width > viewportWidth - 20) {
        left = viewportWidth - tooltipRect.width - 20;
      }
      
      tooltip.setAttribute('data-position', position);
      tooltip.style.top = `${top}px`;
      tooltip.style.left = `${left}px`;
    }

    function showTooltip() {
      if (isVisible) return;
      isVisible = true;
      if (!tooltip) {
        createTooltip();
      } else {
        tooltip.style.display = 'block';
        positionTooltip();
      }
    }

    function hideTooltip() {
      if (!isVisible) return;
      isVisible = false;
      if (tooltip) {
        tooltip.style.display = 'none';
      }
    }

    // Desktop: hover
    icon.addEventListener('mouseenter', showTooltip);
    icon.addEventListener('mouseleave', hideTooltip);
    
    // Mobile: click/tap
    icon.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isVisible) {
        hideTooltip();
      } else {
        showTooltip();
      }
    });

    // Hide on click outside
    document.addEventListener('click', (e) => {
      if (isVisible && !icon.contains(e.target) && (!tooltip || !tooltip.contains(e.target))) {
        hideTooltip();
      }
    });

    // Reposition on window resize
    window.addEventListener('resize', () => {
      if (isVisible && tooltip) {
        positionTooltip();
      }
    });
  });
}

