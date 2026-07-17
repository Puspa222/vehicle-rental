from langchain_core.messages import HumanMessage
from app.graph.agent_graph import graph


def ask_llm(user_text: str, access_token: str = "") -> dict:
    """
    Run the LangGraph agent with the user's question.

    Returns:
        dict: {
            "answer":  str   — the AI's final response,
            "summary": list  — ordered list of tool call records:
                {
                    "step":      int,
                    "tool":      str,
                    "reasoning": str,   # why this tool was called
                    "output":    any,   # what the tool returned
                }
        }
    """
    initial_state = {
        "messages": [HumanMessage(content=user_text)],
        "summary": [],
        "access_token": access_token,
    }
    print("Invoking LangGraph agent with user input...")
    final_state = graph.invoke(initial_state)

    return {
        "answer": final_state["messages"][-1].content,
        "summary": final_state.get("summary", []),
    }