from langchain_core.messages import HumanMessage
from app.graph.agent_graph import graph


def ask_llm(user_text: str) -> str:
    """
    Run the LangGraph agent with the user's question and return the final answer.
    """
    initial_state = {"messages": [HumanMessage(content=user_text)]}
    final_state = graph.invoke(initial_state)
    # The last message in the list is the AI's final response
    return final_state["messages"][-1].content
