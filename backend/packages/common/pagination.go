package common

type Pagination struct {
	Page  int `json:"page" query:"page" required:"true" minimum:"1"`
	Limit int `json:"limit" query:"limit" required:"true" minimum:"0"`
}

func (p *Pagination) GetPage() int {
	if p.Page == 0 {
		return 0
	}
	return p.Page - 1
}

func (p *Pagination) GetLimit() int {
	return p.Limit
}

func (p *Pagination) GetOffset() int {
	return p.GetPage() * p.GetLimit()
}

func ValidatePagination(input *Pagination) []error {
	var errs []error
	if input.Page < 1 {
		errs = append(errs, ErrPageMinPage)
	}
	if input.Limit < 0 {
		errs = append(errs, ErrPageMinLimit)
	}

	if input.Limit > 50 {
		errs = append(errs, ErrPageMaxLimit)
	}

	return errs
}

func BuildPagination(page int, limit int) *Pagination {
	return &Pagination{
		Page:  page,
		Limit: limit,
	}
}
