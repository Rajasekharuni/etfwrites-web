export interface QuarterlyBeatMissHolding {
  name: string;
  ticker: string;
  sector: string;
  weight: number; // 10%
  actualQtrEps: number;
  expectedQtrEps: number;
  surprisePercent: number; // ((actualQtrEps - expectedQtrEps) / expectedQtrEps) * 100
  actualQtrContribution: number; // actualQtrEps * (weight / 100)
  expectedQtrContribution: number; // expectedQtrEps * (weight / 100)
  status: 'Beat' | 'Miss' | 'In-line';
}

export interface ForwardHolding {
  name: string;
  ticker: string;
  sector: string;
  weight: number; // 10%
  actualTtmEps: number; // Actual Lookthrough EPS (TTM)
  forwardEps: number; // Consensus Forward EPS (FY26E)
  growthPercent: number; // ((forwardEps - actualTtmEps) / actualTtmEps) * 100
  actualContribution: number; // actualTtmEps * (weight / 100)
  forwardContribution: number; // forwardEps * (weight / 100)
}

export interface EtfSummaryMetrics {
  etfPrice: number;
  actualLookthroughTtmEps: number;
  expectedLookthroughForwardEps: number;
  projectedEarningsGrowth: number;
  trailingPe: number;
  forwardPe: number;
  peCompression: number;
  lastQuarterActualLookthroughEps: number;
  lastQuarterExpectedLookthroughEps: number;
  lastQuarterSurprisePercent: number;
  lastQuarterBeatStatus: string;
  holdingsCoverage: string;
  reportingQuarter: string;
  forecastPeriod: string;
}
