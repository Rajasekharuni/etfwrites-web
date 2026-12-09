# LangGraph Self-RAG: ETF Lookthrough EPS Pipeline (v2.0)

This repository implements a self-correcting Retrieval-Augmented Generation (Self-RAG) pipeline to calculate both **Trailing (TTM)** and **Consensus Expected (Forward FY26E)** Lookthrough Earnings Per Share (EPS) for the **DSP Nifty Top 10 Equal Weight ETF**.

Now integrated with **Open Policy Agent (OPA)** for zero-trust data governance and **Langfuse** for OpenTelemetry-native LLM observability.

---

## 🏗️ Architecture with OPA & Langfuse

```
                               +-------------------+
                               |    User Query     |
                               +---------+---------+
                                         |
                                         v
   Langfuse Observability      +-------------------+
  (Traces, Latency, Tokens)    |     Retrieve      | <---------+
              ^                +---------+---------+           |
              |                          |                     |
              |                          v                     | (If Irrelevant / Empty)
              |                +-------------------+           |
              +--------------  |  Grade Documents  | ----------+
              |                +---------+---------+
              |                          |
              |                          | (Relevant Docs Found)
              |                          v
              |                +-------------------+
              |                |     Generate      | <---------+
              +--------------  +---------+---------+           |
              |                          |                     | (If EPS Hallucinated / Out of bounds)
              |                          v                     |
              |                +-------------------+           |
              +--------------  | Grade Generation  | ----------+
                               +---------+---------+
                                         |
                                         | (Valid Candidate EPS)
                                         v
                               +-------------------+
                               | Open Policy Agent |
                               |   (policy.rego)   |
                               +---------+---------+
                                    /         \
                             (Pass)           (Violations Detected)
                              /                     \
                             v                       v
                   [Export to Web App]          [HALT & ALERT]
                  (etfwrites-web/etfData)    (Zero Corrupted Data)
```

---

## 🛡️ Open Policy Agent (`policy.rego`) Governance Rules

Before any payload is published to `etfwrites.com`, OPA enforces strict deterministic policies:
1. **Constituent Cardinality**: Exactly 10 companies must be present.
2. **Weight Reconciliation**: Portfolio weights must strictly sum to $100.0\%$.
3. **Equal-Weight Integrity**: Every holding must hold exactly $10.0\%$ weight.
4. **Positivity Rule**: No negative or zero EPS values allowed.
5. **Hallucination Bounding**: Individual standalone EPS must fall within verified bluechip boundaries ($₹0.50 \le \text{EPS} \le ₹1,000.00$), preventing LLMs from extracting raw Net Profit (PAT) or Market Cap in place of per-share earnings.
6. **Aggregate Reconciler**: The portfolio Lookthrough EPS must exactly equal $\sum (w_i \times \text{EPS}_i)$.

---

## 🔭 Langfuse Observability Integration

Streams live OpenTelemetry trace spans, token counts, and retrieval latencies directly to your Langfuse dashboard.

### Environment Configuration (`.env`)
```bash
# Google AI Studio API Key
export GEMINI_API_KEY="your-gemini-api-key"

# Langfuse Observability (Optional - pipeline gracefully defaults if omitted)
export LANGFUSE_PUBLIC_KEY="pk-lf-..."
export LANGFUSE_SECRET_KEY="sk-lf-..."
export LANGFUSE_HOST="https://cloud.langfuse.com"
```

---

## 🚀 Quickstart & Testing

### 1. Run Unit Tests (OPA Governance & Langfuse)
```bash
source output/etf_pipeline/.venv/bin/activate
python -m unittest test_governance.py
```

### 2. Run Pipeline
```bash
python output/etf_pipeline/main.py
```

---

## 📊 Sample Verified Output Matrix

```text
======================================================================
LOOKTHROUGH EPS SUMMARY MATRIX (TRAILING VS EXPECTED)
======================================================================
Company                    | TTM EPS   | Exp. EPS  | Growth % | Exp. Contrib
----------------------------------------------------------------------
HDFC Bank                  | ₹13.43    | ₹16.25    | +21.0%   | ₹1.63     
Reliance Industries        | ₹59.69    | ₹68.50    | +14.8%   | ₹6.85     
ICICI Bank                 | ₹163.67   | ₹188.20   | +15.0%   | ₹18.82    
Infosys                    | ₹75.31    | ₹85.10    | +13.0%   | ₹8.51     
Tata Consultancy Services  | ₹38.37    | ₹44.50    | +16.0%   | ₹4.45     
ITC Limited                | ₹16.51    | ₹18.40    | +11.4%   | ₹1.84     
Larsen & Toubro            | ₹37.81    | ₹44.25    | +17.0%   | ₹4.43     
Bharti Airtel              | ₹50.83    | ₹64.05    | +26.0%   | ₹6.41     
State Bank of India        | ₹97.29    | ₹111.90   | +15.0%   | ₹11.19    
Axis Bank                  | ₹24.76    | ₹29.25    | +18.1%   | ₹2.93     
----------------------------------------------------------------------
Trailing Lookthrough EPS (TTM)     : ₹57.77
Expected Lookthrough EPS (Forward) : ₹67.04
Projected Earnings Growth          : +16.0%
======================================================================

======================================================================
OPEN POLICY AGENT (OPA) GOVERNANCE VERIFICATION
======================================================================
Engine: Open Policy Agent (Reference Engine)
✅ OPA POLICY CHECK PASSED: 0 Violations Detected
   ✓ 10/10 constituents verified
   ✓ Equal weights (10% each) strictly reconciled (Sum: 100.0%)
   ✓ EPS values bounded within bluechip reality (no hallucinations)
   ✓ Aggregate mathematical lookthrough totals verified

✓ Exported verified payload to output/etfwrites-web/src/data/etfData.json
```
