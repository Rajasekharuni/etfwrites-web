import unittest
from opa_validator import validate_etf_payload
from nodes import get_langfuse_callback

class TestEtfGovernanceAndObservability(unittest.TestCase):

    def setUp(self):
        self.valid_payload = {
            "trailingLookthroughEps": 57.77,
            "expectedLookthroughEps": 67.04,
            "projectedEarningsGrowth": 16.0,
            "holdings": [
                {"name": "HDFC Bank", "ticker": "HDFCBANK", "weight": 10.0, "ttmEps": 13.43, "expectedEps": 16.25, "ttmContribution": 1.34, "expectedContribution": 1.63},
                {"name": "Reliance Industries", "ticker": "RELIANCE", "weight": 10.0, "ttmEps": 59.69, "expectedEps": 68.50, "ttmContribution": 5.97, "expectedContribution": 6.85},
                {"name": "ICICI Bank", "ticker": "ICICIBANK", "weight": 10.0, "ttmEps": 163.67, "expectedEps": 188.20, "ttmContribution": 16.37, "expectedContribution": 18.82},
                {"name": "Infosys", "ticker": "INFY", "weight": 10.0, "ttmEps": 75.31, "expectedEps": 85.10, "ttmContribution": 7.53, "expectedContribution": 8.51},
                {"name": "TCS", "ticker": "TCS", "weight": 10.0, "ttmEps": 38.37, "expectedEps": 44.50, "ttmContribution": 3.84, "expectedContribution": 4.45},
                {"name": "ITC Limited", "ticker": "ITC", "weight": 10.0, "ttmEps": 16.51, "expectedEps": 18.40, "ttmContribution": 1.65, "expectedContribution": 1.84},
                {"name": "Larsen & Toubro", "ticker": "LT", "weight": 10.0, "ttmEps": 37.81, "expectedEps": 44.25, "ttmContribution": 3.78, "expectedContribution": 4.43},
                {"name": "Bharti Airtel", "ticker": "BHARTIARTL", "weight": 10.0, "ttmEps": 50.83, "expectedEps": 64.05, "ttmContribution": 5.08, "expectedContribution": 6.41},
                {"name": "State Bank of India", "ticker": "SBIN", "weight": 10.0, "ttmEps": 97.29, "expectedEps": 111.90, "ttmContribution": 9.73, "expectedContribution": 11.19},
                {"name": "Axis Bank", "ticker": "AXISBANK", "weight": 10.0, "ttmEps": 24.76, "expectedEps": 29.25, "ttmContribution": 2.48, "expectedContribution": 2.93},
            ]
        }

    def test_valid_payload_passes_opa(self):
        allowed, violations, engine = validate_etf_payload(self.valid_payload)
        self.assertTrue(allowed, f"Valid payload should pass OPA policy. Violations: {violations}")
        self.assertEqual(len(violations), 0)

    def test_hallucinated_eps_rejected_by_opa(self):
        # Simulate LLM extracting Net Profit instead of per-share EPS (e.g. ₹21,368 Cr)
        corrupted = dict(self.valid_payload)
        corrupted["holdings"] = [dict(h) for h in self.valid_payload["holdings"]]
        corrupted["holdings"][1]["expectedEps"] = 21368.00  # Hallucination

        allowed, violations, engine = validate_etf_payload(corrupted)
        self.assertFalse(allowed)
        self.assertTrue(any("Hallucination alert" in v for v in violations))

    def test_weight_drift_rejected_by_opa(self):
        corrupted = dict(self.valid_payload)
        corrupted["holdings"] = [dict(h) for h in self.valid_payload["holdings"]]
        corrupted["holdings"][0]["weight"] = 15.0  # Drift from 10%

        allowed, violations, engine = validate_etf_payload(corrupted)
        self.assertFalse(allowed)
        self.assertTrue(any("drift" in v.lower() or "weight" in v.lower() for v in violations))

    def test_negative_eps_rejected_by_opa(self):
        corrupted = dict(self.valid_payload)
        corrupted["holdings"] = [dict(h) for h in self.valid_payload["holdings"]]
        corrupted["holdings"][0]["ttmEps"] = -10.5

        allowed, violations, engine = validate_etf_payload(corrupted)
        self.assertFalse(allowed)
        self.assertTrue(any("Non-positive" in v for v in violations))

    def test_missing_constituent_rejected_by_opa(self):
        corrupted = dict(self.valid_payload)
        corrupted["holdings"] = self.valid_payload["holdings"][:9]  # Only 9 holdings

        allowed, violations, engine = validate_etf_payload(corrupted)
        self.assertFalse(allowed)
        self.assertTrue(any("holding count" in v.lower() for v in violations))

    def test_langfuse_callback_graceful_fallback(self):
        # If env variables are absent, should return None without throwing exceptions
        cb = get_langfuse_callback()
        # Either returns CallbackHandler (if configured) or None
        self.assertTrue(cb is None or hasattr(cb, "on_llm_start"))

if __name__ == "__main__":
    unittest.main()
