import React from 'react';
import './App.css';
import { Layers } from 'lucide-react';

interface Holding {
  name: string;
  ticker: string;
  eps: number;
  weight: number;
}

const HOLDINGS: Holding[] = [
  { name: 'HDFC Bank', ticker: 'HDFCBANK', eps: 13.43, weight: 10 },
  { name: 'Reliance Industries', ticker: 'RELIANCE', eps: 59.69, weight: 10 },
  { name: 'ICICI Bank', ticker: 'ICICIBANK', eps: 163.67, weight: 10 },
  { name: 'Infosys', ticker: 'INFY', eps: 75.31, weight: 10 },
  { name: 'Tata Consultancy Services', ticker: 'TCS', eps: 38.37, weight: 10 },
  { name: 'ITC Limited', ticker: 'ITC', eps: 16.51, weight: 10 },
  { name: 'Larsen & Toubro', ticker: 'LT', eps: 37.81, weight: 10 },
  { name: 'Bharti Airtel', ticker: 'BHARTIARTL', eps: 50.83, weight: 10 },
  { name: 'State Bank of India', ticker: 'SBIN', eps: 97.29, weight: 10 },
  { name: 'Axis Bank', ticker: 'AXISBANK', eps: 24.76, weight: 10 },
];

export const App: React.FC = () => {
  const lookthroughEPS = 57.77;
  const totalHoldings = HOLDINGS.length;

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="logo-area">
          <Layers className="logo-icon" size={28} />
          <span className="brand-name">etfwrites.com</span>
        </div>
        <div className="badge">
          <div className="pulse" />
          <span>Self-RAG Verified</span>
        </div>
      </header>

      {/* Hero Lookthrough Metric */}
      <section className="hero-card">
        <div className="hero-subtitle">Concentrated Bluechip Analytics</div>
        <h1 className="hero-title">DSP Nifty Top 10 Equal Weight ETF</h1>

        <div className="hero-metric-wrapper">
          <div className="hero-metric">₹{lookthroughEPS.toFixed(2)}</div>
          <div className="hero-metric-label">
            Lookthrough Earnings Per Share (EPS)
          </div>
        </div>

        <div className="hero-stats">
          <div className="stat-item">
            <span className="stat-name">Holdings Coverage</span>
            <span className="stat-val">{totalHoldings} of {totalHoldings} (100%)</span>
          </div>
          <div className="stat-item">
            <span className="stat-name">Portfolio Weighting</span>
            <span className="stat-val">Equal Weight (10% each)</span>
          </div>
          <div className="stat-item">
            <span className="stat-name">Data Pipeline</span>
            <span className="stat-val">LangGraph Self-RAG</span>
          </div>
          <div className="stat-item">
            <span className="stat-name">Verification Model</span>
            <span className="stat-val">Gemini 3.5 Flash Lite</span>
          </div>
        </div>
      </section>

      {/* Portfolio Holdings Breakdown */}
      <section className="holdings-section">
        <div className="holdings-header">
          <h2 className="holdings-title">Constituent Lookthrough Breakdown</h2>
        </div>

        <div className="table-card">
          <table className="holdings-table">
            <thead>
              <tr>
                <th>Holding</th>
                <th>Ticker</th>
                <th>Standalone EPS</th>
                <th>Weight</th>
                <th>Contribution</th>
              </tr>
            </thead>
            <tbody>
              {HOLDINGS.map((item, idx) => {
                const contribution = (item.eps * (item.weight / 100)).toFixed(2);
                return (
                  <tr key={item.ticker}>
                    <td>
                      <div className="company-cell">
                        <span className="company-rank">#{idx + 1}</span>
                        <span>{item.name}</span>
                      </div>
                    </td>
                    <td className="val-cell">{item.ticker}</td>
                    <td className="val-cell">₹{item.eps.toFixed(2)}</td>
                    <td>
                      <span className="weight-badge">{item.weight}%</span>
                    </td>
                    <td className="val-cell" style={{ color: 'var(--accent-cyan)' }}>
                      ₹{contribution}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Methodology Section */}
      <footer className="footer-section">
        <div className="footer-title">Methodology & Source Data</div>
        <p>
          Lookthrough EPS provides investors with the underlying corporate earnings generated per index unit.
          This computation is derived by retrieving audited/TTM standalone earnings per share for all constituent
          companies via a self-correcting <strong>LangGraph Self-RAG</strong> agent pipeline, filtering for hallucinations,
          and aggregating by the respective portfolio weights (10.0% each).
        </p>
      </footer>
    </div>
  );
};

export default App;
