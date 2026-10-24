from langchain.tools import tool
from pydantic import BaseModel, Field
from app.llm.llm import llm


class ComparisonResult(BaseModel):
    similarity_score: float = Field(
        description="Score between 0.0 and 100.0 indicating how well the two sources match semantically, even across languages."
    )
    comparison_result: str = Field(
        description="One of: 'Exact Match', 'High Similarity', 'Moderate Similarity', 'Low Similarity', 'No Match'"
    )


# Use function_calling instead of the default json_schema method,
# since not all Groq models support strict json_schema structured output.
structured_llm = llm.with_structured_output(ComparisonResult, method="function_calling")


@tool
def compare_detail(source1: str, source2: str) -> dict:
    """Compares two individual text fields semantically using an LLM (e.g., company names or addresses).
    Can match sources in different languages like English and Nepali.

    Args:
        source1 (str): First field value (e.g., user-submitted company name).
        source2 (str): Second field value (e.g., official company name).

    Returns:
        dict: {
            "similarity_score": float (0-100),
            "comparison_result": str ("Exact Match" | "High Similarity" | "Moderate Similarity" | "Low Similarity" | "No Match")
        }
    """
    if not source1 or not source2:
        return {
            "similarity_score": 0.0,
            "comparison_result": "No Match",
        }

    prompt = f"""Compare the following two text fields. They might be in different languages (e.g., English and Nepali) or use different spellings.
Determine if they refer to the same entity semantically.

Source 1: {source1}
Source 2: {source2}

Respond with a similarity score (0.0 to 100.0) and a comparison result category.
"""

    try:
        result = structured_llm.invoke(prompt)
        return {
            "similarity_score": float(result.similarity_score),
            "comparison_result": result.comparison_result,
        }
    except Exception as e:
        return {
            "similarity_score": 0.0,
            "comparison_result": "No Match",
            "error": str(e)
        }