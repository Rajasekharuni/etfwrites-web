from typing import List, TypedDict, Optional

class GraphState(TypedDict):
    """
    Represents the state of our Self-RAG graph for extracting Company EPS
    (both Trailing TTM and Forward / Expected Consensus EPS).
    """
    company: str
    target_metric: str  # "ttm" or "expected"
    question: str
    generation: str
    documents: List[str]
    eps_value: Optional[float]
    consensus_source: Optional[str]
    retry_count: int
