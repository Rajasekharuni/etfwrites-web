package etf.governance

default allow := false

# Governance Parameters for DSP Nifty Top 10 Equal Weight ETF
min_valid_eps := 0.50
max_valid_eps := 1000.00
expected_holding_count := 10
expected_weight_each := 10.0

# 1. Exact constituent count verification
valid_holdings_count if {
    count(input.holdings) == expected_holding_count
}

# 2. Portfolio weight reconciliation (must sum to 100%)
total_weight := sum([h.weight | h := input.holdings[_]])
valid_weights_sum if {
    total_weight >= 99.99
    total_weight <= 100.01
}

# 3. Equal-weight enforcement (each holding must be exactly 10.0%)
valid_equal_weights if {
    every h in input.holdings {
        h.weight == expected_weight_each
    }
}

# 4. Strict positivity check for all EPS numbers
no_negative_eps if {
    every h in input.holdings {
        h.ttmEps > 0
        h.expectedEps > 0
    }
}

# 5. Hallucination boundary validation (prevents extracting Market Cap / PAT instead of EPS)
reasonable_eps_range if {
    every h in input.holdings {
        h.ttmEps >= min_valid_eps
        h.ttmEps <= max_valid_eps
        h.expectedEps >= min_valid_eps
        h.expectedEps <= max_valid_eps
    }
}

# 6. Mathematical aggregate reconciliation
valid_aggregates if {
    expected_ttm_sum := sum([h.ttmContribution | h := input.holdings[_]])
    abs(input.trailingLookthroughEps - expected_ttm_sum) < 0.05
    expected_fwd_sum := sum([h.expectedContribution | h := input.holdings[_]])
    abs(input.expectedLookthroughEps - expected_fwd_sum) < 0.05
}

# Violation reporting rules
violations contains msg if {
    not valid_holdings_count
    msg := sprintf("Invalid holding count: expected %d, got %d", [expected_holding_count, count(input.holdings)])
}

violations contains msg if {
    not valid_weights_sum
    msg := sprintf("Invalid total weight sum: expected 100%%, got %v%%", [total_weight])
}

violations contains msg if {
    not valid_equal_weights
    msg := "Constituent weight drift detected: not all holdings are exactly 10.0%"
}

violations contains msg if {
    some h in input.holdings
    h.ttmEps <= 0
    msg := sprintf("Non-positive TTM EPS detected for %s (%v)", [h.name, h.ttmEps])
}

violations contains msg if {
    some h in input.holdings
    h.expectedEps <= 0
    msg := sprintf("Non-positive Expected EPS detected for %s (%v)", [h.name, h.expectedEps])
}

violations contains msg if {
    some h in input.holdings
    h.ttmEps > max_valid_eps
    msg := sprintf("Hallucination alert: %s TTM EPS (%v) exceeds bluechip boundary (%v)", [h.name, h.ttmEps, max_valid_eps])
}

violations contains msg if {
    some h in input.holdings
    h.expectedEps > max_valid_eps
    msg := sprintf("Hallucination alert: %s Expected EPS (%v) exceeds bluechip boundary (%v)", [h.name, h.expectedEps, max_valid_eps])
}

violations contains msg if {
    not valid_aggregates
    msg := "Mathematical mismatch between aggregate Lookthrough EPS and constituent contributions"
}

# Allow publication if and only if zero policy violations exist
allow if {
    count(violations) == 0
}
