/**
 * topTables.module.js
 * -------------------
 * Responsible for the Market Overview tables:
 * - Top Market Cap table
 * - Top Gainers 24h table
 * - Top Losers 24h table
 * - Top Volume 24h table
 * - Segment filtering (All, L1, DeFi, Meme, AI)
 * - Row limit toggle (25, 50, 100)
 * - Coin detail modal with chart
 *
 * Public API:
 * - initTopTables(): Render all market overview tables with mock data
 *
 * Buyers:
 * - Replace mockTop100 with data from your API.
 * - The SEGMENTS object maps coin IDs to categories - extend as needed.
 * - The modal uses Chart.js for the price chart - customize as needed.
 * - Each coin should have: { id, name, symbol, price, change24h, cap, volume }
 */

// topTables.module.js – 4 top tables + modal chart (lightweight mock data)
// In-file mock data with 100 fake coins
const mockTop100 = [
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC', price: 43892.50, change24h: 3.8, change7d: 12.4, change30d: 28.5, cap: 860000000000, volume: 24500000000 },
  { id: 'ethereum', name: 'Ethereum', symbol: 'ETH', price: 2934.20, change24h: 2.1, change7d: 8.7, change30d: 19.3, cap: 352000000000, volume: 12800000000 },
  { id: 'tether', name: 'Tether', symbol: 'USDT', price: 1.00, change24h: 0.01, change7d: 0.02, change30d: 0.05, cap: 95000000000, volume: 45200000000 },
  { id: 'binancecoin', name: 'BNB', symbol: 'BNB', price: 312.45, change24h: 1.5, change7d: 5.2, change30d: 15.8, cap: 47000000000, volume: 1200000000 },
  { id: 'solana', name: 'Solana', symbol: 'SOL', price: 101.23, change24h: -3.2, change7d: 18.9, change30d: 42.1, cap: 45000000000, volume: 2800000000 },
  { id: 'usd-coin', name: 'USD Coin', symbol: 'USDC', price: 1.00, change24h: 0.01, change7d: 0.01, change30d: 0.03, cap: 28000000000, volume: 3800000000 },
  { id: 'xrp', name: 'XRP', symbol: 'XRP', price: 0.62, change24h: -1.2, change7d: 3.4, change30d: 11.2, cap: 34000000000, volume: 1900000000 },
  { id: 'cardano', name: 'Cardano', symbol: 'ADA', price: 0.48, change24h: -2.1, change7d: 9.1, change30d: 22.4, cap: 17000000000, volume: 420000000 },
  { id: 'dogecoin', name: 'Dogecoin', symbol: 'DOGE', price: 0.089, change24h: -4.8, change7d: 14.3, change30d: 35.7, cap: 12800000000, volume: 890000000 },
  { id: 'avalanche-2', name: 'Avalanche', symbol: 'AVAX', price: 36.78, change24h: 3.2, change7d: 11.5, change30d: 28.9, cap: 14000000000, volume: 450000000 },
  { id: 'shiba-inu', name: 'Shiba Inu', symbol: 'SHIB', price: 0.0000092, change24h: 7.1, change7d: 19.4, change30d: 48.2, cap: 5400000000, volume: 320000000 },
  { id: 'polkadot', name: 'Polkadot', symbol: 'DOT', price: 7.23, change24h: 1.9, change7d: 6.8, change30d: 17.3, cap: 9200000000, volume: 180000000 },
  { id: 'tron', name: 'TRON', symbol: 'TRX', price: 0.105, change24h: 2.4, change7d: 7.9, change30d: 20.1, cap: 9200000000, volume: 280000000 },
  { id: 'chainlink', name: 'Chainlink', symbol: 'LINK', price: 14.56, change24h: -1.9, change7d: 13.2, change30d: 31.5, cap: 8500000000, volume: 520000000 },
  { id: 'polygon', name: 'Polygon', symbol: 'MATIC', price: 0.89, change24h: -2.5, change7d: 8.4, change30d: 21.8, cap: 8400000000, volume: 380000000 },
  { id: 'litecoin', name: 'Litecoin', symbol: 'LTC', price: 68.45, change24h: -2.3, change7d: 5.6, change30d: 14.2, cap: 5100000000, volume: 420000000 },
  { id: 'bitcoin-cash', name: 'Bitcoin Cash', symbol: 'BCH', price: 245.67, change24h: 2.3, change7d: 7.1, change30d: 18.5, cap: 4800000000, volume: 190000000 },
  { id: 'near', name: 'NEAR Protocol', symbol: 'NEAR', price: 3.42, change24h: 5.1, change7d: 15.8, change30d: 38.4, cap: 3600000000, volume: 150000000 },
  { id: 'uniswap', name: 'Uniswap', symbol: 'UNI', price: 6.78, change24h: 3.5, change7d: 10.9, change30d: 26.7, cap: 4100000000, volume: 180000000 },
  { id: 'ethereum-classic', name: 'Ethereum Classic', symbol: 'ETC', price: 23.45, change24h: 1.2, change7d: 4.3, change30d: 11.9, cap: 3400000000, volume: 120000000 },
  { id: 'stellar', name: 'Stellar', symbol: 'XLM', price: 0.12, change24h: 2.1, change7d: 6.5, change30d: 16.8, cap: 3200000000, volume: 95000000 },
  { id: 'cosmos', name: 'Cosmos', symbol: 'ATOM', price: 9.87, change24h: 3.8, change7d: 12.4, change30d: 29.1, cap: 3600000000, volume: 140000000 },
  { id: 'monero', name: 'Monero', symbol: 'XMR', price: 165.43, change24h: 0.9, change7d: 3.2, change30d: 9.8, cap: 3000000000, volume: 68000000 },
  { id: 'algorand', name: 'Algorand', symbol: 'ALGO', price: 0.18, change24h: 2.5, change7d: 7.8, change30d: 19.4, cap: 2400000000, volume: 85000000 },
  { id: 'vechain', name: 'VeChain', symbol: 'VET', price: 0.031, change24h: 4.2, change7d: 13.1, change30d: 32.5, cap: 2200000000, volume: 72000000 },
  { id: 'filecoin', name: 'Filecoin', symbol: 'FIL', price: 5.23, change24h: 3.1, change7d: 9.7, change30d: 24.3, cap: 2600000000, volume: 110000000 },
  { id: 'internet-computer', name: 'Internet Computer', symbol: 'ICP', price: 12.45, change24h: 4.5, change7d: 14.2, change30d: 34.8, cap: 5600000000, volume: 180000000 },
  { id: 'the-sandbox', name: 'The Sandbox', symbol: 'SAND', price: 0.45, change24h: 5.8, change7d: 18.3, change30d: 45.2, cap: 980000000, volume: 45000000 },
  { id: 'decentraland', name: 'Decentraland', symbol: 'MANA', price: 0.42, change24h: 6.2, change7d: 19.1, change30d: 47.6, cap: 780000000, volume: 38000000 },
  { id: 'axie-infinity', name: 'Axie Infinity', symbol: 'AXS', price: 7.89, change24h: 3.4, change7d: 10.8, change30d: 27.4, cap: 1200000000, volume: 52000000 },
  { id: 'aave', name: 'Aave', symbol: 'AAVE', price: 98.45, change24h: 2.9, change7d: 8.6, change30d: 22.1, cap: 1400000000, volume: 68000000 },
  { id: 'maker', name: 'Maker', symbol: 'MKR', price: 2456.78, change24h: 1.7, change7d: 5.4, change30d: 13.9, cap: 2300000000, volume: 42000000 },
  { id: 'curve-dao-token', name: 'Curve DAO Token', symbol: 'CRV', price: 0.56, change24h: 4.1, change7d: 12.7, change30d: 31.2, cap: 480000000, volume: 28000000 },
  { id: 'compound-governance-token', name: 'Compound', symbol: 'COMP', price: 54.32, change24h: 2.3, change7d: 7.2, change30d: 18.5, cap: 430000000, volume: 19000000 },
  { id: 'pepe', name: 'Pepe', symbol: 'PEPE', price: 0.0000012, change24h: 8.9, change7d: 24.5, change30d: 58.3, cap: 510000000, volume: 89000000 },
  { id: 'floki', name: 'FLOKI', symbol: 'FLOKI', price: 0.000023, change24h: 7.3, change7d: 20.1, change30d: 49.7, cap: 220000000, volume: 34000000 },
  { id: 'bonk', name: 'Bonk', symbol: 'BONK', price: 0.000014, change24h: 9.2, change7d: 26.8, change30d: 62.4, cap: 890000000, volume: 120000000 },
  { id: 'render-token', name: 'Render Token', symbol: 'RENDER', price: 4.56, change24h: 5.4, change7d: 16.9, change30d: 41.3, cap: 1700000000, volume: 95000000 },
  { id: 'fetch-ai', name: 'Fetch.ai', symbol: 'FET', price: 0.78, change24h: 4.7, change7d: 14.8, change30d: 36.2, cap: 650000000, volume: 42000000 },
  { id: 'bittensor', name: 'Bittensor', symbol: 'TAO', price: 234.56, change24h: 3.6, change7d: 11.2, change30d: 28.7, cap: 1600000000, volume: 58000000 },
  { id: 'injective-protocol', name: 'Injective', symbol: 'INJ', price: 34.12, change24h: 6.1, change7d: 18.5, change30d: 44.9, cap: 2900000000, volume: 120000000 },
  { id: 'toncoin', name: 'Toncoin', symbol: 'TON', price: 2.34, change24h: 2.8, change7d: 8.9, change30d: 22.3, cap: 8000000000, volume: 250000000 },
  { id: 'lido-dao', name: 'Lido DAO', symbol: 'LDO', price: 2.89, change24h: 3.2, change7d: 9.8, change30d: 24.6, cap: 2600000000, volume: 110000000 },
  { id: 'frax-share', name: 'Frax Share', symbol: 'FXS', price: 6.78, change24h: 2.5, change7d: 7.6, change30d: 19.2, cap: 520000000, volume: 24000000 },
  { id: 'aptos', name: 'Aptos', symbol: 'APT', price: 8.45, change24h: 4.3, change7d: 13.1, change30d: 32.4, cap: 3600000000, volume: 150000000 },
  { id: 'arbitrum', name: 'Arbitrum', symbol: 'ARB', price: 1.23, change24h: 3.7, change7d: 11.4, change30d: 28.1, cap: 1600000000, volume: 280000000 },
  { id: 'optimism', name: 'Optimism', symbol: 'OP', price: 2.67, change24h: 2.9, change7d: 8.7, change30d: 21.9, cap: 2300000000, volume: 180000000 },
  { id: 'immutable-x', name: 'Immutable X', symbol: 'IMX', price: 1.89, change24h: 5.2, change7d: 15.3, change30d: 37.8, cap: 2400000000, volume: 95000000 },
  { id: 'the-graph', name: 'The Graph', symbol: 'GRT', price: 0.15, change24h: 3.4, change7d: 10.2, change30d: 25.6, cap: 1400000000, volume: 68000000 },
  { id: 'hedera-hashgraph', name: 'Hedera', symbol: 'HBAR', price: 0.078, change24h: 2.6, change7d: 8.1, change30d: 20.4, cap: 2600000000, volume: 120000000 },
  { id: 'fantom', name: 'Fantom', symbol: 'FTM', price: 0.34, change24h: 4.8, change7d: 14.7, change30d: 36.5, cap: 950000000, volume: 52000000 },
  { id: 'theta-token', name: 'Theta Network', symbol: 'THETA', price: 1.12, change24h: 2.2, change7d: 6.8, change30d: 17.3, cap: 1100000000, volume: 38000000 },
  { id: 'eos', name: 'EOS', symbol: 'EOS', price: 0.78, change24h: 1.5, change7d: 4.6, change30d: 12.1, cap: 890000000, volume: 45000000 },
  { id: 'tezos', name: 'Tezos', symbol: 'XTZ', price: 0.89, change24h: 2.8, change7d: 8.4, change30d: 21.2, cap: 850000000, volume: 42000000 },
  { id: 'elrond-erd-2', name: 'MultiversX', symbol: 'EGLD', price: 42.34, change24h: 3.9, change7d: 12.1, change30d: 30.5, cap: 1100000000, volume: 58000000 },
  { id: 'flow', name: 'Flow', symbol: 'FLOW', price: 0.67, change24h: 2.4, change7d: 7.3, change30d: 18.7, cap: 700000000, volume: 32000000 },
  { id: 'apecoin', name: 'ApeCoin', symbol: 'APE', price: 1.45, change24h: 4.6, change7d: 14.2, change30d: 35.1, cap: 540000000, volume: 68000000 },
  { id: 'chiliz', name: 'Chiliz', symbol: 'CHZ', price: 0.089, change24h: 3.1, change7d: 9.5, change30d: 23.8, cap: 780000000, volume: 45000000 },
  { id: 'gala', name: 'Gala', symbol: 'GALA', price: 0.023, change24h: 5.7, change7d: 17.4, change30d: 43.2, cap: 620000000, volume: 52000000 },
  { id: 'pancakeswap-token', name: 'PancakeSwap', symbol: 'CAKE', price: 2.34, change24h: 2.7, change7d: 8.3, change30d: 21.4, cap: 620000000, volume: 48000000 },
  { id: 'dydx', name: 'dYdX', symbol: 'DYDX', price: 2.89, change24h: 3.8, change7d: 11.7, change30d: 29.3, cap: 580000000, volume: 38000000 },
  { id: 'mina-protocol', name: 'Mina Protocol', symbol: 'MINA', price: 0.78, change24h: 4.2, change7d: 13.1, change30d: 32.8, cap: 840000000, volume: 42000000 },
  { id: 'kava', name: 'Kava', symbol: 'KAVA', price: 0.67, change24h: 2.1, change7d: 6.5, change30d: 16.9, cap: 720000000, volume: 28000000 },
  { id: 'klay-token', name: 'Klaytn', symbol: 'KLAY', price: 0.19, change24h: 1.8, change7d: 5.7, change30d: 14.8, cap: 680000000, volume: 32000000 },
  { id: 'terra-luna', name: 'Terra Luna Classic', symbol: 'LUNC', price: 0.00012, change24h: 6.4, change7d: 19.8, change30d: 48.9, cap: 720000000, volume: 89000000 },
  { id: 'wrapped-bitcoin', name: 'Wrapped Bitcoin', symbol: 'WBTC', price: 43895.23, change24h: 3.8, change7d: 12.4, change30d: 28.5, cap: 6800000000, volume: 420000000 },
  { id: 'true-usd', name: 'TrueUSD', symbol: 'TUSD', price: 1.00, change24h: 0.01, change7d: 0.01, change30d: 0.03, cap: 2400000000, volume: 180000000 },
  { id: 'dai', name: 'Dai', symbol: 'DAI', price: 1.00, change24h: 0.01, change7d: 0.02, change30d: 0.04, cap: 5400000000, volume: 280000000 },
  { id: 'first-digital-usd', name: 'First Digital USD', symbol: 'FDUSD', price: 1.00, change24h: 0.01, change7d: 0.01, change30d: 0.02, cap: 3200000000, volume: 120000000 },
  { id: 'leo-token', name: 'LEO Token', symbol: 'LEO', price: 4.12, change24h: 1.3, change7d: 4.2, change30d: 11.5, cap: 3800000000, volume: 1200000 },
  { id: 'okb', name: 'OKB', symbol: 'OKB', price: 52.34, change24h: 2.1, change7d: 6.8, change30d: 17.9, cap: 3100000000, volume: 18000000 },
  { id: 'crypto-com-chain', name: 'Cronos', symbol: 'CRO', price: 0.089, change24h: 2.5, change7d: 7.9, change30d: 20.3, cap: 2400000000, volume: 28000000 },
  { id: 'mantle', name: 'Mantle', symbol: 'MNT', price: 0.56, change24h: 3.4, change7d: 10.5, change30d: 26.7, cap: 1800000000, volume: 42000000 },
  { id: 'sui', name: 'Sui', symbol: 'SUI', price: 1.23, change24h: 4.5, change7d: 13.8, change30d: 34.2, cap: 1400000000, volume: 68000000 },
  { id: 'sei-network', name: 'Sei', symbol: 'SEI', price: 0.45, change24h: 5.1, change7d: 15.6, change30d: 38.9, cap: 1200000000, volume: 52000000 },
  { id: 'celestia', name: 'Celestia', symbol: 'TIA', price: 8.90, change24h: 3.7, change7d: 11.3, change30d: 28.4, cap: 1600000000, volume: 95000000 },
  { id: 'rocket-pool-eth', name: 'Rocket Pool ETH', symbol: 'RETH', price: 3245.67, change24h: 2.2, change7d: 7.1, change30d: 18.5, cap: 1800000000, volume: 12000000 },
  { id: 'lido-staked-ether', name: 'Lido Staked Ether', symbol: 'STETH', price: 2936.45, change24h: 2.1, change7d: 8.7, change30d: 19.3, cap: 28000000000, volume: 420000000 },
  { id: 'thorchain', name: 'THORChain', symbol: 'RUNE', price: 4.56, change24h: 4.2, change7d: 13.1, change30d: 32.5, cap: 1500000000, volume: 68000000 },
  { id: 'osmosis', name: 'Osmosis', symbol: 'OSMO', price: 0.78, change24h: 3.1, change7d: 9.6, change30d: 24.2, cap: 480000000, volume: 24000000 },
  { id: 'jupiter-exchange-solana', name: 'Jupiter', symbol: 'JUP', price: 0.67, change24h: 5.3, change7d: 16.2, change30d: 39.8, cap: 900000000, volume: 58000000 },
  { id: 'raydium', name: 'Raydium', symbol: 'RAY', price: 1.89, change24h: 3.9, change7d: 12.1, change30d: 30.4, cap: 480000000, volume: 32000000 },
  { id: 'orca', name: 'Orca', symbol: 'ORCA', price: 3.45, change24h: 2.8, change7d: 8.7, change30d: 22.1, cap: 180000000, volume: 12000000 },
  { id: 'magic-eden', name: 'Magic Eden', symbol: 'MAGIC', price: 0.56, change24h: 4.6, change7d: 14.3, change30d: 35.7, cap: 120000000, volume: 8500000 },
  { id: 'pyth-network', name: 'Pyth Network', symbol: 'PYTH', price: 0.34, change24h: 5.8, change7d: 17.9, change30d: 44.2, cap: 1400000000, volume: 95000000 },
  { id: 'jito-governance-token', name: 'Jito', symbol: 'JTO', price: 2.12, change24h: 4.1, change7d: 12.8, change30d: 31.9, cap: 240000000, volume: 18000000 },
  { id: 'wormhole', name: 'Wormhole', symbol: 'W', price: 0.45, change24h: 6.2, change7d: 18.7, change30d: 46.3, cap: 810000000, volume: 52000000 },
  { id: 'blur', name: 'Blur', symbol: 'BLUR', price: 0.23, change24h: 3.5, change7d: 10.9, change30d: 27.4, cap: 320000000, volume: 28000000 },
  { id: 'tensor', name: 'Tensor', symbol: 'TNSR', price: 0.89, change24h: 5.4, change7d: 16.8, change30d: 41.5, cap: 180000000, volume: 15000000 },
  { id: 'metaplex', name: 'Metaplex', symbol: 'MPLX', price: 0.12, change24h: 2.3, change7d: 7.2, change30d: 18.6, cap: 48000000, volume: 3200000 },
  { id: 'kaspa', name: 'Kaspa', symbol: 'KAS', price: 0.098, change24h: 4.3, change7d: 13.2, change30d: 33.1, cap: 2200000000, volume: 68000000 },
  { id: 'beam', name: 'Beam', symbol: 'BEAM', price: 0.012, change24h: 5.7, change7d: 17.4, change30d: 43.2, cap: 180000000, volume: 24000000 },
  { id: 'manta-network', name: 'Manta Network', symbol: 'MANTA', price: 1.89, change24h: 3.8, change7d: 11.5, change30d: 29.3, cap: 480000000, volume: 32000000 },
  { id: 'pendle', name: 'Pendle', symbol: 'PENDLE', price: 2.34, change24h: 4.6, change7d: 14.3, change30d: 35.7, cap: 560000000, volume: 42000000 },
  { id: 'etherfi', name: 'Ether.fi', symbol: 'ETHFI', price: 3.45, change24h: 3.2, change7d: 9.8, change30d: 24.6, cap: 420000000, volume: 28000000 },
  { id: 'eigenlayer', name: 'EigenLayer', symbol: 'EIGEN', price: 4.12, change24h: 2.9, change7d: 8.7, change30d: 22.1, cap: 480000000, volume: 35000000 },
  { id: 'notcoin', name: 'Notcoin', symbol: 'NOT', price: 0.0045, change24h: 6.8, change7d: 20.3, change30d: 50.1, cap: 450000000, volume: 58000000 },
  { id: 'zetachain', name: 'ZetaChain', symbol: 'ZETA', price: 1.23, change24h: 4.1, change7d: 12.6, change30d: 31.4, cap: 320000000, volume: 24000000 },
  { id: 'worldcoin-wld', name: 'Worldcoin', symbol: 'WLD', price: 2.89, change24h: 3.5, change7d: 10.9, change30d: 27.4, cap: 680000000, volume: 52000000 },
  { id: 'starknet', name: 'Starknet', symbol: 'STRK', price: 0.78, change24h: 3.8, change7d: 11.5, change30d: 29.2, cap: 1100000000, volume: 68000000 }
];

let TOP100_CACHE = null;
let modalChart = null;

// ---------- MODAL + WYKRES ----------

async function buildCandles(coinId, days, changePct){
  // Lightweight mock: generate simple line chart data
  const base = 100;
  const points = 24;
  const arr = [];
  let v = base;
  for (let i = 0; i < points; i++){
    const drift = (Math.random() - 0.4) * 4;
    v = Math.max(10, v + drift);
    arr.push(+v.toFixed(2));
  }
  return { type: 'line', data: arr };
}

async function openModalFromRow(tr){
  const modal = document.getElementById('coin-modal');
  if (!modal) return;

  const nameEl   = document.getElementById('coin-modal-name');
  const symbolEl = document.getElementById('coin-modal-symbol');
  const priceEl  = document.getElementById('coin-modal-price');
  const changeEl = document.getElementById('coin-modal-change');
  const canvas   = document.getElementById('coin-modal-chart');

  const id      = tr.dataset.id;
  const name    = tr.dataset.name;
  const symbol  = tr.dataset.symbol;
  const price   = parseFloat(tr.dataset.price || '0');
  const change  = parseFloat(tr.dataset.change || '0');

  if (nameEl)   nameEl.textContent   = name || symbol?.toUpperCase() || 'Asset';
  if (symbolEl) symbolEl.textContent = (symbol || '').toUpperCase() + ' · USD';
  if (priceEl)  priceEl.textContent  = '$' + price.toLocaleString();
  if (changeEl){
    const sign = change >= 0 ? '+' : '';
    changeEl.textContent = sign + change.toFixed(2) + '%';
    changeEl.classList.toggle('positive', change >= 0);

    changeEl.classList.toggle('negative', change < 0);
  }

  if (canvas && typeof Chart !== 'undefined'){
    const ctx = canvas.getContext('2d');

    if (modalChart){
      try { modalChart.destroy(); } catch(e){}
      modalChart = null;
    }

    const candles = await buildCandles(id, 1, change);

    if (candles.type === 'candlestick'){
      modalChart = new Chart(ctx, {
        type: 'candlestick',
        data: {
          datasets: [{
            label: name + ' · OHLC',
            data: candles.data,
            borderColor: '#22c55e',
            color: {
              up:   '#22c55e',
              down: '#ef4444',
              unchanged: '#64748b'
            }
          }]
        },
        options: {
          plugins: { legend: { display:false }, tooltip:{ enabled:true } },
          scales: {
            x: { display:false },
            y: { display:false }
          }
        }
      });
    } else {
      modalChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: candles.data.map((_,i)=>i),
          datasets: [{
            data: candles.data,
            borderColor: change >= 0 ? '#22c55e' : '#ef4444',
            borderWidth: 2,
            tension: 0.35,
            fill: false,
            pointRadius: 0
          }]
        },
        options: {
          plugins: { legend:{ display:false }, tooltip:{ enabled:false } },
          scales: { x:{ display:false }, y:{ display:false } }
        }
      });
    }
  }

  modal.classList.add('open');
}

function bindModalClose(){
  const modal = document.getElementById('coin-modal');
  if (!modal) return;
  const backdrop = modal.querySelector('.coin-modal-backdrop');
  const closeBtn = modal.querySelector('.coin-modal-close');

  function close(){
    modal.classList.remove('open');
    if (modalChart){
      try { modalChart.destroy(); } catch(e){}
      modalChart = null;
    }
  }

  backdrop && backdrop.addEventListener('click', close);
  closeBtn && closeBtn.addEventListener('click', close);
  window.addEventListener('keydown', (e)=>{
    if (e.key === 'Escape' && modal.classList.contains('open')) close();
  });
}

// GLOBAL dla kart w Market (Top Gainers/Losers/Trending)
window.showCoinModal = function(coin){
  const tr = document.createElement('tr');
  tr.dataset.id     = coin.id;
  tr.dataset.name   = coin.name;
  tr.dataset.symbol = coin.symbol;
  tr.dataset.price  = (coin.price ?? 0).toString();
  tr.dataset.change = (coin.change24h ?? coin.change7d ?? coin.change30d ?? 0).toString();
  openModalFromRow(tr);
};

// ---------- SEGMENTY + TABELKI ----------

const SEGMENTS = {
  L1: new Set([
    'bitcoin',
    'ethereum',
    'solana',
    'cardano',
    'avalanche-2',
    'tron',
    'toncoin',
    'polkadot',
    'near',
    'internet-computer'
  ]),
  DeFi: new Set([
    'uniswap',
    'aave',
    'maker',
    'curve-dao-token',
    'compound-governance-token',
    'lido-dao',
    'frax-share'
  ]),
  Meme: new Set([
    'dogecoin',
    'shiba-inu',
    'pepe',
    'floki',
    'bonk'
  ]),
  AI: new Set([
    'render-token',
    'fetch-ai',
    'bittensor',
    'injective-protocol'
  ])
};

let currentSegment = 'ALL';
let currentLimit = 25;
let currentSearchQuery = '';

async function loadTop100() {
  if (TOP100_CACHE) return TOP100_CACHE;
  TOP100_CACHE = mockTop100;
  return TOP100_CACHE;
}

function formatCap(cap){
  if (cap >= 1_000_000_000_000) return (cap/1_000_000_000_000).toFixed(1) + 'T';
  if (cap >= 1_000_000_000)     return (cap/1_000_000_000).toFixed(1) + 'B';
  if (cap >= 1_000_000)         return (cap/1_000_000).toFixed(1) + 'M';
  if (cap >= 1_000)             return (cap/1_000).toFixed(1) + 'K';
  return cap.toFixed(0);
}

function formatVol(v){
  if (v >= 1_000_000_000_000) return (v/1_000_000_000_000).toFixed(1) + 'T';
  if (v >= 1_000_000_000)     return (v/1_000_000_000).toFixed(1) + 'B';
  if (v >= 1_000_000)         return (v/1_000_000).toFixed(1) + 'M';
  if (v >= 1_000)             return (v/1_000).toFixed(1) + 'K';
  return v.toFixed(0);
}

function getSegmentForCoin(coinId){
  if (SEGMENTS.L1.has(coinId))   return 'L1';
  if (SEGMENTS.DeFi.has(coinId)) return 'DeFi';
  if (SEGMENTS.Meme.has(coinId)) return 'Meme';
  if (SEGMENTS.AI.has(coinId))   return 'AI';
  return null;
}

function filterBySegment(coins){
  if (currentSegment === 'ALL') return coins;
  const ids = SEGMENTS[currentSegment];
  if (!ids) return coins;
  return coins.filter(c => ids.has(c.id));
}

function buildRow(coin, index, type){
  const tr = document.createElement('tr');
  tr.dataset.id = coin.id;
  tr.dataset.symbol = coin.symbol;
  tr.dataset.name = coin.name;
  tr.dataset.price = coin.price.toString();
  tr.dataset.change = (coin.change24h ?? 0).toString();

  const segment = getSegmentForCoin(coin.id);

  const tdRank = document.createElement('td');
  tdRank.className = 'market-table-rank market-table-number';
  tdRank.textContent = index + 1;

  const tdAsset = document.createElement('td');
  tdAsset.className = 'market-table-asset';
  const nameWrap = document.createElement('div');
  nameWrap.className = 'market-table-asset-main';

  // Add coin icon
  const iconEl = document.createElement('img');
  iconEl.className = 'asset-icon';
  iconEl.alt = coin.name || coin.symbol;
  const iconSrc = window.getCoinIconPath ? window.getCoinIconPath(coin.symbol) : null;
  if (iconSrc) {
    iconEl.src = iconSrc;
  } else {
    iconEl.style.display = 'none';
  }
  nameWrap.appendChild(iconEl);

  const nameEl = document.createElement('span');
  nameEl.className = 'market-table-name';
  nameEl.textContent = coin.name;

  const symEl = document.createElement('span');
  symEl.className = 'market-table-symbol asset-symbol';
  symEl.textContent = coin.symbol;

  nameWrap.appendChild(nameEl);

  if (segment){
    const badge = document.createElement('span');
    badge.className = 'market-table-badge';
    badge.textContent = segment;
    nameWrap.appendChild(badge);
  }

  tdAsset.appendChild(nameWrap);
  tdAsset.appendChild(symEl);

  const tdPrice = document.createElement('td');
  tdPrice.className = 'market-table-number';
  tdPrice.textContent = '$' + coin.price.toLocaleString();

  const tdChange = document.createElement('td');
  const val = (coin.change24h ?? 0);
  const cls = val >= 0 ? 'market-table-change-pos' : 'market-table-change-neg';
  tdChange.className = cls + ' market-table-number';
  const sign = val >= 0 ? '+' : '';
  tdChange.textContent = sign + val.toFixed(1) + '%';

  const tdLast = document.createElement('td');
  tdLast.className = 'market-table-number';
  if (type === 'cap'){
    tdLast.textContent = formatCap(coin.cap);
  } else {
    tdLast.textContent = formatVol(coin.volume);
  }

  tr.appendChild(tdRank);
  tr.appendChild(tdAsset);
  tr.appendChild(tdPrice);
  tr.appendChild(tdChange);
  tr.appendChild(tdLast);
  return tr;
}

function updateRowsLabels() {
  const labels = [
    document.getElementById('rows-label-cap'),
    document.getElementById('rows-label-gainers'),
    document.getElementById('rows-label-losers'),
    document.getElementById('rows-label-volume')
  ];
  labels.forEach(el => {
    if (el) el.textContent = `Top ${currentLimit}`;
  });
}

function renderTables(coins){
  const tableCap = document.querySelector('#table-top-cap tbody');
  const tableGainers = document.querySelector('#table-gainers tbody');
  const tableLosers = document.querySelector('#table-losers tbody');
  const tableVolume = document.querySelector('#table-volume tbody');
  if (!tableCap || !tableGainers || !tableLosers || !tableVolume) return;

  tableCap.innerHTML = '';
  tableGainers.innerHTML = '';
  tableLosers.innerHTML = '';
  tableVolume.innerHTML = '';

  const base = filterBySegment(coins);
  if (!base.length) return;

  const limit = Math.min(currentLimit, base.length);

  const byCap = [...base].sort((a,b)=>b.cap - a.cap).slice(0, limit);
  const byChangeDesc = [...base].sort((a,b)=>(b.change24h ?? 0) - (a.change24h ?? 0));
  
  // Icon-aware Top Gainers: prioritize coins with real icons
  // Split gainers into those with icons and those without, then combine
  const gainersWithChange = byChangeDesc.filter(c=>(c.change24h ?? 0) > 0);
  const withIcon = gainersWithChange.filter(c => {
    const iconPath = window.getCoinIconPath ? window.getCoinIconPath(c.symbol) : null;
    return iconPath !== null;
  });
  const withoutIcon = gainersWithChange.filter(c => {
    const iconPath = window.getCoinIconPath ? window.getCoinIconPath(c.symbol) : null;
    return iconPath === null;
  });
  // Combine: icons first, then without icons, preserving change ranking within each group
  const prioritizedGainers = [...withIcon, ...withoutIcon];
  const byGainers = prioritizedGainers.slice(0, limit);
  
  // Icon-aware Top Losers: prioritize coins with real icons
  // Filter for negative change, then split by icon availability
  const losersWithChange = [...base]
    .filter(c => (c.change24h ?? 0) < 0)
    .sort((a, b) => (a.change24h ?? 0) - (b.change24h ?? 0));
  
  const losersWithIcon = losersWithChange.filter(c => {
    const iconPath = window.getCoinIconPath ? window.getCoinIconPath(c.symbol) : null;
    return iconPath !== null;
  });
  const losersWithoutIcon = losersWithChange.filter(c => {
    const iconPath = window.getCoinIconPath ? window.getCoinIconPath(c.symbol) : null;
    return iconPath === null;
  });
  // Combine: icons first, then without icons, preserving change ranking within each group
  const prioritizedLosers = [...losersWithIcon, ...losersWithoutIcon];
  const byLosers = prioritizedLosers.slice(0, limit);
  const byVolume = [...base].sort((a,b)=>b.volume - a.volume).slice(0, limit);

  byCap.forEach((coin,idx)=> tableCap.appendChild(buildRow(coin,idx,'cap')));
  byGainers.forEach((coin,idx)=> tableGainers.appendChild(buildRow(coin,idx,'vol')));
  byLosers.forEach((coin,idx)=> tableLosers.appendChild(buildRow(coin,idx,'vol')));
  byVolume.forEach((coin,idx)=> tableVolume.appendChild(buildRow(coin,idx,'vol')));

  updateRowsLabels();
  
  // Apply search filter after rendering
  if (currentSearchQuery) {
    applySearchFilter(currentSearchQuery);
  }
}

function bindRows(){
  const allTables = document.querySelectorAll('.market-table tbody');
  allTables.forEach(tbody => {
    tbody.addEventListener('click', (e)=>{
      const tr = e.target.closest('tr');
      if (!tr) return;
      openModalFromRow(tr);
    });
  });
}

function bindSegmentFilter(){
  const group = document.querySelector('[data-segment-group]');
  if (!group) return;

  group.addEventListener('click', (e)=>{
    const btn = e.target.closest('.tf-pill');
    if (!btn) return;

    const seg = btn.dataset.segment;
    if (!seg || seg === currentSegment) return;

    currentSegment = seg;

    group.querySelectorAll('.tf-pill').forEach(b=>{
      b.classList.toggle('active', b === btn);
    });

    if (TOP100_CACHE && TOP100_CACHE.length){
      renderTables(TOP100_CACHE);
      // Re-apply search filter after re-rendering
      if (currentSearchQuery) {
        applySearchFilter(currentSearchQuery);
      }
    }
  });
}

function bindRowsLimit(){
  const group = document.querySelector('[data-rows-group]');
  if (!group) return;

  group.addEventListener('click', (e)=>{
    const btn = e.target.closest('.tf-pill');
    if (!btn) return;

    const value = parseInt(btn.dataset.rows || '25', 10);
    if (!value || value === currentLimit) return;

    currentLimit = value;

    group.querySelectorAll('.tf-pill').forEach(b=>{
      b.classList.toggle('active', b === btn);
    });

    if (TOP100_CACHE && TOP100_CACHE.length){
      renderTables(TOP100_CACHE);
      // Re-apply search filter after re-rendering
      if (currentSearchQuery) {
        applySearchFilter(currentSearchQuery);
      }
    }
  });
}

/**
 * Apply search filter to all Market Overview tables.
 * Filters by asset symbol and name (case-insensitive).
 * 
 * @param {string} query - Search query string
 */
function applySearchFilter(query) {
  if (!query || typeof query !== 'string') {
    // Show all rows if query is empty
    document.querySelectorAll('.market-table tbody tr').forEach(tr => {
      tr.classList.remove('search-hidden');
      tr.style.display = '';
    });
    return;
  }

  const searchLower = query.trim().toLowerCase();
  if (!searchLower) {
    // Clear filter if empty
    document.querySelectorAll('.market-table tbody tr').forEach(tr => {
      tr.classList.remove('search-hidden');
      tr.style.display = '';
    });
    return;
  }

  // Filter all Market Overview tables
  const tables = [
    '#table-top-cap',
    '#table-gainers',
    '#table-losers',
    '#table-volume'
  ];

  tables.forEach(tableSelector => {
    const tbody = document.querySelector(`${tableSelector} tbody`);
    if (!tbody) return;

    const rows = tbody.querySelectorAll('tr');
    rows.forEach(tr => {
      // Get symbol and name from row data attributes or cell content
      const symbol = tr.dataset.symbol || '';
      const name = tr.dataset.name || '';
      
      // Also try to extract from asset cell if data attributes not available
      const assetCell = tr.querySelector('.market-table-asset');
      if (assetCell) {
        const nameEl = assetCell.querySelector('.market-table-name');
        const symbolEl = assetCell.querySelector('.market-table-symbol');
        const rowSymbol = (symbolEl?.textContent || symbol).toLowerCase();
        const rowName = (nameEl?.textContent || name).toLowerCase();
        
        const matches = rowSymbol.includes(searchLower) || rowName.includes(searchLower);
        
        if (matches) {
          tr.classList.remove('search-hidden');
          tr.style.display = '';
        } else {
          tr.classList.add('search-hidden');
          tr.style.display = 'none';
        }
      }
    });
  });
}

/**
 * Bind search input handler with debouncing.
 */
function bindMarketSearch() {
  const searchInput = document.getElementById('market-search-input');
  if (!searchInput) return;

  // Debounce search with 180ms delay
  const debouncedSearch = window.debounce ? window.debounce((query) => {
    currentSearchQuery = query;
    applySearchFilter(query);
  }, 180) : (query) => {
    currentSearchQuery = query;
    applySearchFilter(query);
  };

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value;
    debouncedSearch(query);
  });

  // Clear filter on ESC key
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      searchInput.value = '';
      currentSearchQuery = '';
      applySearchFilter('');
      searchInput.blur();
    }
  });
}

/**
 * Bind export button for Top Market Cap table.
 */
function bindMarketExport() {
  const exportBtn = document.getElementById('top-market-cap-export-btn');
  const table = document.getElementById('table-top-cap');
  
  if (!exportBtn || !table) return;

  exportBtn.addEventListener('click', () => {
    if (window.exportTableToCSV) {
      window.exportTableToCSV(table, 'alphaboardfx-top-market-cap.csv');
    } else {
      console.error('exportTableToCSV function not available');
    }
  });
}

export async function initTopTables(){
  const coins = await loadTop100();
  if (!coins || !coins.length) return;
  renderTables(coins);
  bindRows();
  bindModalClose();
  bindSegmentFilter();
  bindRowsLimit();
  bindMarketSearch();
  bindMarketExport();
}
