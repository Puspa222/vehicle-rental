package ai_summary

import "time"

// ── Inbound ───────────────────────────────────────────────────────────────────

// SaveAISummaryDTO is posted by the Python AI service after finishing a review.
type SaveAISummaryDTO struct {
	BusinessID string `json:"business_id" required:"true"`
	Answer     string `json:"answer"      required:"true"`
	// Summary is a JSON-encoded array of step objects produced by LangGraph.
	Summary string `json:"summary" required:"true"`
}

// ── Outbound ──────────────────────────────────────────────────────────────────

// AISummaryResponseDTO is returned to callers.
type AISummaryResponseDTO struct {
	ID         string    `json:"id"`
	BusinessID string    `json:"business_id"`
	Answer     string    `json:"answer"`
	Summary    string    `json:"summary"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}
