import json
import shutil
import subprocess
import os
import urllib.request
import urllib.error
from typing import Dict, Any, Tuple, List

REGO_POLICY_PATH = os.path.join(os.path.dirname(__file__), "policy.rego")
OPA_REST_URL = os.environ.get("OPA_URL", "http://localhost:8181/v1/data/etf/governance")
OPA_HEALTH_URL = os.environ.get("OPA_HEALTH_URL", "http://localhost:8181/health")

def evaluate_with_opa_rest(payload: Dict[str, Any], url: str = OPA_REST_URL) -> Tuple[bool, List[str]]:
    """
    Evaluates payload by sending an HTTP POST request to the local OPA REST daemon.
    Endpoint: http://localhost:8181/v1/data/etf/governance
    """
    req_body = json.dumps({"input": payload}).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=req_body,
        headers={"Content-Type": "application/json"}
    )
    try:
        with urllib.request.urlopen(req, timeout=2.0) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            result = data.get("result", {})
            is_allowed = result.get("allow", False)
            violations = list(result.get("violations", []))
            return is_allowed, violations
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, ConnectionRefusedError) as e:
        return False, [f"OPA REST daemon connection error: {str(e)}"]


def is_opa_rest_server_alive(health_url: str = OPA_HEALTH_URL) -> bool:
    """
    Checks if local OPA daemon is healthy and running on port 8181.
    """
    try:
        with urllib.request.urlopen(health_url, timeout=1.0) as resp:
            return resp.status == 200
    except Exception:
        return False


def evaluate_with_opa_cli(payload: Dict[str, Any], policy_path: str = REGO_POLICY_PATH) -> Tuple[bool, List[str]]:
    """
    Evaluates payload using the system 'opa' CLI binary against policy.rego.
    """
    if not shutil.which("opa"):
        return False, ["OPA binary not found on system PATH"]

    try:
        input_json = json.dumps(payload)
        cmd = [
            "opa", "eval",
            "--data", policy_path,
            "--input", "-",
            "data.etf.governance"
        ]
        result = subprocess.run(
            cmd,
            input=input_json,
            capture_output=True,
            text=True,
            check=True
        )
        data = json.loads(result.stdout)
        results = data.get("result", [])
        if not results:
            return False, ["Empty result from OPA evaluation"]

        bindings = results[0].get("expressions", [{}])[0].get("value", {})
        is_allowed = bindings.get("allow", False)
        violations = list(bindings.get("violations", []))
        return is_allowed, violations
    except subprocess.CalledProcessError as e:
        return False, [f"OPA evaluation process failed: {e.stderr}"]
    except Exception as e:
        return False, [f"Error invoking OPA CLI: {str(e)}"]


def evaluate_python_rego_reference(payload: Dict[str, Any]) -> Tuple[bool, List[str]]:
    """
    Pure-Python reference implementation of policy.rego rules.
    Guarantees deterministic zero-trust governance even when the OPA daemon or CLI is not running.
    """
    violations = []
    holdings = payload.get("holdings", [])
    min_eps = 0.50
    max_eps = 1000.00

    # 1. Holdings count
    if len(holdings) != 10:
        violations.append(f"Invalid holding count: expected 10, got {len(holdings)}")

    # 2. Weights sum
    total_weight = sum(h.get("weight", 0) for h in holdings)
    if not (99.99 <= total_weight <= 100.01):
        violations.append(f"Invalid total weight sum: expected 100%, got {total_weight:.2f}%")

    # 3. Equal weights
    for h in holdings:
        if h.get("weight") != 10.0:
            violations.append(f"Weight drift detected for {h.get('name')}: {h.get('weight')}% (must be 10.0%)")

    # 4. Strict positivity and realistic bounds
    for h in holdings:
        name = h.get("name", "Unknown")
        ttm = h.get("ttmEps", 0)
        exp = h.get("expectedEps", 0)

        if ttm <= 0:
            violations.append(f"Non-positive TTM EPS detected for {name} ({ttm})")
        elif ttm > max_eps:
            violations.append(f"Hallucination alert: {name} TTM EPS ({ttm}) exceeds bluechip boundary ({max_eps})")
        elif ttm < min_eps:
            violations.append(f"Suspiciously low TTM EPS for {name} ({ttm})")

        if exp <= 0:
            violations.append(f"Non-positive Expected EPS detected for {name} ({exp})")
        elif exp > max_eps:
            violations.append(f"Hallucination alert: {name} Expected EPS ({exp}) exceeds bluechip boundary ({max_eps})")

    # 5. Mathematical aggregate reconciliation
    trailing_lookthrough = payload.get("trailingLookthroughEps", 0)
    expected_lookthrough = payload.get("expectedLookthroughEps", 0)

    calculated_ttm_sum = sum(h.get("ttmContribution", 0) for h in holdings)
    calculated_exp_sum = sum(h.get("expectedContribution", 0) for h in holdings)

    if abs(trailing_lookthrough - calculated_ttm_sum) >= 0.05:
        violations.append(
            f"Aggregate mismatch: reported TTM Lookthrough (₹{trailing_lookthrough}) != sum of contributions (₹{calculated_ttm_sum:.2f})"
        )

    if abs(expected_lookthrough - calculated_exp_sum) >= 0.05:
        violations.append(
            f"Aggregate mismatch: reported Forward Lookthrough (₹{expected_lookthrough}) != sum of contributions (₹{calculated_exp_sum:.2f})"
        )

    is_allowed = len(violations) == 0
    return is_allowed, violations


def validate_etf_payload(payload: Dict[str, Any]) -> Tuple[bool, List[str], str]:
    """
    Validates ETF payload with tier hierarchy:
    1. Local OPA REST Daemon (http://localhost:8181/v1/data/etf/governance)
    2. OPA CLI Binary ('opa eval')
    3. Pure Python Reference Engine
    """
    if is_opa_rest_server_alive():
        allowed, violations = evaluate_with_opa_rest(payload)
        return allowed, violations, f"OPA REST Daemon ({OPA_REST_URL})"
    elif shutil.which("opa"):
        allowed, violations = evaluate_with_opa_cli(payload)
        return allowed, violations, "OPA CLI Engine ('opa eval')"
    else:
        allowed, violations = evaluate_python_rego_reference(payload)
        return allowed, violations, "OPA In-Process Reference Engine"
