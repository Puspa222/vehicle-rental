# importing langchain needed modules
import json
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode, tools_condition
from langchain_core.messages import SystemMessage, ToolMessage
from app.llm.llm import llm
from app.prompts.system_prompt import SYSTEM_PROMPT

from app.tools.fetch_details import fetch_details
from app.tools.find_company_detail import search_company
from app.tools.ocr_extract import ocr_extract
from app.tools.extract_pan_fields import extract_pan_fields
from app.tools.compare_detail import compare_detail
from app.tools.score_tools import score_tools
from app.tools.overall_score import overall_score


def _append_summary(existing: list, new: list) -> list:
    return (existing or []) + (new or [])

print("Building agent graph...")
class AgentState(TypedDict):
    messages: Annotated[list, add_messages]
    summary: Annotated[list, _append_summary]
    access_token: str 

print("Tools  available for the agent:")

tools = [
    fetch_details,       # Fetch Tool  – retrieves KYC data from PostgreSQL
    search_company,      # Company Registration Checker Tool
    ocr_extract,         # OCR Tool    – extracts raw text from PAN / business-reg image
    extract_pan_fields,  # OCR Tool    – parses structured fields from OCR output
    compare_detail,      # Compare Details Tool
    score_tools,         # Scoring Tool – normalised per-component scores
    overall_score,       # Scoring Tool – weighted total score
]

print("Binding tools to the LLM...")
llm_with_tools = llm.bind_tools(tools)

_TOOL_REASONING = {
    "fetch_details":      "Fetch Tool – retrieved KYC data and business records from PostgreSQL.",
    "search_company":     "Company Registration Checker Tool – validated company info against Nepal OCR.",
    "ocr_extract":        "OCR Tool – extracted raw machine-readable text from the uploaded document image.",
    "extract_pan_fields": "OCR Tool – parsed structured fields (name, PAN no., address) from raw OCR text.",
    "compare_detail":     "Compare Details Tool – compared OCR-extracted, user-submitted, fetched, and registration values to identify matches and inconsistencies.",
    "score_tools":        "Scoring Tool – computed a normalised component score (0–100) using weighted field results.",
    "overall_score":      "Scoring Tool – combined OCR quality score, registration score, and comparison score into the final weighted total.",
}


print("Defining agent graph nodes...")
def agent_node(state: AgentState) -> AgentState:
    """Call the LLM with the current conversation history."""
    messages = [SystemMessage(content=SYSTEM_PROMPT)] + state["messages"]
    response = llm_with_tools.invoke(messages)
    return {"messages": [response]}


def summarize_node(state: AgentState) -> AgentState:
    """
    After every ToolNode execution, scan the latest ToolMessage(s) in state,
    build a structured report entry for each one, and append to state['summary'].
    """
    new_entries = []
    step_number = len(state.get("summary", [])) + 1

    for msg in reversed(state["messages"]):
        if not isinstance(msg, ToolMessage):
            break  

        tool_name = msg.name

        raw_output = msg.content
        try:
            parsed = json.loads(raw_output) if isinstance(raw_output, str) else raw_output
            output_display = parsed
        except (json.JSONDecodeError, TypeError):
            output_display = raw_output

        entry = {
            "step":      step_number,
            "tool":      tool_name,
            "reasoning": _TOOL_REASONING.get(tool_name, f"Called tool '{tool_name}'."),
            "output":    output_display,
        }
        new_entries.insert(0, entry)  
        step_number += 1

    return {"summary": new_entries}


print("Binding tools to the ToolNode...")

tool_node = ToolNode(tools)


def build_graph():
    print("Compiling the agent graph...")
    builder = StateGraph(AgentState)
    print("Adding nodes and edges to the graph...")
    builder.add_node("agent",     agent_node)
    print("Adding tool node...")
    builder.add_node("tools",     tool_node)
    print("Adding summarize node...")
    builder.add_node("summarize", summarize_node)
    print("Adding edges to the graph...")   
    builder.add_edge(START,       "agent")
    print("Adding conditional edges for tools...")
    builder.add_conditional_edges("agent", tools_condition)
    print("Adding edge from tools to summarize...")
    builder.add_edge("tools",     "summarize")
    print("Adding edge from summarize back to agent...")
    builder.add_edge("summarize", "agent")
    return builder.compile()
print("Building agent graph...")
graph = build_graph()
