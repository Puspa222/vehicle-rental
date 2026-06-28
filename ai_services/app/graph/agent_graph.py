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
from app.tools.find_loc_lat_long import find_loc_lat_long
from app.tools.distance_calculate import distance_calculate
from app.tools.compare_detail import compare_detail
from app.tools.score_tools import score_tools
from app.tools.overall_score import overall_score


def _append_summary(existing: list, new: list) -> list:
    return (existing or []) + (new or [])


class AgentState(TypedDict):
    messages: Annotated[list, add_messages]
    summary: Annotated[list, _append_summary]


tools = [
    fetch_details,
    search_company,
    ocr_extract,
    extract_pan_fields,
    find_loc_lat_long,
    distance_calculate,
    compare_detail,
    score_tools,
    overall_score,
]

llm_with_tools = llm.bind_tools(tools)

_TOOL_REASONING = {
    "fetch_details":        "Fetched business owner's submitted data from the backend to begin verification.",
    "search_company":       "Queried the Nepal OCR website for official company registration details.",
    "ocr_extract":          "Extracted raw text from the PAN certificate image using EasyOCR.",
    "extract_pan_fields":   "Used the LLM to parse structured fields (name, PAN no., address) from raw OCR text.",
    "find_loc_lat_long":    "Converted an address string into GPS coordinates for distance comparison.",
    "distance_calculate":   "Calculated geographic distance between the user's address and the official address.",
    "compare_detail":       "Performed fuzzy string comparison between two individual fields.",
    "score_tools":          "Computed a normalised verification score (0–100) for a specific comparison category.",
    "overall_score":        "Aggregated all component scores using the 30/20/30/20 weightage to produce the final verdict.",
}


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
        new_entries.insert(0, entry)   # keep chronological order
        step_number += 1

    return {"summary": new_entries}


tool_node = ToolNode(tools)


def build_graph():
    builder = StateGraph(AgentState)
    builder.add_node("agent",     agent_node)
    builder.add_node("tools",     tool_node)
    builder.add_node("summarize", summarize_node)
    builder.add_edge(START,       "agent")
    builder.add_conditional_edges("agent", tools_condition)
    builder.add_edge("tools",     "summarize")
    builder.add_edge("summarize", "agent")

    return builder.compile()


graph = build_graph()
