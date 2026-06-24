#impting langchain needed modules
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode, tools_condition
from langchain_core.messages import SystemMessage

#importing model ,tools and system prompt 

from app.llm.llm import llm
from app.prompts.system_prompt import SYSTEM_PROMPT
from app.tools.find_company_detail import search_company
from app.tools.find_loc_lat_long import find_loc_lat_long



class AgentState(TypedDict):
    messages: Annotated[list, add_messages]



tools = [search_company, find_loc_lat_long]
llm_with_tools = llm.bind_tools(tools)




def agent_node(state: AgentState) -> AgentState:
    """Call the LLM with the current conversation history."""
    messages = [SystemMessage(content=SYSTEM_PROMPT)] + state["messages"]
    response = llm_with_tools.invoke(messages)
    return {"messages": [response]}


tool_node = ToolNode(tools)



def build_graph():
    builder = StateGraph(AgentState)
    builder.add_node("agent", agent_node)
    builder.add_node("tools", tool_node)
    builder.add_edge(START, "agent")
    builder.add_conditional_edges("agent", tools_condition) 
    builder.add_edge("tools", "agent")                       
    return builder.compile()

graph = build_graph()
