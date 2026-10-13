package khalti

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
)

// type Config struct {
// 	BaseURL   string
// 	SecretKey string
// 	ReturnURL string
// }

type Client struct {
	// cfg        Config
	httpClient *http.Client
	env        *framework.Env
}

func NewClient(
	env *framework.Env,
) *Client {
	// if cfg.BaseURL == "" {
	// 	cfg.BaseURL = "https://dev.khalti.com/api/v2/"
	// }
	return &Client{
		// cfg: cfg,
		env: env,
		httpClient: &http.Client{
			Timeout: 15 * time.Second,
		},
	}
}

type InitiateRequest struct {
	ReturnURL       string       `json:"return_url"`
	WebsiteURL      string       `json:"website_url"`
	Amount          int64        `json:"amount"` // in Paisa
	PurchaseOrderID string       `json:"purchase_order_id"`
	PurchaseOrderNm string       `json:"purchase_order_name"`
	CustomerInfo    CustomerInfo `json:"customer_info,omitempty"`
}

type CustomerInfo struct {
	Name  string `json:"name,omitempty"`
	Email string `json:"email,omitempty"`
	// Phone string `json:"phone,omitempty"`
}

type InitiateResponse struct {
	PIDX       string `json:"pidx"`
	PaymentURL string `json:"payment_url"`
	ExpiresAt  string `json:"expires_at"`
	ExpiresIn  int    `json:"expires_in"`
}

type LookupRequest struct {
	PIDX string `json:"pidx"`
}

type LookupResponse struct {
	PIDX          string `json:"pidx"`
	TotalAmount   int64  `json:"total_amount"`
	Status        string `json:"status"` // Completed, Pending, User canceled, Expired
	TransactionID string `json:"transaction_id"`
	Fee           int64  `json:"fee"`
	Refunded      bool   `json:"refunded"`
}

func (c *Client) InitiatePayment(ctx context.Context, req InitiateRequest) (*InitiateResponse, error) {
	if req.ReturnURL == "" {
		req.ReturnURL = c.env.ReturnURL
	}

	bodyBytes, err := json.Marshal(req)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal khalti payload: %w", err)
	}

	httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost, c.env.KhaltiBaseURL+"epayment/initiate/", bytes.NewBuffer(bodyBytes))
	if err != nil {
		return nil, err
	}

	httpReq.Header.Set("Authorization", "Key "+c.env.KhaltiSecretKey)
	httpReq.Header.Set("Content-Type", "application/json")

	res, err := c.httpClient.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("khalti initiate request failed: %w", err)
	}
	defer res.Body.Close()

	if res.StatusCode != http.StatusOK {
		var errResp map[string]interface{}
		_ = json.NewDecoder(res.Body).Decode(&errResp)
		return nil, fmt.Errorf("khalti error (status %d): %v", res.StatusCode, errResp)
	}

	var resp InitiateResponse
	if err := json.NewDecoder(res.Body).Decode(&resp); err != nil {
		return nil, fmt.Errorf("failed to decode khalti response: %w", err)
	}

	return &resp, nil
}

func (c *Client) LookupPayment(ctx context.Context, pidx string) (*LookupResponse, error) {
	bodyBytes, err := json.Marshal(LookupRequest{PIDX: pidx})
	if err != nil {
		return nil, err
	}

	httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost, c.env.KhaltiBaseURL+"epayment/lookup/", bytes.NewBuffer(bodyBytes))
	if err != nil {
		return nil, err
	}

	httpReq.Header.Set("Authorization", "Key "+c.env.KhaltiSecretKey)
	httpReq.Header.Set("Content-Type", "application/json")

	res, err := c.httpClient.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("khalti lookup request failed: %w", err)
	}
	defer res.Body.Close()

	if res.StatusCode != http.StatusOK {
		var errResp map[string]interface{}
		_ = json.NewDecoder(res.Body).Decode(&errResp)
		return nil, fmt.Errorf("khalti lookup error (status %d): %v", res.StatusCode, errResp)
	}

	var resp LookupResponse
	if err := json.NewDecoder(res.Body).Decode(&resp); err != nil {
		return nil, fmt.Errorf("failed to decode khalti lookup response: %w", err)
	}

	return &resp, nil
}
