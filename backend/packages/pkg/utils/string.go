package utils

import (
	"strings"

	"golang.org/x/text/cases"
	"golang.org/x/text/language"
)

func Upper(a string) string {
	return strings.ToUpper(a)
}

func Lower(a string) string {
	return strings.ToLower(a)
}

func Snake(a string, sep string) string {
	a = strings.ReplaceAll(a, sep, " ")
	s := strings.Split(strings.ToLower(strings.TrimSpace(a)), " ")
	return strings.Join(s, "_")
}

func TrimSpecial(a string) string {
	s := strings.Split(strings.ToLower(strings.Trim(a, " ")), " ")
	for i, v := range s {
		s[i] = strings.Map(func(r rune) rune {
			if r == '_' || r == '.' || (r >= 'a' && r <= 'z') || (r >= 'A' && r <= 'Z') || (r >= '0' && r <= '9') {
				return r
			}
			return -1
		}, v)
	}
	return strings.Join(s, "_")
}

func Kebab(a string, sep string) string {
	a = strings.ReplaceAll(a, sep, " ")
	s := strings.Split(strings.ToLower(strings.TrimSpace(a)), " ")
	return strings.Join(s, "-")
}

func Camel(a string) string {
	s := strings.Split(strings.ToLower(strings.Trim(a, " ")), " ")
	for i, v := range s {
		if i == 0 {
			continue
		}
		s[i] = Title(v)
	}
	return strings.Join(s, "")
}

func Pascal(a string) string {
	s := strings.Split(strings.ToLower(strings.Trim(a, " ")), " ")
	for i, v := range s {
		s[i] = Title(v)
	}
	return strings.Join(s, "")
}

func Title(a string) string {
	s := strings.Split(a, "_")
	caser := cases.Title(language.AmericanEnglish)
	return caser.String(strings.Join(s, " "))
}

func Slugify(a string) string {
	a = strings.TrimSpace(a)
	a = strings.ToLower(a)
	a = strings.ReplaceAll(a, " ", "-")
	uniqueChar, _ := GenerateIDWithLength(5)
	if len(a) >= 50 {
		a = a[:44]
	}
	a = a + "-" + uniqueChar
	return a
}

func Mask(s string, visibleStart int, visibleEnd int) string {
	runes := []rune(s)
	length := len(runes)

	if visibleStart+visibleEnd >= length {
		return s
	}

	maskedRunes := make([]rune, length)
	for i := 0; i < length; i++ {
		if i < visibleStart || i >= length-visibleEnd {
			maskedRunes[i] = runes[i]
		} else {
			maskedRunes[i] = '*'
		}
	}

	return string(maskedRunes)
}
