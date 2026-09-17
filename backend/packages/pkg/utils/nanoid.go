package utils

import gonanoid "github.com/matoous/go-nanoid/v2"

func GenerateID() (string, error) {
	id, err := gonanoid.Generate("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-", 16)
	if err != nil {
		return "", err
	}
	return id, nil
}

func GenerateIDWithLength(length int) (string, error) {
	id, err := gonanoid.Generate("abcdefghijklmnopqrstuvwxyz1234567890", length)
	if err != nil {
		return "", err
	}
	return id, nil
}

func GenerateRandomColor() string {
	id, err := gonanoid.Generate("0123456789ABCDEF", 6)
	if err != nil {
		return "#FFFFFF"
	}
	return "#" + id
}
