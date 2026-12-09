# etfwrites.com | ETF Lookthrough Analytics (v2.1)

A modern, responsive financial dashboard built with **React 19**, **TypeScript**, and **Vanilla CSS** showcasing both **Trailing (TTM)** and **Expected (Forward FY+1)** Lookthrough Earnings Per Share (EPS) for the **DSP Nifty Top 10 Equal Weight ETF** (`TOP10BEES`).

Live at: **[https://etfwrites.com](https://etfwrites.com)** (and [Cloudflare Workers](https://etfwrites-web.kishore-rajasekharuni.workers.dev/))

---

## 🌟 What's New in v2.1

1. **Three-Table Analytical Architecture**:
   * **Table 1: Executive Summary & ETF-Level Metrics**: Reference price (₹1,248.50), Actual Lookthrough EPS (₹57.77), Expected Forward EPS (₹67.04), +16.0% growth, Forward P/E (18.6x), and **Earnings Beat / Miss (+4.1% Beat)**.
   * **Table 2: Earnings Beat / Miss**: Compares recent delivered vs. expected EPS across all 10 bluechips with status badges.
   * **Table 3: Consensus Forward EPS (FY26E)**: Evaluates forward EPS growth and contribution.
2. **Smooth Deep-Linking**: Full URL hash routing (`#table-1`, `#table-2`, `#table-3`) with smooth scrolling and target highlighting.
3. **Open Policy Agent (OPA) Zero-Trust Governance**:
   * Located in `pipeline/policy.rego` (Rego v1).
   * Enforces 10/10 constituents, exact equal weighting (10% each = 100%), bluechip EPS boundaries (₹0.50–₹1,000), and aggregate reconciliation before any data can be published.
4. **Langfuse OpenTelemetry Observability**:
   * Native tracing of DuckDuckGo retrieval, document relevance grading, and Gemini 3.5 Flash Lite token consumption.
   * Automatic score reporting (`opa_governance_passed`, `portfolio_weight_integrity`, `hallucination_risk`).

---

## 🏗️ Repository Structure

```
etfwrites-web/
├── pipeline/                      # LangGraph Self-RAG Data Engine
│   ├── policy.rego               # Open Policy Agent (OPA) Governance rules
│   ├── opa_validator.py          # OPA evaluation (REST daemon + CLI + fallback)
│   ├── nodes.py                  # LangGraph nodes with Langfuse tracing
│   ├── graph.py                  # StateGraph workflow definition
│   ├── state.py                  # Graph state definition
│   ├── main.py                   # Automated orchestrator & JSON publisher
│   ├── test_governance.py        # OPA & Langfuse unit tests
│   └── requirements.txt          # Python dependencies
├── src/                          # React 19 Frontend
│   ├── data/holdingsData.ts      # Enriched constituent dataset
│   ├── types.ts                  # TypeScript data contracts
│   ├── App.tsx                   # Three-table dashboard component
│   └── App.css                   # Responsive dark-theme styling
├── wrangler.jsonc                # Cloudflare Worker & Custom Domain routing
└── package.json                  # v2.1.0
```

---

## 🛡️ OPA Governance Check

Evaluate payload against the local OPA daemon (`http://localhost:8181/v1/data/etf/governance`):

```bash
# Start OPA daemon
opa run --server --addr :8181 pipeline/policy.rego

# Evaluate
curl -s -X POST http://localhost:8181/v1/data/etf/governance \
  -H "Content-Type: application/json" \
  -d @pipeline/test_payload.json | python3 -m json.tool
```

---

## 🔭 Langfuse Tracing

Set credentials to stream execution traces:

```bash
export LANGFUSE_PUBLIC_KEY="pk-lf-..."
export LANGFUSE_SECRET_KEY="sk-lf-..."
export LANGFUSE_BASE_URL="https://us.cloud.langfuse.com"
```

View live traces, sessions, and quality scores at:  
👉 **[https://us.cloud.langfuse.com](https://us.cloud.langfuse.com)**

---

## 🛠️ Local Development & Deployment

```bash
# Frontend
npm install
npm run dev
npm run build

# Deploy to Cloudflare
npx wrangler deploy
```
