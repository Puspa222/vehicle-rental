package enum

import "strings"

const (
	None  BoolEnum = "NONE"
	True  BoolEnum = "TRUE"
	False BoolEnum = "FALSE"
)

type BoolEnum string

func (b BoolEnum) ToBool() bool {
	switch b {
	case True:
		return true
	case False:
		return false
	case None:
		return false
	default:
		return false
	}
}

func (b BoolEnum) ToString() string {
	switch b {
	case True:
		return "TRUE"
	case False:
		return "FALSE"
	case None:
		return "NONE"
	default:
		return "NONE"
	}
}

// Custom function to convert string to BoolEnum
func ParseBoolEnum(value string) BoolEnum {
	switch strings.ToUpper(value) {
	case "TRUE":
		return True
	case "true":
		return True
	case "FALSE":
		return False
	case "false":
		return False
	default:
		return None
	}
}
