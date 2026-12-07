# etfwrites.com | ETF Lookthrough Analytics

A modern, responsive financial dashboard built with **React**, **TypeScript**, and **Vanilla CSS** showcasing the **DSP Nifty Top 10 Equal Weight ETF** Lookthrough Earnings Per Share (EPS).

Live data metrics are aggregated and verified using the [LangGraph Self-RAG](https://github.com/langchain-ai/langgraph) automated pipeline.

---

## 🚀 Connecting to Cloudflare Pages & etfwrites.com

Since your domain **`etfwrites.com`** is registered on Cloudflare Registrar, Cloudflare Pages provides free, high-performance static hosting with automated SSL and 1-click deployments.

### Step 1: Connect GitHub in Cloudflare
1. Log into your **[Cloudflare Dashboard](https://dash.cloudflare.com/)**.
2. Navigate to **Compute (Workers & Pages)** > **Create** > **Pages** > **Connect to Git**.
3. Select your GitHub account (`Rajasekharuni`) and select this repository: **`etfwrites-web`**.

### Step 2: Build Configuration
Cloudflare Pages will automatically detect Vite. Confirm these build settings:
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Build Output Directory**: `dist`
- Click **Save and Deploy**.

### Step 3: Map Custom Domain (`etfwrites.com`)
1. Once the deployment finishes, go to the **Custom Domains** tab in your Pages project.
2. Click **Set up a custom domain**.
3. Type: `etfwrites.com` (and optionally `www.etfwrites.com`).
4. Since Cloudflare manages your DNS for `etfwrites.com`, it will automatically create the required DNS CNAME record with zero manual configuration.
5. Within 1–2 minutes, your dashboard will be live at: **[https://etfwrites.com](https://etfwrites.com)**.

---

## 🛠️ Local Development

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Build for production
npm run build
```
