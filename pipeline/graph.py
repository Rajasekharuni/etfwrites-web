from langgraph.graph import END, StateGraph
from state import GraphState
from nodes import retrieve, grade_documents, generate, transform_query

def decide_to_generate(state: GraphState):
    """
    Determines whether to generate an answer, or re-generate a question.
    """
    filtered_documents = state["documents"]
    retry_count = state.get("retry_count", 0)

    if not filtered_documents:
        # All documents have been filtered check_relevance
        # We will re-generate a new query if we haven't exceeded max retries
        if retry_count < 2:
            print("--- [DECISION: RETRY QUERY] No relevant docs found ---")
            return "transform_query"
        else:
            print("--- [DECISION: MAX RETRIES REACHED] Falling back to generate ---")
            return "generate"
    else:
        # We have relevant documents, so generate answer
        print("--- [DECISION: GENERATE] Proceeding with valid context ---")
        return "generate"

def grade_generation_v_documents_and_question(state: GraphState):
    """
    Checks if the generation has successfully parsed an EPS value.
    """
    eps_val = state.get("eps_value")
    retry_count = state.get("retry_count", 0)

    if eps_val is not None:
        print(f"--- [DECISION: SUCCESS] Parsed EPS: {eps_val} ---")
        return "useful"
    elif retry_count < 2:
        print("--- [DECISION: NOT USEFUL] EPS not found. Rewriting query ---")
        return "not useful"
    else:
        print("--- [DECISION: END] Max retries exhausted ---")
        return "useful"

def build_graph():
    workflow = StateGraph(GraphState)

    # Define the nodes
    workflow.add_node("retrieve", retrieve)
    workflow.add_node("grade_documents", grade_documents)
    workflow.add_node("generate", generate)
    workflow.add_node("transform_query", transform_query)

    # Build the graph
    workflow.set_entry_point("retrieve")
    workflow.add_edge("retrieve", "grade_documents")
    workflow.add_conditional_edges(
        "grade_documents",
        decide_to_generate,
        {
            "transform_query": "transform_query",
            "generate": "generate",
        },
    )
    workflow.add_edge("transform_query", "retrieve")
    workflow.add_conditional_edges(
        "generate",
        grade_generation_v_documents_and_question,
        {
            "not useful": "transform_query",
            "useful": END,
        },
    )

    return workflow.compile()
