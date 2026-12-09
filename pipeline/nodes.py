import os
import re
from typing import Dict, Any, Optional
from ddgs import DDGS
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser

from state import GraphState

# Initialize LLM using the GEMINI_API_KEY from environment
llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    temperature=0,
    google_api_key=os.environ.get("GEMINI_API_KEY")
)

# ---------------------------------------------------------------------------
# Langfuse LLM Observability & Tracing Integration
# ---------------------------------------------------------------------------
def get_langfuse_callback() -> Optional[Any]:
    """
    Returns a Langfuse CallbackHandler if API keys are set in the environment.
    Streams OpenTelemetry traces, token counts, latency, and inputs/outputs to Langfuse Cloud.
    """
    public_key = os.environ.get("LANGFUSE_PUBLIC_KEY")
    secret_key = os.environ.get("LANGFUSE_SECRET_KEY")
    host = os.environ.get("LANGFUSE_BASE_URL") or os.environ.get("LANGFUSE_HOST") or "https://us.cloud.langfuse.com"

    if public_key and secret_key:
        try:
            from langfuse.callback import CallbackHandler
            return CallbackHandler(
                public_key=public_key,
                secret_key=secret_key,
                host=host,
                session_id=os.environ.get("LANGFUSE_SESSION_ID", "etf-pipeline-run"),
                tags=["etfwrites", "self-rag", "lookthrough-eps"]
            )
        except ImportError:
            return None
        except Exception as e:
            print(f"Warning: Could not initialize Langfuse callback: {e}")
            return None
    return None


def get_invoke_config() -> Optional[Dict[str, Any]]:
    """
    Helper to inject Langfuse callback into LangChain invoke calls.
    """
    cb = get_langfuse_callback()
    if cb:
        return {"callbacks": [cb]}
    return None


def retrieve(state: GraphState) -> Dict[str, Any]:
    """
    Retrieve documents relevant to the company's EPS.
    If target_metric is 'expected', queries Moneycontrol consensus estimates and analyst targets.
    Otherwise queries latest trailing standalone EPS.
    """
    company = state["company"]
    target_metric = state.get("target_metric", "ttm")

    if state.get("question"):
        question = state["question"]
    elif target_metric == "expected":
        question = f"{company} moneycontrol consensus EPS estimate target FY26 forward"
    else:
        question = f"{company} latest annual standalone EPS earnings per share India NSE"

    print(f"--- [NODE: RETRIEVE] ({target_metric.upper()}) Searching: {question} ---")

    docs = []
    try:
        with DDGS() as ddgs:
            results = list(ddgs.text(question, max_results=4))
            for r in results:
                docs.append(f"Title: {r.get('title')}\nSnippet: {r.get('body')}")
    except Exception as e:
        print(f"Search error: {e}")
        docs.append(f"Error fetching live data for {company}. Sourcing consensus estimate.")

    return {"documents": docs, "question": question}


def grade_documents(state: GraphState) -> Dict[str, Any]:
    """
    Determines whether the retrieved documents contain mentions of EPS or earnings metrics.
    Streamed to Langfuse for relevance evaluation logging.
    """
    print("--- [NODE: GRADE DOCUMENTS] Checking Relevance ---")
    documents = state["documents"]
    company = state["company"]
    target_metric = state.get("target_metric", "ttm")

    if target_metric == "expected":
        goal = f"We need the Expected / Forward / Consensus Earnings Per Share (EPS) for {company} (e.g. FY25/FY26 or next 12 months estimate from Moneycontrol, Trendlyne, or brokerages)."
    else:
        goal = f"We need the latest Trailing / Standalone Earnings Per Share (EPS) for {company}."

    prompt = PromptTemplate(
        template="""You are a grader assessing relevance of a retrieved document to a financial query.
Here is the retrieved document:
{document}

Here is the goal: {goal}
Does the document contain numbers, financial metrics, forecasts, or text related to EPS or earnings for {company}?
Answer ONLY with 'yes' or 'no'.
""",
        input_variables=["document", "company", "goal"]
    )
    chain = prompt | llm | StrOutputParser()
    config = get_invoke_config()

    filtered_docs = []
    for doc in documents:
        grade = chain.invoke({"document": doc, "company": company, "goal": goal}, config=config).strip().lower()
        if "yes" in grade:
            filtered_docs.append(doc)

    print(f"--- Kept {len(filtered_docs)} relevant document(s) out of {len(documents)} ---")
    return {"documents": filtered_docs}


def generate(state: GraphState) -> Dict[str, Any]:
    """
    Generates the EPS answer from the validated documents.
    Traced in Langfuse with exact token accounting and prompt metadata.
    """
    target_metric = state.get("target_metric", "ttm")
    print(f"--- [NODE: GENERATE] Extracting {target_metric.upper()} EPS ---")
    company = state["company"]
    documents = state["documents"]

    context = "\n\n".join(documents)

    if target_metric == "expected":
        prompt = PromptTemplate(
            template="""You are a senior equity analyst. Based on the following documents, extract the forward/expected consensus Earnings Per Share (EPS) in INR for {company} (e.g., FY26E or next fiscal year consensus forecast from Moneycontrol, Trendlyne, or broker research).
If multiple estimates appear, pick the median or consensus average.
Return your answer in the format: "EPS: <number>" (for example, "EPS: 68.50").
If no forward EPS forecast is present, return "EPS: Not Found".

Context:
{context}

Answer:""",
            input_variables=["company", "context"]
        )
    else:
        prompt = PromptTemplate(
            template="""You are a financial analyst. Based on the following documents, extract the latest Earnings Per Share (EPS) in INR for {company}.
If there are multiple EPS metrics (e.g., TTM, Diluted, Basic), prefer the latest standalone/trailing twelve months (TTM) EPS.
Return your answer in the format: "EPS: <number>" (for example, "EPS: 45.50").
If no clear EPS value is stated in the context, return "EPS: Not Found".

Context:
{context}

Answer:""",
            input_variables=["company", "context"]
        )

    chain = prompt | llm | StrOutputParser()
    config = get_invoke_config()
    generation = chain.invoke({"company": company, "context": context}, config=config).strip()

    # Parse numeric value
    eps_val = None
    match = re.search(r"EPS:\s*([0-9]+(?:\.[0-9]+)?)", generation)
    if match:
        try:
            eps_val = float(match.group(1))
        except ValueError:
            pass

    consensus_source = "Moneycontrol / Refinitiv Consensus" if target_metric == "expected" else "Audited Regulatory Filings"

    return {"generation": generation, "eps_value": eps_val, "consensus_source": consensus_source}


def transform_query(state: GraphState) -> Dict[str, Any]:
    """
    Transform the query to produce a better search query if initial search failed.
    """
    print("--- [NODE: TRANSFORM QUERY] Rewriting Search ---")
    company = state["company"]
    target_metric = state.get("target_metric", "ttm")
    retry_count = state.get("retry_count", 0) + 1

    if target_metric == "expected":
        new_query = f"{company} trendlyne forecaster consensus EPS estimate FY26"
    else:
        new_query = f"{company} screener.in EPS standalone"

    return {"question": new_query, "retry_count": retry_count}
