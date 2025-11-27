// top100.module.js – mock top 100 heatmap with mini charts

const MOCK_TOP100 = (() => {
  const baseCoins = [
    { name:'Bitcoin',   symbol:'BTC',  price:86584,  change: 4.8,  cap: 1100 },
    { name:'Ethereum',  symbol:'ETH',  price:2834,   change: 3.2,  cap: 340 },
    { name:'Tether',    symbol:'USDT', price:1.00,   change: 0.1,  cap: 110 },
    { name:'BNB',       symbol:'BNB',  price:385.4,  change:-1.4,  cap: 88  },
    { name:'Solana',    symbol:'SOL',  price:130.8,  change: 6.4,  cap: 60  },
    { name:'XRP',       symbol:'XRP',  price:0.74,   change: 2.1,  cap: 45  },
    { name:'Dogecoin',  symbol:'DOGE', price:0.21,   change: 8.4,  cap: 40  },
    { name:'Cardano',   symbol:'ADA',  price:0.54,   change:-3.5,  cap: 38  },
    { name:'Avalanche', symbol:'AVAX', price:52.1,   change:-5.9,  cap: 30  },
    { name:'Chainlink', symbol:'LINK', price:17.2,   change: 8.1,  cap: 24  }
  ];

  const list = [];
  for (let i = 0; i < 100; i++) {
    const base = baseCoins[i % baseCoins.length];
    const noise = (Math.random() - 0.5) * 0.12;
    const change = +(base.change * (1 + noise)).toFixed(1);
    const priceFactor = 1 + (Math.random() - 0.5) * 0.18;
    const price = +(base.price * priceFactor).toFixed(base.price < 2 ? 4 : base.price < 100 ? 2 : 0);
    const cap = Math.max(3, base.cap * (1 - i * 0.012));

    list.push({
      rank: i + 1,
      name: base.name + (i >= baseCoins.length ? ' ' + (i + 1) : ''),
      symbol: base.symbol,
      price,
      change,
      cap
    });
  }
  return list;
})();

function formatCap(cap){
  if (cap >= 1000) return (cap / 1000).toFixed(1) + 'T';
  if (cap >= 1) return cap.toFixed(0) + 'B';
  return (cap * 1000).toFixed(0) + 'M';
}

function colorForChange(change){
  const max = 12;
  const min = -12;
  const clamped = Math.max(min, Math.min(max, change));
  if (clamped >= 0) {
    const t = clamped / max;
    const g1 = 48 + Math.round(80 * t);
    return `linear-gradient(135deg, rgba(22,163,74,${0.6 + 0.3*t}), rgba(6,95,70,0.95))`;
  }
  const t = Math.abs(clamped / min);
  return `linear-gradient(135deg, rgba(248,113,113,${0.55 + 0.3*t}), rgba(127,29,29,0.95))`;
}

function sizeClass(rank){
  if (rank <= 10) return 'heatmap-size-lg';
  if (rank <= 40) return 'heatmap-size-md';
  return 'heatmap-size-sm';
}

function createTile(coin){
  const tile = document.createElement('div');
  tile.className = `heatmap-tile ${sizeClass(coin.rank)}`;
  tile.style.backgroundImage = colorForChange(coin.change);

  const header = document.createElement('div');
  header.className = 'heatmap-header';

  const left = document.createElement('div');
  const name = document.createElement('div');
  name.className = 'heatmap-name';
  name.textContent = coin.name;

  const symbol = document.createElement('div');
  symbol.className = 'heatmap-symbol';
  symbol.textContent = coin.symbol;

  left.appendChild(name);
  left.appendChild(symbol);

  const change = document.createElement('div');
  change.className = 'heatmap-change ' + (coin.change >= 0 ? 'pos' : 'neg');
  const sign = coin.change >= 0 ? '+' : '';
  change.textContent = sign + coin.change.toFixed(1) + '%';

  header.appendChild(left);
  header.appendChild(change);

  const footer = document.createElement('div');
  footer.className = 'heatmap-footer';

  const price = document.createElement('div');
  price.className = 'heatmap-price';
  price.textContent = '$' + coin.price.toLocaleString();

  const cap = document.createElement('div');
  cap.className = 'heatmap-cap';
  cap.textContent = formatCap(coin.cap);

  const miniWrap = document.createElement('div');
  miniWrap.className = 'heatmap-mini';

  const miniCanvas = document.createElement('canvas');
  miniCanvas.width = 54;
  miniCanvas.height = 22;
  miniCanvas.dataset.symbol = coin.symbol;
  miniCanvas.dataset.change = coin.change.toString();
  miniWrap.appendChild(miniCanvas);

  footer.appendChild(price);
  footer.appendChild(cap);
  footer.appendChild(miniWrap);

  tile.appendChild(header);
  tile.appendChild(footer);

  return tile;
}

// simple micro sparkline using raw Canvas2D (bez Chart.js)
function drawMiniSpark(canvas, change){
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0,0,w,h);

  const points = [];
  const steps = 8;
  let base = h * 0.55;
  let drift = change >= 0 ? -1 : 1;
  for (let i = 0; i < steps; i++){
    base += (Math.random() - 0.5) * 3 + drift;
    base = Math.max(h*0.15, Math.min(h*0.85, base));
    points.push({ x: (w/(steps-1))*i, y: base });
  }

  const grad = ctx.createLinearGradient(0,0,0,h);
  if (change >= 0){
    grad.addColorStop(0,'rgba(22,163,74,0.7)');
    grad.addColorStop(1,'rgba(22,163,74,0.0)');
  }else{
    grad.addColorStop(0,'rgba(248,113,113,0.7)');
    grad.addColorStop(1,'rgba(248,113,113,0.0)');
  }

  ctx.beginPath();
  ctx.moveTo(points[0].x, h);
  points.forEach(p => ctx.lineTo(p.x,p.y));
  ctx.lineTo(points[points.length-1].x,h);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.beginPath();
  points.forEach((p,i)=>{
    if (i===0) ctx.moveTo(p.x,p.y);
    else ctx.lineTo(p.x,p.y);
  });
  ctx.strokeStyle = change >= 0 ? '#22c55e' : '#f97316';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

export function initTop100Heatmap(){
  const container = document.getElementById('top100-heatmap');
  if (!container) return;

  container.innerHTML = '';

  MOCK_TOP100.forEach(coin => {
    const tile = createTile(coin);
    container.appendChild(tile);
  });

  // draw minis
  const minis = container.querySelectorAll('.heatmap-mini canvas');
  minis.forEach(c => {
    const change = parseFloat(c.dataset.change || '0');
    drawMiniSpark(c, change);
  });
}

