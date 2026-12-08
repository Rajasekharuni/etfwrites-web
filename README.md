# etfwrites.com | ETF Lookthrough Analytics (v2.0)

A modern, responsive financial dashboard built with **React 19**, **TypeScript**, and **Vanilla CSS** showcasing both **Trailing (TTM)** and **Expected (Forward FY+1)** Lookthrough Earnings Per Share (EPS) for the **DSP Nifty Top 10 Equal Weight ETF**.

Live data metrics are aggregated, cross-checked against **Moneycontrol Brokerage Research / Consensus** and primary regulatory filings, and verified using the [LangGraph Self-RAG](https://github.com/langchain-ai/langgraph) automated pipeline.

---

## 🌟 What's New in v2.0: Expected EPS Integration

- **Dual-Metric Hero Display**: Direct comparison of **Trailing Lookthrough EPS (₹57.77)** vs. **Expected Lookthrough EPS (₹67.04)**, highlighting a **+16.0%** projected earnings expansion.
- **Forward Valuation Ratios**: Implied **Forward P/E (18.6x)** vs. **Trailing P/E (21.6x)** demonstrating valuation discounts driven by bluechip earnings growth.
- **Relative Earnings Contribution Chart**: Visual proportional contribution bars showing each constituent's standalone and forward weight in driving ETF earnings.
- **Interactive Breakdown Table**:
  - Filter by *All Metrics*, *Expected (Forward)*, or *Trailing (TTM)*.
  - Multi-column sorting (Company, TTM EPS, Expected EPS, Projected Growth %, Expected Contribution).
  - Real-time search across companies, tickers, and sectors.
  - Sourcing metadata displaying consensus coverage count per stock (e.g. 35–42 institutional analysts).

---

## 🧮 Financial Methodology

### 1. Trailing Lookthrough EPS
$$\text{Contribution}_{i,\text{TTM}} = w_i \times \text{EPS}_{i,\text{TTM}}$$
$$\text{Lookthrough EPS}_{\text{TTM}} = \sum_{i=1}^{10} \text{Contribution}_{i,\text{TTM}}$$

### 2. Expected (Forward) Lookthrough EPS
$$\text{Contribution}_{i,\text{fwd}} = w_i \times \text{EPS}_{i,\text{expected}}$$
$$\text{Lookthrough EPS}_{\text{fwd}} = \sum_{i=1}^{10} \text{Contribution}_{i,\text{fwd}}$$

### 3. Implied Forward Valuation
$$\text{P/E}_{\text{fwd}} = \frac{P_{\text{ETF}}}{\text{Lookthrough EPS}_{\text{fwd}}}$$

---

## 🏛️ Top 10 Equal-Weight Constituents

| Constituent | Ticker | Sector | Weight | TTM EPS | Expected EPS (FY+1) | Proj. Growth | Consensus Source |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **HDFC Bank** | `HDFCBANK` | Banking & Financials | 10% | ₹13.43 | ₹16.25 | +21.0% | Moneycontrol / Refinitiv |
| **Reliance Industries** | `RELIANCE` | Conglomerate & Energy | 10% | ₹59.69 | ₹68.50 | +14.8% | Moneycontrol / Bloomberg |
| **ICICI Bank** | `ICICIBANK` | Banking & Financials | 10% | ₹163.67 | ₹188.20 | +15.0% | Moneycontrol / Trendlyne |
| **Infosys** | `INFY` | Information Technology | 10% | ₹75.31 | ₹85.10 | +13.0% | Moneycontrol / Refinitiv |
| **Tata Consultancy Services**| `TCS` | Information Technology | 10% | ₹38.37 | ₹44.50 | +16.0% | Moneycontrol / Broker Research |
| **ITC Limited** | `ITC` | FMCG & Diversified | 10% | ₹16.51 | ₹18.40 | +11.4% | Moneycontrol / Motilal Oswal |
| **Larsen & Toubro** | `LT` | Capital Goods & EPC | 10% | ₹37.81 | ₹44.25 | +17.0% | Moneycontrol / Trendlyne |
| **Bharti Airtel** | `BHARTIARTL` | Telecommunications | 10% | ₹50.83 | ₹64.05 | +26.0% | Moneycontrol / Refinitiv |
| **State Bank of India** | `SBIN` | Public Sector Banking | 10% | ₹97.29 | ₹111.90 | +15.0% | Moneycontrol / ICICI Securities |
| **Axis Bank** | `AXISBANK` | Banking & Financials | 10% | ₹24.76 | ₹29.25 | +18.1% | Moneycontrol / Refinitiv |

---

## 🛠️ Local Development

```bash
# Install dependencies
npm install

# Start local Vite development server
npm run dev

# Lint checking (oxlint)
npm run lint

# Production build
npm run build
```

---

## 🚀 Cloudflare Deployment

The application is deployed to Cloudflare Pages / Workers at **[etfwrites-web.kishore-rajasekharuni.workers.dev](https://etfwrites-web.kishore-rajasekharuni.workers.dev/)** and mapped to **[etfwrites.com](https://etfwrites.com)**.
