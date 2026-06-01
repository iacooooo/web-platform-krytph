// PEA Stock Alerts — Signaux d'achat actions éligibles PEA

const PEA_STOCKS = [
  { symbol: 'AIR.PA',  name: 'Airbus',              sector: 'Aéronautique'       },
  { symbol: 'AI.PA',   name: 'Air Liquide',          sector: 'Industrie chimique' },
  { symbol: 'SAN.PA',  name: 'Sanofi',               sector: 'Santé'              },
  { symbol: 'OR.PA',   name: "L'Oréal",              sector: 'Consommation'       },
  { symbol: 'MC.PA',   name: 'LVMH',                 sector: 'Luxe'               },
  { symbol: 'TTE.PA',  name: 'TotalEnergies',        sector: 'Énergie'            },
  { symbol: 'BNP.PA',  name: 'BNP Paribas',          sector: 'Finance'            },
  { symbol: 'SU.PA',   name: 'Schneider Electric',   sector: 'Électrotechnique'   },
  { symbol: 'SAF.PA',  name: 'Safran',               sector: 'Aéronautique'       },
  { symbol: 'CS.PA',   name: 'AXA',                  sector: 'Assurance'          },
  { symbol: 'BN.PA',   name: 'Danone',               sector: 'Alimentation'       },
  { symbol: 'RMS.PA',  name: 'Hermès',               sector: 'Luxe'               },
  { symbol: 'KER.PA',  name: 'Kering',               sector: 'Luxe'               },
  { symbol: 'SGO.PA',  name: 'Saint-Gobain',         sector: 'Matériaux'          },
  { symbol: 'ENGI.PA', name: 'Engie',                sector: 'Énergie'            },
  { symbol: 'VIE.PA',  name: 'Veolia',               sector: 'Services publics'   },
  { symbol: 'ORA.PA',  name: 'Orange',               sector: 'Télécom'            },
  { symbol: 'GLE.PA',  name: 'Société Générale',     sector: 'Finance'            },
  { symbol: 'RNO.PA',  name: 'Renault',              sector: 'Automobile'         },
  { symbol: 'CA.PA',   name: 'Carrefour',            sector: 'Distribution'       },
];

// Fallback demo data (used when the Yahoo Finance API is blocked by CORS)
const DEMO_DATA = [
  { symbol: 'RNO.PA',  name: 'Renault',            sector: 'Automobile',        price:   38.20, change: -3.4, rsi: 24.8, sma20:   44.1,  sma50:   48.5,  low52:   35.80, high52:   58.90, distFromLow:  6.7 },
  { symbol: 'GLE.PA',  name: 'Société Générale',   sector: 'Finance',           price:   27.35, change: -2.8, rsi: 27.3, sma20:   32.5,  sma50:   35.8,  low52:   25.90, high52:   42.10, distFromLow:  5.6 },
  { symbol: 'KER.PA',  name: 'Kering',             sector: 'Luxe',              price:  265.50, change: -1.9, rsi: 29.1, sma20:  290.0,  sma50:  320.0,  low52:  250.00, high52:  420.00, distFromLow:  6.2 },
  { symbol: 'BN.PA',   name: 'Danone',             sector: 'Alimentation',      price:   54.80, change: -1.2, rsi: 33.5, sma20:   58.2,  sma50:   61.5,  low52:   51.30, high52:   68.40, distFromLow:  6.8 },
  { symbol: 'CA.PA',   name: 'Carrefour',          sector: 'Distribution',      price:   16.90, change: -0.8, rsi: 35.2, sma20:   18.3,  sma50:   19.8,  low52:   15.80, high52:   22.50, distFromLow:  7.0 },
  { symbol: 'ORA.PA',  name: 'Orange',             sector: 'Télécom',           price:   11.85, change: -0.5, rsi: 38.4, sma20:   12.4,  sma50:   12.8,  low52:   11.20, high52:   13.90, distFromLow:  5.8 },
  { symbol: 'ENGI.PA', name: 'Engie',              sector: 'Énergie',           price:   14.42, change:  0.3, rsi: 42.1, sma20:   14.8,  sma50:   15.3,  low52:   13.10, high52:   17.60, distFromLow: 10.1 },
  { symbol: 'BNP.PA',  name: 'BNP Paribas',        sector: 'Finance',           price:   56.80, change:  0.6, rsi: 44.8, sma20:   58.5,  sma50:   60.2,  low52:   48.90, high52:   69.80, distFromLow: 16.2 },
  { symbol: 'VIE.PA',  name: 'Veolia',             sector: 'Services publics',  price:   24.62, change:  0.2, rsi: 46.3, sma20:   25.1,  sma50:   25.8,  low52:   21.50, high52:   29.30, distFromLow: 14.5 },
  { symbol: 'TTE.PA',  name: 'TotalEnergies',      sector: 'Énergie',           price:   58.92, change:  1.1, rsi: 48.5, sma20:   59.8,  sma50:   61.2,  low52:   52.80, high52:   66.50, distFromLow: 11.6 },
  { symbol: 'CS.PA',   name: 'AXA',                sector: 'Assurance',         price:   37.85, change:  0.4, rsi: 51.2, sma20:   37.5,  sma50:   36.8,  low52:   30.20, high52:   40.50, distFromLow: 25.3 },
  { symbol: 'SGO.PA',  name: 'Saint-Gobain',       sector: 'Matériaux',         price:   78.50, change:  1.5, rsi: 53.4, sma20:   77.2,  sma50:   75.8,  low52:   60.40, high52:   88.60, distFromLow: 29.9 },
  { symbol: 'SAN.PA',  name: 'Sanofi',             sector: 'Santé',             price:   93.75, change:  0.8, rsi: 54.6, sma20:   92.5,  sma50:   90.2,  low52:   82.30, high52:  108.50, distFromLow: 13.9 },
  { symbol: 'AI.PA',   name: 'Air Liquide',        sector: 'Industrie chimique', price:  174.80, change:  0.9, rsi: 56.1, sma20:  172.5,  sma50:  169.8,  low52:  155.20, high52:  188.40, distFromLow: 12.6 },
  { symbol: 'SU.PA',   name: 'Schneider Electric', sector: 'Électrotechnique',  price:  215.40, change:  1.8, rsi: 59.3, sma20:  210.2,  sma50:  205.8,  low52:  182.50, high52:  235.60, distFromLow: 18.0 },
  { symbol: 'OR.PA',   name: "L'Oréal",            sector: 'Consommation',      price:  318.50, change:  2.1, rsi: 61.4, sma20:  312.8,  sma50:  305.5,  low52:  285.00, high52:  352.00, distFromLow: 11.8 },
  { symbol: 'SAF.PA',  name: 'Safran',             sector: 'Aéronautique',      price:  214.80, change:  1.6, rsi: 63.7, sma20:  208.5,  sma50:  200.2,  low52:  175.30, high52:  228.40, distFromLow: 22.5 },
  { symbol: 'AIR.PA',  name: 'Airbus',             sector: 'Aéronautique',      price:  167.84, change:  1.2, rsi: 66.3, sma20:  162.5,  sma50:  155.8,  low52:  120.06, high52:  177.94, distFromLow: 39.8 },
  { symbol: 'RMS.PA',  name: 'Hermès',             sector: 'Luxe',              price: 2185.00, change:  2.4, rsi: 69.9, sma20: 2120.0,  sma50: 2050.0,  low52: 1780.00, high52: 2280.00, distFromLow: 22.8 },
  { symbol: 'MC.PA',   name: 'LVMH',               sector: 'Luxe',              price:  578.50, change:  3.2, rsi: 73.1, sma20:  548.8,  sma50:  520.5,  low52:  450.00, high52:  620.00, distFromLow: 28.6 },
];

// ── Technical analysis ──────────────────────────────────────────────────────

function calculateRSI(closes, period = 14) {
  const valid = closes.filter(c => c != null && !isNaN(c));
  if (valid.length < period + 1) return null;

  let avgGain = 0, avgLoss = 0;
  for (let i = 1; i <= period; i++) {
    const d = valid[i] - valid[i - 1];
    if (d > 0) avgGain += d; else avgLoss -= d;
  }
  avgGain /= period;
  avgLoss /= period;

  for (let i = period + 1; i < valid.length; i++) {
    const d = valid[i] - valid[i - 1];
    avgGain = (avgGain * (period - 1) + Math.max(0, d))  / period;
    avgLoss = (avgLoss * (period - 1) + Math.max(0, -d)) / period;
  }

  if (avgLoss === 0) return 100;
  return 100 - (100 / (1 + avgGain / avgLoss));
}

function calculateSMA(closes, period) {
  const valid = closes.filter(c => c != null && !isNaN(c));
  if (valid.length < period) return null;
  const slice = valid.slice(-period);
  return slice.reduce((s, c) => s + c, 0) / period;
}

// ── Signal computation ──────────────────────────────────────────────────────

function computeSignal({ rsi, distFromLow }) {
  let score = 0;

  if (rsi !== null) {
    if (rsi < 30)      score += 4;
    else if (rsi < 40) score += 2;
    else if (rsi < 50) score += 1;
    else if (rsi > 70) score -= 2;
    else if (rsi > 60) score -= 1;
  }

  if (distFromLow < 5)       score += 4;
  else if (distFromLow < 10) score += 2;
  else if (distFromLow < 20) score += 1;

  if (score >= 6) return 'ACHAT FORT';
  if (score >= 4) return 'ACHAT';
  if (score >= 2) return 'NEUTRE';
  return 'PRUDENCE';
}

const SIGNAL_ORDER = { 'ACHAT FORT': 4, 'ACHAT': 3, 'NEUTRE': 2, 'PRUDENCE': 1 };

const SIGNAL_CLASS = {
  'ACHAT FORT': 'fort',
  'ACHAT':      'achat',
  'NEUTRE':     'neutre',
  'PRUDENCE':   'prudence',
};

// ── Data fetching ───────────────────────────────────────────────────────────

async function fetchChartData(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1y`;

  // Try direct (works without CORS restrictions in some environments)
  try {
    const r = await fetch(url);
    if (r.ok) {
      const d = await r.json();
      if (d?.chart?.result?.[0]) return d.chart.result[0];
    }
  } catch {}

  // Fallback: public CORS proxy
  try {
    const r = await fetch(`https://corsproxy.io/?${encodeURIComponent(url)}`);
    if (r.ok) {
      const d = await r.json();
      if (d?.chart?.result?.[0]) return d.chart.result[0];
    }
  } catch {}

  return null;
}

function parseChartResult(stock, result) {
  const meta   = result.meta;
  const closes = (result.indicators?.quote?.[0]?.close) || [];

  const price    = meta.regularMarketPrice;
  const prevClose = meta.chartPreviousClose || meta.previousClose || price;
  const change   = ((price - prevClose) / prevClose) * 100;

  const rsi   = calculateRSI(closes);
  const sma20 = calculateSMA(closes, 20);
  const sma50 = calculateSMA(closes, 50);

  const validCloses = closes.filter(Boolean);
  const low52  = meta.fiftyTwoWeekLow  || Math.min(...validCloses);
  const high52 = meta.fiftyTwoWeekHigh || Math.max(...validCloses);
  const distFromLow = ((price - low52) / low52) * 100;

  return { ...stock, price, change, rsi, sma20, sma50, low52, high52, distFromLow };
}

// ── Rendering ───────────────────────────────────────────────────────────────

function fmtPrice(p) {
  return p.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function rsiColor(rsi) {
  if (rsi === null) return '#9ca3af';
  if (rsi < 30) return '#16a34a';
  if (rsi < 40) return '#4ade80';
  if (rsi < 50) return '#6b7280';
  if (rsi > 70) return '#dc2626';
  if (rsi > 60) return '#f97316';
  return '#6b7280';
}

function signalHint(signal, rsi, distFromLow) {
  if (signal === 'ACHAT FORT') return `RSI survendu (${rsi?.toFixed(1)}) · proche du plus bas 52 sem.`;
  if (signal === 'ACHAT') {
    if (rsi < 40) return `RSI bas (${rsi?.toFixed(1)}) — signal d'achat technique`;
    return `Proche du plus bas 52 semaines (+${distFromLow.toFixed(1)}%)`;
  }
  if (signal === 'NEUTRE') return 'Pas de signal fort actuellement — surveiller';
  return 'RSI élevé ou momentum baissier — attendre une correction';
}

function renderCard(stock) {
  const signal = computeSignal(stock);
  const cls    = SIGNAL_CLASS[signal];
  const changePfx = stock.change >= 0 ? '+' : '';
  const changeCls = stock.change >= 0 ? 'pos' : 'neg';
  const sma50Txt = stock.sma50 ? stock.sma50.toLocaleString('fr-FR', { maximumFractionDigits: 0 }) : '—';
  const sma50Cls = stock.price < (stock.sma50 ?? Infinity) ? 'neg' : 'pos';

  return `
<div class="stock-card signal-${cls}" data-signal="${signal}" data-sector="${stock.sector}">
  ${stock.demo ? '<span class="demo-tag">DÉMO</span>' : ''}
  <div class="card-top">
    <div class="card-name">
      <span class="stock-name">${stock.name}</span>
      <span class="stock-symbol">${stock.symbol}</span>
    </div>
    <span class="signal-badge badge-${cls}">${signal}</span>
  </div>
  <div class="card-price-row">
    <span class="stock-price">${fmtPrice(stock.price)} €</span>
    <span class="stock-change ${changeCls}">${changePfx}${stock.change.toFixed(2)}%</span>
  </div>
  <span class="card-sector">${stock.sector}</span>
  <div class="card-indicators">
    <div class="indicator">
      <span class="ind-label">RSI 14</span>
      <span class="ind-value" style="color:${rsiColor(stock.rsi)}">${stock.rsi !== null ? stock.rsi.toFixed(1) : '—'}</span>
    </div>
    <div class="indicator">
      <span class="ind-label">Dist. bas 52s</span>
      <span class="ind-value">+${stock.distFromLow.toFixed(1)}%</span>
    </div>
    <div class="indicator">
      <span class="ind-label">SMA 50</span>
      <span class="ind-value ${sma50Cls}">${sma50Txt}</span>
    </div>
  </div>
  <div class="card-hint">${signalHint(signal, stock.rsi, stock.distFromLow)}</div>
</div>`;
}

function renderSkeletons(n) {
  return Array.from({ length: n }, () => `
<div class="stock-card skeleton">
  <div class="sk sk-title"></div>
  <div class="sk sk-price"></div>
  <div class="sk sk-bar"></div>
</div>`).join('');
}

// ── State & UI ──────────────────────────────────────────────────────────────

let allStocks = [];

function renderGrid() {
  const sectorVal = document.getElementById('sector-filter').value;
  const signalVal = document.getElementById('signal-filter').value;

  let list = allStocks;
  if (sectorVal) list = list.filter(s => s.sector === sectorVal);
  if (signalVal) list = list.filter(s => computeSignal(s) === signalVal);

  list = [...list].sort(
    (a, b) => SIGNAL_ORDER[computeSignal(b)] - SIGNAL_ORDER[computeSignal(a)]
  );

  const grid = document.getElementById('stocks-grid');
  grid.innerHTML = list.length
    ? list.map(renderCard).join('')
    : '<p class="no-results">Aucune action ne correspond aux filtres.</p>';
}

function updateStats() {
  const counts = { 'ACHAT FORT': 0, 'ACHAT': 0, 'NEUTRE': 0, 'PRUDENCE': 0 };
  allStocks.forEach(s => { counts[computeSignal(s)]++; });
  document.getElementById('badge-fort').textContent    = `${counts['ACHAT FORT']} Achat Fort`;
  document.getElementById('badge-achat').textContent   = `${counts['ACHAT']} Achat`;
  document.getElementById('badge-neutre').textContent  = `${counts['NEUTRE']} Neutre`;
  document.getElementById('badge-prudence').textContent = `${counts['PRUDENCE']} Prudence`;
}

function populateSectors() {
  const sel     = document.getElementById('sector-filter');
  const current = sel.value;
  // Keep the "Tous" option, rebuild the rest
  while (sel.options.length > 1) sel.remove(1);
  const sectors = [...new Set(allStocks.map(s => s.sector))].sort();
  sectors.forEach(sec => {
    const opt = document.createElement('option');
    opt.value = sec;
    opt.textContent = sec;
    sel.appendChild(opt);
  });
  sel.value = current;
}

function updateMarketBadge() {
  const now   = new Date();
  const paris = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
  const day   = paris.getDay();
  const t     = paris.getHours() * 100 + paris.getMinutes();
  const open  = day >= 1 && day <= 5 && t >= 900 && t < 1730;
  const badge = document.getElementById('market-badge');
  badge.textContent = open ? '● Marché ouvert' : '● Marché fermé';
  badge.className   = `market-badge ${open ? 'open' : 'closed'}`;
}

// ── Load pipeline ───────────────────────────────────────────────────────────

async function loadData() {
  const btn  = document.getElementById('refresh-btn');
  const grid = document.getElementById('stocks-grid');
  btn.disabled    = true;
  btn.textContent = '↻ Chargement...';
  grid.innerHTML  = renderSkeletons(PEA_STOCKS.length);

  const results = [];
  const BATCH   = 5;

  for (let i = 0; i < PEA_STOCKS.length; i += BATCH) {
    const batch = PEA_STOCKS.slice(i, i + BATCH);
    const fetched = await Promise.all(
      batch.map(async stock => {
        try {
          const result = await fetchChartData(stock.symbol);
          if (result) return parseChartResult(stock, result);
        } catch {}
        return null;
      })
    );
    results.push(...fetched.filter(Boolean));
  }

  const useDemo = results.length === 0;
  allStocks = useDemo
    ? DEMO_DATA.map(d => ({ ...d, demo: true }))
    : results;

  document.getElementById('demo-banner').classList.toggle('hidden', !useDemo);

  populateSectors();
  updateStats();
  renderGrid();

  const t = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  document.getElementById('last-update').textContent = `Mise à jour : ${t}`;
  btn.disabled    = false;
  btn.textContent = '↻ Actualiser';
}

// ── Init ────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  updateMarketBadge();
  setInterval(updateMarketBadge, 60_000);

  document.getElementById('refresh-btn').addEventListener('click', loadData);
  document.getElementById('sector-filter').addEventListener('change', renderGrid);
  document.getElementById('signal-filter').addEventListener('change', renderGrid);

  loadData();
  // Auto-refresh every 5 minutes
  setInterval(loadData, 5 * 60_000);
});
