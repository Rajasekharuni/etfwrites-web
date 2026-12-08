import React, { useState, useEffect } from 'react';
import './App.css';
import {
  Layers,
  ShieldCheck,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import {
  ETF_SUMMARY_METRICS,
  QUARTERLY_BEAT_MISS_DATA,
  FORWARD_CONSENSUS_DATA,
} from './data/holdingsData';

type TabView = 'all' | 'summary' | 'beat_miss' | 'forward';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabView>('all');

  // Handle URL hash changes and deep linking
  useEffect(() => {
    const handleHashNavigation = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash.includes('table-2') || hash.includes('beat') || hash.includes('miss')) {
        const el = document.getElementById('table-2');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else if (hash.includes('table-3') || hash.includes('forward')) {
        const el = document.getElementById('table-3');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else if (hash.includes('table-1') || hash.includes('summary')) {
        const el = document.getElementById('table-1');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };

    // Run on mount
    handleHashNavigation();
    window.addEventListener('hashchange', handleHashNavigation);
    return () => window.removeEventListener('hashchange', handleHashNavigation);
  }, []);

  const handleNavClick = (tab: TabView, targetId: string) => {
    setActiveTab(tab);
    window.history.pushState(null, '', `#${targetId}`);
    setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  // Summary Metrics Rows for Table 1
  const summaryRows = [
    {
      metric: 'ETF Reference Price (P_ETF)',
      value: `₹${ETF_SUMMARY_METRICS.etfPrice.toFixed(2)}`,
      description: 'Traded unit market reference price',
    },
    {
      metric: 'Actual Lookthrough EPS (TTM)',
      value: `₹${ETF_SUMMARY_METRICS.actualLookthroughTtmEps.toFixed(2)}`,
      description: 'Audited historical 12-month earnings generated per ETF share',
    },
    {
      metric: 'Expected Lookthrough EPS (FY+1)',
      value: `₹${ETF_SUMMARY_METRICS.expectedLookthroughForwardEps.toFixed(2)}`,
      description: 'Projected 12-month forward earnings per ETF share',
    },
    {
      metric: 'Projected Lookthrough Earnings Growth',
      value: `+${ETF_SUMMARY_METRICS.projectedEarningsGrowth.toFixed(1)}%`,
      description: 'Forward portfolio earnings expansion rate',
    },
    {
      metric: 'Trailing P/E Ratio',
      value: `${ETF_SUMMARY_METRICS.trailingPe.toFixed(1)}x`,
      description: 'Current price multiple over trailing earnings',
    },
    {
      metric: 'Implied Forward P/E Ratio',
      value: `${ETF_SUMMARY_METRICS.forwardPe.toFixed(1)}x`,
      description: 'Valuation multiple factoring in FY26E consensus earnings',
    },
    {
      metric: 'Valuation Multiple Compression',
      value: `${ETF_SUMMARY_METRICS.peCompression.toFixed(1)} turns`,
      description: 'Forward earnings discount',
    },
    {
      metric: 'Earnings Beat / Miss',
      value: ETF_SUMMARY_METRICS.lastQuarterBeatStatus,
      description: 'Previous quarter aggregate delivery vs. market consensus',
      isHighlight: true,
    },
    {
      metric: 'Holdings Coverage',
      value: ETF_SUMMARY_METRICS.holdingsCoverage,
      description: 'Verified across all equal-weighted bluechip constituents',
    },
  ];

  // Totals for Table 2 (Quarterly Beat / Miss)
  const totalActualQtrEps = QUARTERLY_BEAT_MISS_DATA.reduce((acc, h) => acc + h.actualQtrEps, 0);
  const totalExpectedQtrEps = QUARTERLY_BEAT_MISS_DATA.reduce((acc, h) => acc + h.expectedQtrEps, 0);
  const totalActualQtrContrib = QUARTERLY_BEAT_MISS_DATA.reduce((acc, h) => acc + h.actualQtrContribution, 0);
  const totalExpectedQtrContrib = QUARTERLY_BEAT_MISS_DATA.reduce((acc, h) => acc + h.expectedQtrContribution, 0);

  // Totals for Table 3 (Forward FY26E)
  const totalActualTtmEps = FORWARD_CONSENSUS_DATA.reduce((acc, h) => acc + h.actualTtmEps, 0);
  const totalForwardEps = FORWARD_CONSENSUS_DATA.reduce((acc, h) => acc + h.forwardEps, 0);
  const totalActualContrib = FORWARD_CONSENSUS_DATA.reduce((acc, h) => acc + h.actualContribution, 0);
  const totalForwardContrib = FORWARD_CONSENSUS_DATA.reduce((acc, h) => acc + h.forwardContribution, 0);

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="logo-area">
          <div className="logo-icon-wrapper">
            <Layers className="logo-icon" size={26} />
          </div>
          <div>
            <div className="brand-name">etfwrites.com</div>
            <div className="brand-tagline">DSP Nifty Top 10 Equal Weight ETF Analytics</div>
          </div>
        </div>

        <div className="header-badges">
          <div className="badge badge-rag">
            <div className="pulse" />
            <ShieldCheck size={14} />
            <span>LangGraph Self-RAG</span>
          </div>
          <div className="badge badge-version">
            <Sparkles size={13} />
            <span>v2.0 Active</span>
          </div>
        </div>
      </header>

      {/* Navigation Controls */}
      <nav className="tab-navigation" aria-label="Table Navigation">
        <button
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => handleNavClick('all', 'table-1')}
        >
          Complete Overview (All 3 Tables)
        </button>
        <button
          className={`tab-btn ${activeTab === 'summary' ? 'active' : ''}`}
          onClick={() => handleNavClick('summary', 'table-1')}
        >
          Table 1: Executive Summary
        </button>
        <button
          className={`tab-btn ${activeTab === 'beat_miss' ? 'active' : ''}`}
          onClick={() => handleNavClick('beat_miss', 'table-2')}
        >
          Table 2: Earnings Beat / Miss
        </button>
        <button
          className={`tab-btn ${activeTab === 'forward' ? 'active' : ''}`}
          onClick={() => handleNavClick('forward', 'table-3')}
        >
          Table 3: Consensus Forward EPS (FY26E)
        </button>
      </nav>

      {/* ========================================================================= */}
      {/* TABLE 1: Executive Summary & ETF-Level Metrics                            */}
      {/* ========================================================================= */}
      {(activeTab === 'all' || activeTab === 'summary') && (
        <section id="table-1" className="section-card table-section">
          <div className="section-header">
            <div className="section-title-wrap">
              <span className="table-badge">Table 1</span>
              <div>
                <h2 className="section-title">Executive Summary &amp; ETF-Level Metrics</h2>
                <div className="section-description">
                  Concentrated top-10 bluechip metrics, valuation ratios, and aggregate earnings surprise
                </div>
              </div>
            </div>
            <div className="badge badge-subtle">
              <Calendar size={13} />
              <span>December 2026 Reference</span>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="custom-table executive-table">
              <thead>
                <tr>
                  <th style={{ width: '35%' }}>Metric</th>
                  <th style={{ width: '22%' }}>Value</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {summaryRows.map((row) => (
                  <tr key={row.metric} className={row.isHighlight ? 'highlight-row' : ''}>
                    <td className="metric-title-cell">
                      <strong>{row.metric}</strong>
                    </td>
                    <td className="metric-value-cell">
                      {row.isHighlight ? (
                        <span className="badge-beat-large">{row.value}</span>
                      ) : (
                        <span className="val-text">{row.value}</span>
                      )}
                    </td>
                    <td className="metric-desc-cell">{row.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* TABLE 2: Earnings Beat / Miss                                              */}
      {/* ========================================================================= */}
      {(activeTab === 'all' || activeTab === 'beat_miss') && (
        <section id="table-2" className="section-card table-section">
          <div className="section-header">
            <div className="section-title-wrap">
              <span className="table-badge table-badge-beat">Table 2</span>
              <div>
                <h2 className="section-title">Earnings Beat / Miss</h2>
                <div className="section-description">
                  Comparing last quarter&apos;s actual results against what analysts had originally estimated across the 10 equal-weight constituents
                </div>
              </div>
            </div>
            <div className="beat-miss-pill">
              <CheckCircle2 size={14} />
              <span>ETF Aggregate: +4.1% Street Beat (9 Beats / 1 Miss)</span>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Constituent</th>
                  <th>Ticker</th>
                  <th>Sector</th>
                  <th>Weight</th>
                  <th className="text-right">Actual Qtr EPS</th>
                  <th className="text-right">Expected Qtr EPS</th>
                  <th className="text-center">Earnings Beat / Miss</th>
                  <th className="text-right">Actual Qtr Contrib.</th>
                  <th className="text-right">Expected Qtr Contrib.</th>
                </tr>
              </thead>
              <tbody>
                {QUARTERLY_BEAT_MISS_DATA.map((item, idx) => (
                  <tr key={item.ticker}>
                    <td className="text-muted">{idx + 1}</td>
                    <td className="font-semibold text-light">{item.name}</td>
                    <td className="ticker-cell">{item.ticker}</td>
                    <td>
                      <span className="sector-tag">{item.sector}</span>
                    </td>
                    <td>
                      <span className="weight-badge">{item.weight}%</span>
                    </td>
                    <td className="text-right val-cell font-bold text-accent">
                      ₹{item.actualQtrEps.toFixed(2)}
                    </td>
                    <td className="text-right val-cell text-muted">
                      ₹{item.expectedQtrEps.toFixed(2)}
                    </td>
                    <td className="text-center">
                      {item.status === 'Beat' ? (
                        <span className="status-badge status-beat">
                          <ArrowUpRight size={13} />
                          +{item.surprisePercent.toFixed(1)}% Beat
                        </span>
                      ) : (
                        <span className="status-badge status-miss">
                          <ArrowDownRight size={13} />
                          {item.surprisePercent.toFixed(1)}% Miss
                        </span>
                      )}
                    </td>
                    <td className="text-right val-cell text-accent">
                      ₹{item.actualQtrContribution.toFixed(2)}
                    </td>
                    <td className="text-right val-cell text-muted">
                      ₹{item.expectedQtrContribution.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="totals-row">
                  <td colSpan={5}>
                    <strong>Total Portfolio Aggregate (Equal Weight 100%)</strong>
                  </td>
                  <td className="text-right">
                    <strong>₹{totalActualQtrEps.toFixed(2)}</strong>
                  </td>
                  <td className="text-right">
                    <strong>₹{totalExpectedQtrEps.toFixed(2)}</strong>
                  </td>
                  <td className="text-center">
                    <span className="status-badge status-beat font-bold">
                      +{ETF_SUMMARY_METRICS.lastQuarterSurprisePercent}% Beat
                    </span>
                  </td>
                  <td className="text-right text-accent">
                    <strong>₹{totalActualQtrContrib.toFixed(2)}</strong>
                  </td>
                  <td className="text-right">
                    <strong>₹{totalExpectedQtrContrib.toFixed(2)}</strong>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* TABLE 3: Consensus Forward EPS (FY26E)                                     */}
      {/* ========================================================================= */}
      {(activeTab === 'all' || activeTab === 'forward') && (
        <section id="table-3" className="section-card table-section">
          <div className="section-header">
            <div className="section-title-wrap">
              <span className="table-badge table-badge-forward">Table 3</span>
              <div>
                <h2 className="section-title">Consensus Forward EPS (FY26E)</h2>
                <div className="section-description">
                  Next 12 months forward earnings power vs. Actual Lookthrough EPS (TTM)
                </div>
              </div>
            </div>
            <div className="growth-pill">
              <TrendingUp size={14} />
              <span>Projected Portfolio Earnings Expansion: +{ETF_SUMMARY_METRICS.projectedEarningsGrowth}%</span>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Constituent</th>
                  <th>Ticker</th>
                  <th>Sector</th>
                  <th>Weight</th>
                  <th className="text-right highlight-ttm">Actual Lookthrough EPS (TTM)</th>
                  <th className="text-right highlight-fwd">Consensus Forward EPS (FY26E)</th>
                  <th className="text-right">Forward EPS Growth</th>
                  <th className="text-right">Actual Contrib. (₹)</th>
                  <th className="text-right highlight-fwd">Forward Contrib. (₹)</th>
                </tr>
              </thead>
              <tbody>
                {FORWARD_CONSENSUS_DATA.map((item, idx) => (
                  <tr key={item.ticker}>
                    <td className="text-muted">{idx + 1}</td>
                    <td className="font-semibold text-light">{item.name}</td>
                    <td className="ticker-cell">{item.ticker}</td>
                    <td>
                      <span className="sector-tag">{item.sector}</span>
                    </td>
                    <td>
                      <span className="weight-badge">{item.weight}%</span>
                    </td>
                    <td className="text-right val-cell text-muted">
                      ₹{item.actualTtmEps.toFixed(2)}
                    </td>
                    <td className="text-right val-cell highlight-cell">
                      ₹{item.forwardEps.toFixed(2)}
                    </td>
                    <td className="text-right">
                      <span className="growth-tag">
                        <ArrowUpRight size={13} />
                        +{item.growthPercent.toFixed(1)}%
                      </span>
                    </td>
                    <td className="text-right val-cell text-muted">
                      ₹{item.actualContribution.toFixed(2)}
                    </td>
                    <td className="text-right val-cell text-accent">
                      ₹{item.forwardContribution.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="totals-row">
                  <td colSpan={5}>
                    <strong>Total Portfolio Aggregate (Equal Weight 100%)</strong>
                  </td>
                  <td className="text-right">
                    <strong>₹{totalActualTtmEps.toFixed(2)}</strong>
                  </td>
                  <td className="text-right highlight-cell">
                    <strong>₹{totalForwardEps.toFixed(2)}</strong>
                  </td>
                  <td className="text-right">
                    <span className="growth-tag highlight-tag">
                      +{ETF_SUMMARY_METRICS.projectedEarningsGrowth}%
                    </span>
                  </td>
                  <td className="text-right">
                    <strong>₹{totalActualContrib.toFixed(2)}</strong>
                  </td>
                  <td className="text-right text-accent">
                    <strong>₹{totalForwardContrib.toFixed(2)}</strong>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}

      {/* Methodology Footer */}
      <footer className="footer-section">
        <div className="footer-title">Methodology Notes</div>
        <p>
          <strong>Actual Lookthrough EPS (TTM):</strong> Sum of audited, trailing 12-month standalone earnings per share weighted across the 10 equal-weight constituents (10% each).
          <br />
          <strong>Earnings Beat / Miss:</strong> Compares the previous quarter&apos;s delivered standalone EPS against street consensus expectations prior to the earnings release.
          <br />
          <strong>Consensus Forward EPS (FY26E):</strong> Forward institutional consensus estimates reflecting projected earnings over the upcoming fiscal period, driving the portfolio&apos;s forward P/E valuation.
        </p>
        <div className="footer-bottom-bar">
          <div>© 2026 etfwrites.com. DSP Nifty Top 10 Equal Weight ETF Analytics.</div>
        </div>
      </footer>
    </div>
  );
};

export default App;
